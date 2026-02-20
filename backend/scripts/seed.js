/**
 * Seed script: creates test users and one hospital for development.
 * Run: node scripts/seed.js (from backend directory, with MONGODB_URI set)
 * Or: runSeed() is called automatically when using in-memory MongoDB in dev.
 *
 * Test logins (password for all: TestPass123):
 * - super-admin@premiercare.com (SUPER_ADMIN)
 * - admin@premiercare.com (HOSPITAL_ADMIN)
 * - doctor@premiercare.com (DOCTOR)
 * - nurse@premiercare.com (NURSE)
 * - lab-technician@premiercare.com (LAB_TECHNICIAN)
 * - pharmacist@premiercare.com (PHARMACIST)
 * - care-coordinator@premiercare.com (CARE_COORDINATOR)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Hospital = require('../src/models/Hospital');
const Patient = require('../src/models/Patient');
const Doctor = require('../src/models/Doctor');
const Nurse = require('../src/models/Nurse');
const LabTechnician = require('../src/models/LabTechnician');
const Pharmacist = require('../src/models/Pharmacist');
const CareCoordinator = require('../src/models/CareCoordinator');

const TEST_PASSWORD = 'TestPass123';

const staff = [
  { email: 'super-admin@premiercare.com', role: 'SUPER_ADMIN', firstName: 'Super', lastName: 'Admin', hospital: null },
  { email: 'admin@premiercare.com', role: 'HOSPITAL_ADMIN', firstName: 'Hospital', lastName: 'Admin', hospital: true },
  { email: 'doctor@premiercare.com', role: 'DOCTOR', firstName: 'John', lastName: 'Doctor', hospital: true },
  { email: 'nurse@premiercare.com', role: 'NURSE', firstName: 'Jane', lastName: 'Nurse', hospital: true },
  { email: 'lab-technician@premiercare.com', role: 'LAB_TECHNICIAN', firstName: 'Lab', lastName: 'Tech', hospital: true },
  { email: 'pharmacist@premiercare.com', role: 'PHARMACIST', firstName: 'Pharma', lastName: 'Cist', hospital: true },
  { email: 'care-coordinator@premiercare.com', role: 'CARE_COORDINATOR', firstName: 'Care', lastName: 'Coordinator', hospital: true },
];

/**
 * Run seed using existing mongoose connection. Used when starting with in-memory DB.
 * Does not connect or disconnect.
 */
async function runSeed() {
  let hospitalId = null;
  const existingHospital = await Hospital.findOne({});
  if (existingHospital) {
    hospitalId = existingHospital._id;
  } else {
    const hospital = await Hospital.create({
      name: 'Premier Care General',
      code: 'PCG-001',
      address: { city: 'Accra', country: 'Ghana' },
      isActive: true,
    });
    hospitalId = hospital._id;
  }

  for (const s of staff) {
    const exists = await User.findOne({ email: s.email });
    if (exists) continue;
    const userData = {
      email: s.email,
      password: TEST_PASSWORD,
      role: s.role,
      firstName: s.firstName,
      lastName: s.lastName,
      hospital: s.hospital ? hospitalId : undefined,
    };
    const user = await User.create(userData);
    if (s.role === 'DOCTOR') {
      await Doctor.create({ user: user._id, hospital: hospitalId });
    }
    if (s.role === 'NURSE') {
      await Nurse.create({ user: user._id, hospital: hospitalId });
    }
    if (s.role === 'LAB_TECHNICIAN') {
      await LabTechnician.create({ user: user._id, hospital: hospitalId });
    }
    if (s.role === 'PHARMACIST') {
      await Pharmacist.create({ user: user._id, hospital: hospitalId });
    }
    if (s.role === 'CARE_COORDINATOR') {
      await CareCoordinator.create({ user: user._id, hospital: hospitalId });
    }
  }
}

async function run() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/premier-care';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
  await runSeed();
  console.log('\nSeed done. Use seeded emails with password TestPass123 to log in.');
  await mongoose.disconnect();
  process.exit(0);
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { runSeed };
