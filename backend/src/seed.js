// Creates the admin account plus a small demo dataset. Safe to run more than once.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Company, Job } = require('./models');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const hash = (p) => bcrypt.hash(p, 10);
  const email = process.env.ADMIN_EMAIL || 'admin@jobnest.com';
  if (!(await User.findOne({ email }))) await User.create({ name: 'JobNest Admin', email, role: 'admin', password: await hash(process.env.ADMIN_PASSWORD || 'Admin@12345') });
  if (!(await User.findOne({ email: 'hr@demo.com' }))) {
    const owner = await User.create({ name: 'Demo Recruiter', email: 'hr@demo.com', role: 'employer', password: await hash('Demo@12345') });
    const c = await Company.create({ owner: owner._id, name: 'Pastel Labs', description: 'We build friendly software for creative teams.', website: 'https://example.com', location: 'Bengaluru', industry: 'Software', size: '11-50', recruiterName: 'Demo Recruiter', verificationStatus: 'verified' });
    const in30 = new Date(Date.now() + 30 * 864e5);
    await Job.insertMany([
      { company: c._id, title: 'Frontend Developer Intern', type: 'internship', workMode: 'remote', location: 'Remote', salary: '₹15,000/month', skills: ['React', 'CSS', 'JavaScript'], minExperience: 0, eligibility: 'Pursuing B.Tech/BCA/MCA', deadline: in30, description: 'Build delightful UI with our design team. You will ship real features from week one and get a mentor.' },
      { company: c._id, title: 'Backend Engineer', type: 'job', workMode: 'hybrid', location: 'Bengaluru', salary: '₹8–12 LPA', skills: ['Node.js', 'MongoDB', 'REST'], minExperience: 1, eligibility: 'Any graduate with 1+ years', deadline: in30, description: 'Design and scale APIs that power our product. Own services end to end.' },
      { company: c._id, title: 'UI/UX Design Intern', type: 'internship', workMode: 'onsite', location: 'Pune', salary: '₹12,000/month', skills: ['Figma', 'Research'], minExperience: 0, deadline: in30, description: 'Work with product managers to craft flows, prototypes and design systems.' },
    ]);
  }
  console.log(`Seed complete. Admin: ${email}  Recruiter: hr@demo.com / Demo@12345`);
  process.exit(0);
})();
