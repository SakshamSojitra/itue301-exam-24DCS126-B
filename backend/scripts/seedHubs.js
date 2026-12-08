require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

// Safe to run multiple times — upserts by pincode, never deletes existing data
const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad',  pincode: '380001', isOperational: true  },
  { name: 'Vadodara Main Hub',     city: 'Vadodara',   pincode: '390001', isOperational: true  },
  { name: 'Surat Distribution Hub',city: 'Surat',      pincode: '395003', isOperational: true  },
  { name: 'Rajkot City Hub',       city: 'Rajkot',     pincode: '360001', isOperational: true  },
  { name: 'Gandhinagar Hub',       city: 'Gandhinagar',pincode: '382010', isOperational: true  },
  { name: 'Mumbai Central Hub',    city: 'Mumbai',     pincode: '400001', isOperational: true  },
  { name: 'Pune Distribution Hub', city: 'Pune',       pincode: '411001', isOperational: true  },
  { name: 'Delhi Main Hub',        city: 'New Delhi',  pincode: '110001', isOperational: true  },
  { name: 'Jaipur City Hub',       city: 'Jaipur',     pincode: '302001', isOperational: true  },
  { name: 'Anand Regional Hub',    city: 'Anand',      pincode: '388001', isOperational: true  },
];

const seedHubs = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured');
  }

  await mongoose.connect(process.env.MONGO_URI);
  try {
    const operations = hubs.map((hub) => ({
      updateOne: {
        filter: { pincode: hub.pincode },
        update: { $set: hub },
        upsert: true,
      },
    }));
    const result = await Hub.bulkWrite(operations);
    const seededHubs = await Hub.find({ pincode: { $in: hubs.map((hub) => hub.pincode) } }).lean();
    const operationalPincodes = new Set(
      seededHubs.filter((hub) => hub.isOperational === true).map((hub) => hub.pincode)
    );

    console.log(`Seed complete — ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`);
    console.log(`Verified ${operationalPincodes.size}/${hubs.length} seeded hubs are operational.`);

    if (operationalPincodes.size !== hubs.length) {
      throw new Error('Hub seed verification failed: every seeded hub must be operational');
    }
  } finally {
    await mongoose.disconnect();
  }
};

seedHubs().catch((err) => {
  console.error('Hub seed failed:', err.message);
  process.exitCode = 1;
});
