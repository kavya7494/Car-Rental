const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');

const adminUser = {
  name: 'EliteWheels Admin',
  email: process.env.ADMIN_EMAIL || 'admin@elitewheels.in',
  password: process.env.ADMIN_PASSWORD || 'Admin@123456',
  role: 'admin',
  phoneNumber: '+919999999999'
};

// Real car model images from CardDekho
const carModelImages = {
  'Swift': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Maruti/Swift/9226/1755777061785/front-left-side-47.jpg',
  'i20': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Hyundai/i20/11092/1755774177956/front-left-side-47.jpg',
  'Baleno': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Maruti/Baleno/10492/1755851821713/front-left-side-47.jpg',
  'Verna': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Hyundai/Verna/8703/1755774556647/front-left-side-47.jpg',
  'Ciaz': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Maruti/Ciaz/10340/1762857604189/front-left-side-47.jpg',
  'Nexon': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Tata/Nexon/9675/1756363921933/front-left-side-47.jpg',
  'Seltos': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Kia/Seltos-2026/12770/1766479168733/front-left-side-47.jpg',
  'Scorpio N': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Mahindra/Scorpio-N/10818/1755775730308/front-left-side-47.jpg',
  'XUV700': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Mahindra/XUV700/10794/1762509966753/front-left-side-47.jpg',
  'Sonet': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Kia/Sonet/9783/1755775200530/front-left-side-47.jpg',
  'Harrier': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Tata/Harrier/9368/1766125794560/front-left-side-47.jpg',
  'Fortuner': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Toyota/Fortuner/10904/1755846017683/front-left-side-47.jpg',
  'Innova Crysta': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Toyota/Innova-Crysta/9608/1755846139274/front-left-side-47.jpg',
  'Innova HyCross': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Toyota/Innova-Hycross/10931/1766133675486/front-left-side-47.jpg',
  'Nexon EV Max': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Tata/Nexon-EV/11024/1755845297648/front-left-side-47.jpg',
  'EV6': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Kia/EV6/11740/1760005604163/front-left-side-47.jpg',
  'XUV400 EV': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Mahindra/XUV400-EV/11392/1758199122411/front-left-side-47.jpg',
  'Punch': 'https://stimg.cardekho.com/images/carexteriorimages/630x420/Tata/Punch/13243/1768986024623/front-left-side-47.jpg',
};

const getImg = (modelName) => {
  const url = carModelImages[modelName] || carModelImages['Nexon'];
  return [{ url, publicId: '' }];
};

