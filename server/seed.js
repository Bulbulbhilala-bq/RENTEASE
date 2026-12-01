import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Equipment from './models/Equipment.js';

const demoEmail = 'demo-owner@rentease.local';
const listings = [
  { name: 'Canon EOS 90D Camera', category: 'Cameras', location: 'Mumbai', pricePerDay: 1800, securityDeposit: 5000, description: 'Demo listing: DSLR camera for photography and video projects.', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900' },
  { name: 'Sony 50mm Prime Lens', category: 'Lenses', location: 'Bengaluru', pricePerDay: 700, securityDeposit: 2000, description: 'Demo listing: bright prime lens for portraits and everyday photography.', image: 'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=900' },
  { name: 'DJI Mini Drone', category: 'Drones', location: 'Delhi', pricePerDay: 2200, securityDeposit: 6000, description: 'Demo listing: compact drone for outdoor shoots and travel footage.', image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=900' },
  { name: 'Portable HD Projector', category: 'Projectors', location: 'Pune', pricePerDay: 1200, securityDeposit: 3000, description: 'Demo listing: portable projector for presentations and movie nights.', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900' },
];

try {
  await mongoose.connect(process.env.MONGO_URI);
  let owner = await User.findOne({ email: demoEmail });
  if (!owner) owner = await User.create({ name: 'RentEase Demo Owner', email: demoEmail, password: 'demo-rentease-local-only' });

  for (const { image, ...listing } of listings) {
    await Equipment.updateOne(
      { owner: owner._id, name: listing.name },
      { $setOnInsert: { ...listing, images: [image], owner: owner._id, available: true } },
      { upsert: true },
    );
  }
  console.log(`Demo listings are ready (${listings.length} sample items).`);
} catch (error) {
  console.error(`Could not seed demo listings: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
