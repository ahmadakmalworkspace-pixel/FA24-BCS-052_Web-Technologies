require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { P } = require('./config/rules');
const Product = require('./models/Product');

const products = [
  { name: 'EP-133 K.O. II', price: 3000, category: 'samplers', image: '/images/ep-133.webp',
    description: 'A powerful sampler, sequencer and composer. Record sounds around you, sequence your samples and go from idea to track faster than ever.' },
  { name: 'OP-XY', price: 4500, category: 'synths', image: '/images/op-xy.webp',
    description: 'A portable synthesizer and sequencer for making music anywhere.' },
  { name: 'OP-1 field', price: 8000, category: 'synths', image: '/images/op-1-field.webp',
    description: 'A portable synthesizer, sampler and sequencer with a built-in tape recorder and FM radio.' },
  { name: 'TP-7 black', price: 2500, category: 'recording', image: '/images/tp-7.webp',
    description: 'A portable field recorder for capturing sound wherever you are.' },
  { name: 'PO-33 K.O!', price: 1500, category: 'samplers', image: '/images/po-33.webp',
    description: 'A pocket-sized sampler and sequencer. Record sounds, chop them up and build beats.' },
  { name: 'OB-4 black', price: 9900, category: 'speakers', image: '/images/ob-4.webp',
    description: 'A portable wireless speaker with a built-in radio.' },
  { name: 'M-1 personal monitor', price: 6000, category: 'speakers', image: '/images/m-1.webp',
    description: 'A compact personal monitor speaker for your desk or studio.' },
  { name: 'CM-15 black', price: 5200, category: 'recording', image: '/images/cm-15.webp',
    description: 'A microphone for recording voice and instruments.' },
  { name: 'EP-1320 medieval', price: 3500, category: 'samplers', image: '/images/no-image.svg', stock: 3,
    description: 'A sampler and sequencer loaded with sounds inspired by medieval music.' },
  { name: 'TX-6', price: 7000, category: 'recording', image: '/images/no-image.svg', stock: 0,
    description: 'A compact mixer and audio interface with six stereo channels.' }
];

// Deletes every product first, so running it again never creates duplicates
async function seed() {
  await connectDB();
  await Product.deleteMany({});
  const inserted = await Product.insertMany(products.slice(0, P));
  console.log(`Seeded ${inserted.length} products`);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seeding failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