// 18 car templates covering all brands, categories & fuel types
const carTemplates = [
  { name: 'Swift', brand: 'Maruti Suzuki', category: 'Hatchback', pricePerDay: 1200, fuelType: 'Petrol', transmission: 'Manual', seats: 5, description: "India's favourite hatchback. Perfect for city drives with great mileage and peppy performance.", features: ['AC', 'Power Steering', 'Bluetooth', 'USB Charging', 'ABS'], rating: 4.3, year: 2024, mileage: '22 km/l' },
  { name: 'i20', brand: 'Hyundai', category: 'Hatchback', pricePerDay: 1500, fuelType: 'Petrol', transmission: 'Automatic', seats: 5, description: 'Premium hatchback with sporty looks, loaded features and a comfortable ride quality.', features: ['Sunroof', 'Wireless Charging', 'AC', 'Cruise Control', 'Rear Camera'], rating: 4.5, year: 2024, mileage: '20 km/l' },
  { name: 'Baleno', brand: 'Maruti Suzuki', category: 'Hatchback', pricePerDay: 1100, fuelType: 'CNG', transmission: 'Manual', seats: 5, description: 'Fuel-efficient premium hatchback with spacious interiors and strong CNG performance.', features: ['AC', 'Touchscreen', 'Rear Camera', 'HUD', 'USB Charging'], rating: 4.2, year: 2024, mileage: '30 km/kg' },
  { name: 'Verna', brand: 'Hyundai', category: 'Sedan', pricePerDay: 2200, fuelType: 'Petrol', transmission: 'Automatic', seats: 5, description: 'Spacious and comfortable sedan ideal for business travel and long drives.', features: ['AC', 'Rear Camera', 'Leather Seats', 'Sunroof', 'Ventilated Seats'], rating: 4.4, year: 2024, mileage: '18 km/l' },
  { name: 'Ciaz', brand: 'Maruti Suzuki', category: 'Sedan', pricePerDay: 1800, fuelType: 'Petrol', transmission: 'Automatic', seats: 5, description: 'Executive sedan with class-leading boot space and refined performance.', features: ['AC', 'Cruise Control', 'Rear Camera', 'Leather Seats', 'Smart Hybrid'], rating: 4.1, year: 2023, mileage: '20 km/l' },
  { name: 'Nexon', brand: 'Tata', category: 'SUV', pricePerDay: 1800, fuelType: 'Diesel', transmission: 'Manual', seats: 5, description: '5-star safety rated compact SUV, perfect for family trips and weekend getaways.', features: ['AC', 'Touchscreen', 'Rear Camera', 'Connected Car Tech', 'Air Purifier'], rating: 4.6, year: 2024, mileage: '24 km/l' },
  { name: 'Seltos', brand: 'Kia', category: 'SUV', pricePerDay: 2000, fuelType: 'Petrol', transmission: 'Automatic', seats: 5, description: 'Feature-rich midsize SUV with stunning design and premium interiors.', features: ['Bose Sound System', 'Ventilated Seats', 'Sunroof', 'AC', 'Rear Camera', 'HUD'], rating: 4.5, year: 2024, mileage: '17 km/l' },
  { name: 'Scorpio N', brand: 'Mahindra', category: 'SUV', pricePerDay: 2500, fuelType: 'Diesel', transmission: 'Automatic', seats: 7, description: 'Powerful body-on-frame SUV built for adventure and long highway drives.', features: ['4WD', 'Sunroof', 'Cruise Control', 'AC', 'Touchscreen', 'Rear Camera'], rating: 4.3, year: 2024, mileage: '16 km/l' },
  { name: 'XUV700', brand: 'Mahindra', category: 'SUV', pricePerDay: 3000, fuelType: 'Diesel', transmission: 'Automatic', seats: 7, description: 'Tech-loaded flagship SUV with ADAS, panoramic sunroof and Alexa built-in.', features: ['ADAS', 'Panoramic Sunroof', 'Alexa', 'Wireless Charging', 'AC', 'Rear Camera'], rating: 4.5, year: 2024, mileage: '16 km/l' },
  { name: 'Sonet', brand: 'Kia', category: 'SUV', pricePerDay: 1600, fuelType: 'Petrol', transmission: 'Manual', seats: 5, description: 'Stylish sub-compact SUV with segment-first features and bold design.', features: ['AC', 'Sunroof', 'Rear Camera', 'UVO Connect', 'Air Purifier'], rating: 4.3, year: 2024, mileage: '18 km/l' },
  { name: 'Harrier', brand: 'Tata', category: 'SUV', pricePerDay: 2800, fuelType: 'Diesel', transmission: 'Automatic', seats: 5, description: 'Bold and muscular SUV with Land Rover derived architecture for supreme ride quality.', features: ['Panoramic Sunroof', 'JBL Sound', 'ADAS', 'AC', 'Ventilated Seats', '360 Camera'], rating: 4.4, year: 2025, mileage: '17 km/l' },
  { name: 'Fortuner', brand: 'Toyota', category: 'Luxury', pricePerDay: 5000, fuelType: 'Diesel', transmission: 'Automatic', seats: 7, description: 'The king of SUVs. Unmatched road presence, off-road capability and premium comfort.', features: ['4WD', 'Leather Seats', 'Cruise Control', 'JBL Sound System', 'Sunroof', 'Wireless Charging'], rating: 4.7, year: 2024, mileage: '14 km/l' },
  { name: 'Innova Crysta', brand: 'Toyota', category: 'Luxury', pricePerDay: 3500, fuelType: 'Diesel', transmission: 'Automatic', seats: 7, description: 'The ultimate family MPV for long-distance comfort and unmatched reliability.', features: ['Captain Seats', 'AC', 'Rear Camera', 'Cruise Control', 'Leather Seats', 'Ottoman Seats'], rating: 4.6, year: 2024, mileage: '15 km/l' },
  { name: 'Innova HyCross', brand: 'Toyota', category: 'Luxury', pricePerDay: 4000, fuelType: 'Petrol', transmission: 'Automatic', seats: 7, description: 'Revolutionary hybrid MPV with self-charging technology and panoramic sunroof.', features: ['Hybrid', 'Panoramic Sunroof', 'Ottoman Seats', 'JBL Sound', 'ADAS', '360 Camera'], rating: 4.7, year: 2025, mileage: '23 km/l' },
  { name: 'Nexon EV Max', brand: 'Tata', category: 'Electric', pricePerDay: 2200, fuelType: 'Electric', transmission: 'Automatic', seats: 5, description: "India's best-selling electric SUV with 437 km range, fast charging and zero emissions.", features: ['Electric', 'Connected Car', 'Touchscreen', 'AC', 'Rear Camera', 'Regen Braking'], rating: 4.4, year: 2024, mileage: '437 km range' },
  { name: 'EV6', brand: 'Kia', category: 'Electric', pricePerDay: 6000, fuelType: 'Electric', transmission: 'Automatic', seats: 5, description: 'Premium crossover EV with 528 km range and ultra-fast 800V charging.', features: ['800V Charging', 'V2L', 'ADAS', 'HUD', 'Meridian Sound', 'Ventilated Seats'], rating: 4.8, year: 2024, mileage: '528 km range' },
  { name: 'XUV400 EV', brand: 'Mahindra', category: 'Electric', pricePerDay: 1900, fuelType: 'Electric', transmission: 'Automatic', seats: 5, description: 'Affordable electric SUV with zippy performance and 456 km range.', features: ['Electric', 'Connected Car', 'Sunroof', 'AC', 'Rear Camera', 'Fast Charging'], rating: 4.2, year: 2024, mileage: '456 km range' },
  { name: 'Punch', brand: 'Tata', category: 'Hatchback', pricePerDay: 1000, fuelType: 'Petrol', transmission: 'Manual', seats: 5, description: 'Micro-SUV with 5-star safety, high ground clearance and funky styling.', features: ['AC', 'Touchscreen', 'Rear Camera', 'Projector Headlamps', 'Traction Pro'], rating: 4.3, year: 2024, mileage: '20 km/l' },
];

