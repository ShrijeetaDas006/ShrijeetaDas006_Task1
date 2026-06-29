const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const User = require('../models/User');
const { sendOrderStatusEmail } = require('../utils/email');
const { checkLowStock } = require('./inventoryController');

const getRazorpay = () => new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Razorpay order
exports.createPaymentOrder = async (req, res) => {
  try {
    const { base, sauce, cheese, veggies = [], meats = [], deliveryAddress, specialInstructions } = req.body;

    // Validate required fields
    if (!base || !sauce || !cheese || !deliveryAddress) {
      return res.status(400).json({ message: 'Base, sauce, cheese, and delivery address are required.' });
    }

    // Calculate price
    const allIds = [base, sauce, cheese, ...veggies, ...meats];
    const items = await Inventory.find({ _id: { $in: allIds } });
    const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

    // Create Razorpay order
    let razorpayOrder;
    try {
      const razorpay = getRazorpay();
      razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalPrice * 100), // paise
        currency: 'INR',
        receipt: `order_${Date.now()}`,
      });
    } catch (rzpErr) {
      // If Razorpay not configured, use a dummy order for local dev
      console.warn('Razorpay not configured, using dummy order');
      razorpayOrder = { id: `dummy_${Date.now()}`, amount: Math.round(totalPrice * 100), currency: 'INR' };
    }

    // Save pending order
    const order = await Order.create({
      user: req.user.id,
      pizza: { base, sauce, cheese, veggies, meats },
      totalPrice,
      deliveryAddress,
      specialInstructions,
      customerPhone: req.user.phone,
      razorpayOrderId: razorpayOrder.id,
      status: 'payment_pending',
      statusHistory: [{ status: 'payment_pending', note: 'Order created, awaiting payment' }]
    });

    res.json({
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      totalPrice,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error creating order.' });
  }
};

// Verify payment & confirm order
exports.verifyPayment = async (req, res) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, isDummy } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    let paymentValid = false;
    if (isDummy) {
      paymentValid = true; // Allow dummy payments for local dev
    } else {
      // Verify Razorpay signature
      const body = razorpayOrderId + '|' + razorpayPaymentId;
      const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
      paymentValid = expectedSignature === razorpaySignature;
    }

    if (!paymentValid) return res.status(400).json({ message: 'Payment verification failed.' });

    // Update order status
    order.paymentId = razorpayPaymentId || `dummy_pay_${Date.now()}`;
    order.paymentStatus = 'paid';
    order.status = 'order_received';
    order.statusHistory.push({ status: 'order_received', note: 'Payment confirmed, order received' });
    await order.save();

    // Deduct inventory
    const { base, sauce, cheese, veggies, meats } = order.pizza;
    const allIds = [base, sauce, cheese, ...veggies, ...meats];
    for (const id of allIds) {
      await Inventory.findByIdAndUpdate(id, { $inc: { stock: -1 } });
    }
    // Set unavailable if out of stock
    await Inventory.updateMany({ stock: { $lte: 0 } }, { isAvailable: false });

    // Check low stock & send alert if needed
    await checkLowStock();

    // Send confirmation email
    const user = await User.findById(order.user);
    if (user) await sendOrderStatusEmail(user.email, user.name, order._id, 'order_received');

    res.json({ message: 'Order confirmed!', order });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Server error verifying payment.' });
  }
};

// Get user orders
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('pizza.base pizza.sauce pizza.cheese pizza.veggies pizza.meats')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get single order
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('pizza.base pizza.sauce pizza.cheese pizza.veggies pizza.meats')
      .populate('user', 'name email phone');
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized.' });
    }
    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Admin: Get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: { $ne: 'payment_pending' } })
      .populate('pizza.base pizza.sauce pizza.cheese pizza.veggies pizza.meats')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Admin: Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['order_received', 'in_kitchen', 'sent_to_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status.' });

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    order.status = status;
    order.statusHistory.push({ status, note: note || `Status updated to ${status}` });
    await order.save();

    // Send email notification to user
    if (order.user) {
      await sendOrderStatusEmail(order.user.email, order.user.name, order._id, status);
    }

    res.json({ message: 'Order status updated.', order });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Admin: Dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, pendingOrders, revenue, lowStock] = await Promise.all([
      Order.countDocuments({ paymentStatus: 'paid' }),
      Order.countDocuments({ status: { $in: ['order_received', 'in_kitchen', 'sent_to_delivery'] } }),
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
      Inventory.find({ $expr: { $lte: ['$stock', '$threshold'] } }).count(),
    ]);
    res.json({
      totalOrders,
      pendingOrders,
      totalRevenue: revenue[0]?.total || 0,
      lowStockCount: lowStock,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
