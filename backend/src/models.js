const mongoose = require('mongoose');
const { Schema, model } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref });

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'candidate', 'employer'], required: true },
  active: { type: Boolean, default: true },
}, { timestamps: true }));

const CandidateProfile = model('CandidateProfile', new Schema({
  user: { ...oid('User'), unique: true },
  headline: String, phone: String, location: String, about: String,
  education: [{ school: String, degree: String, year: String }],
  experience: [{ company: String, role: String, duration: String, description: String }],
  skills: [String],
  links: { github: String, linkedin: String, portfolio: String },
  resume: { name: String, size: Number, data: { type: Buffer, select: false }, uploadedAt: Date },
}, { timestamps: true }));

const Company = model('Company', new Schema({
  owner: { ...oid('User'), unique: true },
  name: { type: String, required: true, trim: true },
  description: String, website: String, logo: String, location: String, industry: String, size: String,
  recruiterName: String, recruiterPhone: String,
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
}, { timestamps: true }));

const Job = model('Job', new Schema({
  company: { ...oid('Company'), index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['job', 'internship'], default: 'job' },
  workMode: { type: String, enum: ['remote', 'onsite', 'hybrid'], default: 'onsite' },
  location: String,
  salary: String,
  skills: [String],
  minExperience: { type: Number, default: 0 },
  eligibility: String,
  deadline: Date,
  status: { type: String, enum: ['draft', 'published', 'closed', 'removed'], default: 'published' },
  reports: [{ user: oid('User'), reason: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true }));

const appSchema = new Schema({
  job: { ...oid('Job'), index: true },
  candidate: oid('User'),
  coverLetter: String,
  resumeSnapshot: { name: String, data: { type: Buffer, select: false } },
  status: { type: String, enum: ['applied', 'shortlisted', 'interview', 'rejected'], default: 'applied' },
  notes: [{ text: String, at: { type: Date, default: Date.now } }],
  appliedAt: { type: Date, default: Date.now },
}, { timestamps: true });
appSchema.index({ job: 1, candidate: 1 }, { unique: true }); // prevents duplicate applications
const Application = model('Application', appSchema);

const Notification = model('Notification', new Schema({
  user: { ...oid('User'), index: true },
  message: String, link: String, readAt: Date,
}, { timestamps: true }));

module.exports = { User, CandidateProfile, Company, Job, Application, Notification };
