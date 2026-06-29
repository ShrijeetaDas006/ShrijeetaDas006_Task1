const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['base', 'sauce', 'cheese', 'veggie', 'meat'],
    required: true
  },
  name: { type: String, required: true, trim: true },
  description: { type: String },
  price: { type: Number, required: true, default: 0 },
  stock: { type: Number, required: true, default: 100 },
  threshold: { type: Number, default: 20 },
  image: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  unit: { type: String, default: 'units' },
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);
