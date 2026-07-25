import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateStructuredPatientAIAssessment,
  generateStructuredCaregiverAIGuidance,
  generateDailyMoodSummaryReport,
  generateRiskEscalationPlan
} from '../src/services/geminiService.js';

test('1. Patient AI Assessment - Leg Pain', async () => {
  const res = await generateStructuredPatientAIAssessment('I have leg pain and muscle tightness');
  assert.equal(typeof res.aiAssessment, 'string');
  assert.ok(res.suggestedSelfCare.length > 0);
  assert.ok(res.voiceSummary.length > 0);
  assert.equal(res.severityLevel, 'Low');
});

test('2. Patient AI Assessment - Anxiety', async () => {
  const res = await generateStructuredPatientAIAssessment('I feel very anxious and nervous tonight');
  assert.equal(typeof res.aiAssessment, 'string');
  assert.ok(res.possibleCauses.length > 0);
  assert.ok(res.voiceSummary.includes('anxiety') || res.voiceSummary.includes('breathing'));
});

test('3. Caregiver AI Guidance - Leg Pain Topic Matching', async () => {
  const res = await generateStructuredCaregiverAIGuidance('My patient has leg pain');
  assert.equal(typeof res.patientSummary, 'string');
  assert.ok(res.patientSummary.includes('leg pain'));
  assert.ok(res.generalCareSuggestions.length >= 3);
  assert.ok(res.questionsToAskPatient.length >= 2);
  assert.ok(res.medicalEvaluationRecommended.length > 0);
});

test('4. Caregiver AI Guidance - Headache Topic Matching', async () => {
  const res = await generateStructuredCaregiverAIGuidance('Patient is suffering from a headache');
  assert.ok(res.patientSummary.includes('headache'));
  assert.ok(res.generalCareSuggestions.some(s => s.toLowerCase().includes('water') || s.toLowerCase().includes('room') || s.toLowerCase().includes('compress')));
});

test('5. Daily Mood Summary Report Generation', async () => {
  const moodLogs = [
    { moodRating: 8, cravingLevel: 2, timestamp: new Date().toISOString() },
    { moodRating: 7, cravingLevel: 3, timestamp: new Date().toISOString() }
  ];
  const report = await generateDailyMoodSummaryReport('Alex Smith', moodLogs);
  assert.equal(typeof report.overallMoodTrend, 'string');
  assert.equal(typeof report.averageMoodScore, 'number');
  assert.ok(report.caregiverActionItems.length > 0);
});

test('6. Risk Escalation Plan Generation', async () => {
  const plan = await generateRiskEscalationPlan('Jordan Lee', ['missed check-in', 'isolation']);
  assert.equal(typeof plan.riskLevel, 'string');
  assert.ok(plan.immediateActions.length > 0);
  assert.ok(plan.communicationScript.length > 0);
});
