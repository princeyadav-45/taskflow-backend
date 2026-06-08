/**
 * seed.js  –  run once to create demo admin & user accounts
 * Usage:   node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('./src/models/User');
const Task     = require('./src/models/Task');
const connectDB = require('./src/config/db');

async function seed() {
  await connectDB();
  await User.deleteMany({});
  await Task.deleteMany({});

  const admin = await User.create({
    name: 'Alice Chen', email: 'alice@demo.com',
    password: 'demo123', role: 'admin',
  });
  const bob = await User.create({
    name: 'Bob Smith', email: 'bob@demo.com',
    password: 'demo123', role: 'user',
  });

  await Task.insertMany([
    { name: 'Design homepage mockup',   priority: 'high',   done: false, userId: bob._id },
    { name: 'Write API documentation',  priority: 'medium', done: true,  userId: bob._id },
    { name: 'Set up CI/CD pipeline',    priority: 'high',   done: false, userId: bob._id },
    { name: 'Review user permissions',  priority: 'medium', done: false, userId: admin._id },
  ]);

  console.log('✅  Seed complete!');
  console.log('   admin → alice@demo.com / demo123');
  console.log('   user  → bob@demo.com   / demo123');
  await mongoose.disconnect();
}

seed().catch(e => { console.error(e); process.exit(1); });
