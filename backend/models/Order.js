const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pizza: {
    base: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    sauce: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    cheese: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    veggies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' }],
    meats: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' }],
  },
  pizzaName: { type: String, default: 'Custom Pizza' },
  totalPrice: { type: Number, required: true },
  status: {
    type: String,
    enum: ['payment_pending', 'order_received', 'in_kitchen', 'sent_to_delivery', 'delivered', 'cancelled'],
    default: 'payment_pending'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  paymentId: { type: String },
  razorpayOrderId: { type: String },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  deliveryAddress: { type: String, required: true },
  customerPhone: { type: String },
  specialInstructions: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
