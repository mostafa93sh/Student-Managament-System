import 'dotenv/config';
import connectDB from './config/db.js';
import User from './models/User.js';
import Student from './models/Student.js';

const users = [
  { name: 'Admin User', email: 'admin@demo.com', password: 'demo123', role: 'admin' },
  { name: 'Teacher User', email: 'teacher@demo.com', password: 'demo123', role: 'teacher' },
];

const students = [
  { firstName: 'Ahmed', lastName: 'Ali', email: 'ahmed@school.com', dateOfBirth: new Date('2010-03-15'), class: '5A', grade: 88 },
  { firstName: 'Sara', lastName: 'Hassan', email: 'sara@school.com', dateOfBirth: new Date('2011-07-22'), class: '4B', grade: 92 },
  { firstName: 'Omar', lastName: 'Khaled', email: 'omar@school.com', dateOfBirth: new Date('2009-11-02'), class: '6A', grade: 45 },
  { firstName: 'Layla', lastName: 'Nasser', email: 'layla@school.com', dateOfBirth: new Date('2012-01-10'), class: '3A', grade: 78 },
  { firstName: 'Youssef', lastName: 'Ibrahim', email: 'youssef@school.com', dateOfBirth: new Date('2010-09-05'), class: '5B', grade: null },
];

export default async function seed() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('Database already seeded, skipping...');
    return;
  }

  for (const u of users) {
    await User.create(u);
    console.log(`  User created: ${u.email} (${u.role})`);
  }

  for (const s of students) {
    await Student.create(s);
    console.log(`  Student created: ${s.firstName} ${s.lastName}`);
  }

  console.log('\nDemo accounts:');
  console.log('  Admin:   admin@demo.com / demo123');
  console.log('  Teacher: teacher@demo.com / demo123');
}

// Allow standalone run: node seed.js
if (process.argv[1]?.endsWith('seed.js')) {
  await connectDB();
  await seed();
  console.log('\nSeeding complete.');
  process.exit(0);
}
