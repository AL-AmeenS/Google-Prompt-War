import mongoose from 'mongoose';

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  relation: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'caregiver', 'therapist', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  caregiverId: { type: String, default: null },
  qualification: { type: String, default: 'M.Sc. Clinical Psychology, Certified SUD Specialist' },
  specialization: { type: String, default: 'Addiction Recovery & CBT Grounding' },
  experience: { type: String, default: '8+ Years Clinical Practice' },
  phone: { type: String, default: '+1 (555) 234-5678' },
  availabilityStatus: { type: String, default: 'Available Now' },
  lastActiveTime: { type: String, default: 'Active 2 mins ago' },
  emergencyContacts: [emergencyContactSchema]
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
