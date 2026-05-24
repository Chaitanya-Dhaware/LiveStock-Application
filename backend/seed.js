require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./db');
const User = require('./models/User');
const Listing = require('./models/Listing');

const seedData = async () => {
  await connectDB();
  
  try {
    await User.deleteMany();
    await Listing.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const pass = await bcrypt.hash('password123', salt);

    // Create 1 Admin
    const admin = await User.create({ name: 'Admin', phone: '0000000000', password: pass, role: 'admin' });

    // Create 2 Sellers
    const seller1 = await User.create({ name: 'Raju Farmer', phone: '1111111111', password: pass, role: 'seller', isVerified: true });
    const seller2 = await User.create({ name: 'Gopal Dairy', phone: '2222222222', password: pass, role: 'seller', isVerified: true });

    // Create 2 Buyers
    const buyer1 = await User.create({ name: 'Rahul Buyer', phone: '3333333333', password: pass, role: 'buyer' });
    const buyer2 = await User.create({ name: 'Suresh Buyer', phone: '4444444444', password: pass, role: 'buyer' });

    // Create 5 Listings
    await Listing.insertMany([
      { sellerId: seller1._id, type: 'Cow', breed: 'Gir', ageYears: 4, weightKg: 400, milkProductionLiters: 12, price: 45000, location: 'Gujarat', images: ['https://via.placeholder.com/400x300?text=Gir+Cow'] },
      { sellerId: seller1._id, type: 'Buffalo', breed: 'Murrah', ageYears: 5, weightKg: 500, milkProductionLiters: 15, price: 65000, location: 'Haryana', images: ['https://via.placeholder.com/400x300?text=Murrah+Buffalo'] },
      { sellerId: seller2._id, type: 'Goat', breed: 'Barbari', ageYears: 2, weightKg: 30, price: 8000, location: 'Rajasthan', images: ['https://via.placeholder.com/400x300?text=Barbari+Goat'] },
      { sellerId: seller2._id, type: 'Cow', breed: 'Sahiwal', ageYears: 3, weightKg: 350, milkProductionLiters: 10, price: 38000, location: 'Punjab', images: ['https://via.placeholder.com/400x300?text=Sahiwal+Cow'] },
      { sellerId: seller1._id, type: 'Buffalo', breed: 'Jafarabadi', ageYears: 6, weightKg: 600, milkProductionLiters: 18, price: 85000, location: 'Gujarat', images: ['https://via.placeholder.com/400x300?text=Jafarabadi+Buffalo'] }
    ]);

    console.log('Database Seeded Successfully!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
