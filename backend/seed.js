const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Inventory = require('./models/Inventory');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('DB connected');
};

const seedData = async () => {
  await connectDB();

  // Clear existing
  await User.deleteMany({});
  await Inventory.deleteMany({});

  // Create admin
  const adminPassword = await bcrypt.hash('admin123', 12);
  await User.create({
    name: 'Admin User',
    email: 'admin@pizzaapp.com',
    password: adminPassword,
    role: 'admin',
    isVerified: true,
  });

  // Create test user
  const userPassword = await bcrypt.hash('user123', 12);
  await User.create({
    name: 'Test User',
    email: 'user@pizzaapp.com',
    password: userPassword,
    role: 'user',
    isVerified: true,
    phone: '9876543210',
    address: '123 Test Street, Kolkata',
  });

  // Pizza bases
  const bases = [
    { category: 'base', name: 'Thin Crust', description: 'Light and crispy thin base', price: 99, stock: 50, image: '🫓' },
    { category: 'base', name: 'Thick Crust', description: 'Soft and fluffy thick base', price: 109, stock: 45, image: '🍞' },
    { category: 'base', name: 'Cheese Burst', description: 'Loaded with cheese inside the crust', price: 149, stock: 30, image: '🧀' },
    { category: 'base', name: 'Whole Wheat', description: 'Healthy whole wheat base', price: 119, stock: 35, image: '🌾' },
    { category: 'base', name: 'Gluten Free', description: 'Perfect for gluten intolerant', price: 139, stock: 25, image: '🌿' },
  ];

  // Sauces
  const sauces = [
    { category: 'sauce', name: 'Classic Tomato', description: 'Rich and tangy tomato sauce', price: 29, stock: 80, image: '🍅' },
    { category: 'sauce', name: 'BBQ Sauce', description: 'Smoky barbecue flavor', price: 39, stock: 70, image: '🔥' },
    { category: 'sauce', name: 'Pesto', description: 'Fresh basil pesto', price: 49, stock: 60, image: '🌿' },
    { category: 'sauce', name: 'White Garlic', description: 'Creamy garlic alfredo sauce', price: 45, stock: 65, image: '🧄' },
    { category: 'sauce', name: 'Spicy Arrabbiata', description: 'Hot and spicy tomato sauce', price: 35, stock: 55, image: '🌶️' },
  ];

  // Cheeses
  const cheeses = [
    { category: 'cheese', name: 'Mozzarella', description: 'Classic Italian mozzarella', price: 49, stock: 90, image: '🧀' },
    { category: 'cheese', name: 'Cheddar', description: 'Sharp and flavorful cheddar', price: 55, stock: 75, image: '🧀' },
    { category: 'cheese', name: 'Parmesan', description: 'Aged Italian parmesan', price: 65, stock: 60, image: '🧀' },
    { category: 'cheese', name: 'Gouda', description: 'Smooth and creamy gouda', price: 69, stock: 50, image: '🧀' },
    { category: 'cheese', name: 'Vegan Cheese', description: 'Plant-based cheese alternative', price: 79, stock: 40, image: '🌱' },
  ];

  // Veggies
  const veggies = [
    { category: 'veggie', name: 'Bell Peppers', description: 'Colorful mixed bell peppers', price: 20, stock: 100, image: '🫑' },
    { category: 'veggie', name: 'Mushrooms', description: 'Fresh sliced mushrooms', price: 25, stock: 90, image: '🍄' },
    { category: 'veggie', name: 'Olives', description: 'Black and green olives', price: 30, stock: 80, image: '🫒' },
    { category: 'veggie', name: 'Onions', description: 'Caramelized onions', price: 15, stock: 120, image: '🧅' },
    { category: 'veggie', name: 'Tomatoes', description: 'Sun-dried tomatoes', price: 20, stock: 95, image: '🍅' },
    { category: 'veggie', name: 'Corn', description: 'Sweet corn kernels', price: 18, stock: 110, image: '🌽' },
    { category: 'veggie', name: 'Spinach', description: 'Fresh baby spinach', price: 22, stock: 85, image: '🥬' },
    { category: 'veggie', name: 'Jalapeños', description: 'Spicy green jalapeños', price: 25, stock: 70, image: '🌶️' },
  ];

  // Meats
  const meats = [
    { category: 'meat', name: 'Pepperoni', description: 'Classic spicy pepperoni', price: 69, stock: 60, image: '🍖' },
    { category: 'meat', name: 'Chicken', description: 'Grilled chicken pieces', price: 79, stock: 55, image: '🍗' },
    { category: 'meat', name: 'Bacon', description: 'Crispy smoked bacon', price: 75, stock: 45, image: '🥓' },
    { category: 'meat', name: 'Sausage', description: 'Italian pork sausage', price: 72, stock: 50, image: '🌭' },
  ];

  await Inventory.insertMany([...bases, ...sauces, ...cheeses, ...veggies, ...meats]);

  console.log('✅ Database seeded successfully!');
  console.log('👤 Admin: admin@pizzaapp.com / admin123');
  console.log('👤 User: user@pizzaapp.com / user123');
  process.exit(0);
};

seedData().catch(err => { console.error(err); process.exit(1); });