const cityPriceMultiplier = {
  'Delhi': 1.0, 'Mumbai': 1.15, 'Bengaluru': 1.1, 'Chennai': 0.95,
  'Hyderabad': 1.0, 'Pune': 1.05, 'Chandigarh': 0.9, 'Jaipur': 0.85, 'Kolkata': 0.9
};

const cities = ['Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Hyderabad', 'Pune', 'Chandigarh', 'Jaipur', 'Kolkata'];

function pickRandom(arr, count) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, arr.length));
}

function generateCars() {
  const allCars = [];
  for (const city of cities) {
    const multiplier = cityPriceMultiplier[city];
    const selected = pickRandom(carTemplates, 10);
    for (const template of selected) {
      allCars.push({
        ...template,
        city,
        pricePerDay: Math.round(template.pricePerDay * multiplier / 50) * 50,
        images: getImg(template.name),
        rating: Math.min(5, Math.max(1, +(template.rating + (Math.random() * 0.4 - 0.2)).toFixed(1)))
      });
    }
  }
  return allCars;
}
const seedDatabase = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 30000
    });
    console.log('✅ Connected to MongoDB\n');

    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Car.deleteMany({}),
      Booking.deleteMany({})
    ]);
    console.log('✅ Existing data cleared\n');

    console.log('👤 Creating admin user...');
    const admin = await User.create(adminUser);
    console.log(`✅ Admin created: ${admin.email}\n`);

    console.log('🚗 Generating cars (10 per city × 9 cities)...');
    const cars = generateCars();
    await Car.insertMany(cars);

    const cityCount = {};
    cars.forEach(c => { cityCount[c.city] = (cityCount[c.city] || 0) + 1; });

    console.log(`✅ ${cars.length} cars added!\n`);
    console.log('📍 Cars per city:');
    for (const [city, count] of Object.entries(cityCount)) {
      console.log(`   ${city}: ${count} cars`);
    }

    console.log(`\n═══════════════════════════════════════`);
    console.log(`  🎉 Database seeded successfully!`);
    console.log(`═══════════════════════════════════════`);
    console.log(`  Admin Email:    ${adminUser.email}`);
    console.log(`  Admin Password: ${adminUser.password}`);
    console.log(`  Total Cars:     ${cars.length}`);
    console.log(`  Cities:         ${cities.length}`);
    console.log(`═══════════════════════════════════════\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
