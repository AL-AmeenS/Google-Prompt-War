import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  caregiverId: { type: String, required: true, index: true },
  patientId: { type: String, required: true, index: true },
  assignedAt: { type: Date, default: Date.now }
});

const messageSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, index: true },
  senderId: { type: String, required: true },
  receiverId: { type: String, required: true },
  text: { type: String, default: '' },
  audioUrl: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  status: { type: String, enum: ['Sent', 'Delivered', 'Read'], default: 'Sent' },
  timestamp: { type: Date, default: Date.now }
});

const aiConversationSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  userRole: { type: String, required: true },
  prompt: { type: String, required: true },
  imageBase64: { type: String },
  structuredResult: { type: Object, required: true },
  caregiverNotified: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});

const notificationSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: 'info' },
  isRead: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});

const moodLogSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  moodRating: { type: Number, required: true, min: 1, max: 10 },
  cravingLevel: { type: Number, required: true, min: 0, max: 10 },
  stressLevel: { type: Number, required: true, min: 0, max: 10 },
  emotionTags: [{ type: String }],
  triggerNote: { type: String, default: '' },
  recordedAt: { type: Date, default: Date.now }
});

const journalEntrySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  entryType: { type: String, enum: ['text', 'voice', 'image'], default: 'text' },
  title: { type: String, default: 'Recovery Reflection' },
  content: { type: String, required: true },
  audioUrl: { type: String },
  imageUrl: { type: String },
  aiSummary: { type: String },
  sentimentScore: { type: Number, default: 0.5 },
  tags: [{ type: String }]
}, { timestamps: true });

const emergencyEventSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  triggeredBy: { type: String, enum: ['voice_command', 'button_click', 'high_risk_flag'], default: 'button_click' },
  distressLevel: { type: String, default: 'high' },
  userLocation: { type: String, default: 'Location shared with emergency contacts' },
  caregiverNotified: { type: Boolean, default: true },
  resolvedStatus: { type: String, enum: ['active', 'resolved'], default: 'active' }
}, { timestamps: true });

const riskAssessmentSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  riskScore: { type: Number, required: true },
  riskLevel: { type: String, enum: ['Low', 'Moderate', 'High', 'Severe'], default: 'Low' },
  triggersIdentified: [{ type: String }],
  recommendedAction: { type: String },
  assessedAt: { type: Date, default: Date.now }
});

export const Assignment = mongoose.models.Assignment || mongoose.model('Assignment', assignmentSchema);
export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
export const AIConversation = mongoose.models.AIConversation || mongoose.model('AIConversation', aiConversationSchema);
export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export const MoodLog = mongoose.models.MoodLog || mongoose.model('MoodLog', moodLogSchema);
export const JournalEntry = mongoose.models.JournalEntry || mongoose.model('JournalEntry', journalEntrySchema);
export const EmergencyEvent = mongoose.models.EmergencyEvent || mongoose.model('EmergencyEvent', emergencyEventSchema);
export const RiskAssessment = mongoose.models.RiskAssessment || mongoose.model('RiskAssessment', riskAssessmentSchema);
