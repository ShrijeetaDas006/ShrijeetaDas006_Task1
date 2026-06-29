const Inventory = require('../models/Inventory');
const { sendLowStockAlert } = require('../utils/email');

// Get all inventory (grouped by category)
exports.getAllInventory = async (req, res) => {
  try {
    const items = await Inventory.find().sort({ category: 1, name: 1 });
    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get by category
exports.getByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const items = await Inventory.find({ category, isAvailable: true });
    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Get all for pizza builder (grouped)
exports.getPizzaIngredients = async (req, res) => {
  try {
    const [bases, sauces, cheeses, veggies, meats] = await Promise.all([
      Inventory.find({ category: 'base', isAvailable: true }),
      Inventory.find({ category: 'sauce', isAvailable: true }),
      Inventory.find({ category: 'cheese', isAvailable: true }),
      Inventory.find({ category: 'veggie', isAvailable: true }),
      Inventory.find({ category: 'meat', isAvailable: true }),
    ]);
    res.json({ bases, sauces, cheeses, veggies, meats });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Admin: Create item
exports.createItem = async (req, res) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json({ message: 'Item created.', item });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

// Admin: Update item
exports.updateItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    res.json({ message: 'Item updated.', item });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Admin: Delete item
exports.deleteItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    res.json({ message: 'Item deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Admin: Restock item
exports.restockItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const item = await Inventory.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    item.stock += Number(quantity);
    item.isAvailable = item.stock > 0;
    await item.save();
    res.json({ message: `Restocked ${quantity} units.`, item });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// Check and alert low stock
exports.checkLowStock = async () => {
  try {
    const lowItems = await Inventory.find({ $expr: { $lte: ['$stock', '$threshold'] } });
    if (lowItems.length > 0) {
      await sendLowStockAlert(lowItems);
      console.log(`Low stock alert sent for ${lowItems.length} items.`);
    }
    return lowItems;
  } catch (error) {
    console.error('Low stock check error:', error);
  }
};
