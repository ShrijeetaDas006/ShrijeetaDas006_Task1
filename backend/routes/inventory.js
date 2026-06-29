const express = require('express');
const router = express.Router();
const { getAllInventory, getByCategory, getPizzaIngredients, createItem, updateItem, deleteItem, restockItem } = require('../controllers/inventoryController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/ingredients', protect, getPizzaIngredients);
router.get('/category/:category', protect, getByCategory);
router.get('/', protect, adminOnly, getAllInventory);
router.post('/', protect, adminOnly, createItem);
router.put('/:id', protect, adminOnly, updateItem);
router.delete('/:id', protect, adminOnly, deleteItem);
router.put('/:id/restock', protect, adminOnly, restockItem);

module.exports = router;
