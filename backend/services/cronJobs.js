const cron = require('node-cron');
const { checkLowStock } = require('../controllers/inventoryController');

// Run every day at 8 AM
const scheduleStockCheck = () => {
  cron.schedule('0 8 * * *', async () => {
    console.log('Running scheduled low stock check...');
    const lowItems = await checkLowStock();
    if (lowItems && lowItems.length > 0) {
      console.log(`Low stock alert sent for ${lowItems.length} items.`);
    }
  });

  // Also run every hour during business hours (9 AM - 9 PM)
  cron.schedule('0 9-21 * * *', async () => {
    await checkLowStock();
  });

  console.log('Stock check cron job scheduled.');
};

module.exports = scheduleStockCheck;
