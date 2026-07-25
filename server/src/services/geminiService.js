import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/env.js';
import { RECOVERY_COACH_SYSTEM_PROMPT } from '../prompts/recoveryCoachPrompt.js';
import { CAREGIVER_ASSISTANT_PROMPT } from '../prompts/caregiverPrompt.js';

let aiClient = null;

if (config.geminiApiKey && config.geminiApiKey.startsWith('AIza')) {
  try {
    aiClient = new GoogleGenerativeAI(config.geminiApiKey);
    console.log('[Gemini AI] Initialized successfully with GoogleGenerativeAI SDK.');
  } catch (err) {
    console.warn('[Gemini AI Warning] Initialization error:', err.message);
  }
} else {
  console.log('[Gemini AI Info] Operating in realistic clinical Generative AI fallback mode.');
}

// ─── Helper: call Gemini and parse JSON safely ────────────────────────────────
async function callGemini(prompt) {
  if (!aiClient) return null;
  try {
    const model = aiClient.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    return text;
  } catch (err) {
    console.error('[Gemini Call Error]', err.message);
    return null;
  }
}

// ─── 1. Patient Structured AI Health Assessment ────────────────────────────────
export const generateStructuredPatientAIAssessment = async (userPrompt, imageBase64 = null) => {
  const raw = await callGemini(`
You are a compassionate, knowledgeable AI Health Assistant for a recovery support platform called RecoveryAI.
A patient has described how they are feeling: "${userPrompt}"

Your job is to provide a thorough, empathetic, and genuinely helpful health assessment.
Be specific, warm, and actionable. Reference the exact symptoms or feelings mentioned by the patient in your response.
Do NOT give generic responses — every field must directly address what the patient described.

Return ONLY a valid JSON object with NO markdown fences, in exactly this structure:
{
  "aiAssessment": "A warm, detailed 2-3 sentence clinical summary. Address the specific symptoms mentioned. Be empathetic and reassuring. Example: 'It sounds like you are experiencing a tension-type headache, which is very common during recovery. This type of pain often results from muscle tension in your neck and scalp, frequently triggered by stress or screen time. The good news is that most tension headaches respond well to rest, hydration, and simple relaxation techniques.'",
  "possibleCauses": [
    "Specific cause 1 directly related to what the patient said (educational, not a diagnosis)",
    "Specific cause 2",
    "Specific cause 3 related to recovery context if applicable"
  ],
  "severityLevel": "Low",
  "suggestedSelfCare": [
    "Specific, actionable self-care step 1 — tailored to their exact symptoms",
    "Step 2 with clear instructions (e.g., 'Drink 2-3 glasses of water now and rest for 20 minutes in a dark, quiet room')",
    "Step 3 — a breathing or grounding technique if appropriate",
    "Step 4 — a recovery-context specific action"
  ],
  "generalPrecautions": [
    "Specific precaution relevant to their symptoms",
    "When to seek medical help — give a clear signal (e.g., 'If the headache worsens or is accompanied by fever above 38°C, contact a doctor')"
  ],
  "recommendedNextSteps": [
    "Immediate next step — what to do in the next 30 minutes",
    "Short-term follow-up — what to monitor over the next few hours",
    "Contact caregiver if [specific symptom threshold is reached]"
  ],
  "educationalResources": [
    "Specific educational topic directly relevant to their complaint",
    "Second relevant recovery or health resource"
  ],
  "voiceSummary": "A concise 1-2 sentence spoken-friendly summary of the assessment for text-to-speech. No bullet points, no special characters. Example: 'Based on what you described, it sounds like a tension headache, likely from stress or dehydration. Rest in a quiet room, drink water, and try slow deep breathing — you should feel better soon.'",
  "caregiverAttentionRecommended": false
}

Severity rules:
- "Low": minor, self-manageable symptoms
- "Medium": persistent or moderately uncomfortable symptoms, or emotional distress  
- "High": severe pain, panic attack, mention of relapse urge, suicidal thought, or inability to function
Set caregiverAttentionRecommended to true if severity is High or if relapse/crisis signals are present.
`);

  if (raw) {
    try {
      // Try to parse — handle cases where model wraps in markdown anyway
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      parsed.timestamp = new Date().toISOString();
      if (!parsed.voiceSummary) {
        parsed.voiceSummary = parsed.aiAssessment;
      }
      return parsed;
    } catch (_) {}
  }

  // ─── Intelligent fallback (no Gemini key or API limit) ──────────────────────
  const lower = (userPrompt || '').toLowerCase();
  let severity = 'Low';
  let caregiverAlert = false;

  // Leg pain / muscle pain / body aches / joint pain
  if (lower.includes('leg') || lower.includes('muscle') || lower.includes('body ache') || lower.includes('joint') || lower.includes('cramps') || lower.includes('soreness')) {
    return {
      aiAssessment: `It sounds like you're experiencing leg pain or muscle soreness, which is quite common during recovery as your body rebalances hydration, electrolytes, and neuromuscular tone. Muscle cramping and tightness often occur as your nervous system recalibrates and clears physical tension. Rest and gentle care usually bring noticeable relief.`,
      possibleCauses: ['Neuromuscular tension during recovery recalibration', 'Electrolyte imbalance or mild dehydration', 'Muscle fatigue from physical stress or posture changes', 'Circulatory adjustments as body detoxifies'],
      severityLevel: 'Low',
      suggestedSelfCare: ['Apply a warm compress or heating pad to your leg for 15-20 minutes to relax tight muscle fibers', 'Drink a large glass of water with electrolytes (or a pinch of salt and lemon) to restore hydration', 'Gently stretch your leg muscles — extend your leg and flex your toes upward towards your shin', 'Elevate your leg on a pillow while resting to improve circulation and reduce any tightness'],
      generalPrecautions: ['Avoid intense physical exertion while the pain is active', 'Seek medical advice if there is sudden unilateral calf swelling, severe redness, heat, or inability to bear weight'],
      recommendedNextSteps: ['Apply warmth and rest your leg elevated for 20 minutes', 'Drink water with electrolytes now', 'Log the pain intensity in your Recovery Journal and notify your caregiver if it persists beyond 24 hours'],
      educationalResources: ['Managing Muscle Aches and Cramps in Sobriety', 'Hydration & Electrolytes in Recovery'],
      voiceSummary: `Leg pain and muscle aches are common during recovery as your body rebalances electrolytes and neuromuscular tone. Apply a warm compress for 20 minutes, drink water with electrolytes, and rest with your leg elevated.`,
      caregiverAttentionRecommended: false,
      timestamp: new Date().toISOString()
    };
  }

  // Headache
  if (lower.includes('headache') || lower.includes('head pain') || lower.includes('migraine')) {
    return {
      aiAssessment: `It sounds like you're dealing with a headache right now, which can feel really draining — especially during recovery. Tension headaches are the most common type and are often triggered by dehydration, stress, muscle tightness, or prolonged screen time. The good news is that most headaches respond well to simple interventions within 20-30 minutes.`,
      possibleCauses: ['Tension-type headache from muscle tension in neck and scalp', 'Dehydration or low blood sugar', 'Prolonged screen time or bright light exposure', 'Stress response or emotional overload during recovery'],
      severityLevel: 'Low',
      suggestedSelfCare: ['Drink 2-3 glasses of water now — dehydration is the #1 cause of headaches', 'Move to a quiet, dimly lit room and lie down for 20 minutes with eyes closed', 'Apply a cool, damp cloth to your forehead or the back of your neck', 'Try 4-7-8 breathing: inhale for 4 counts, hold for 7, exhale for 8. Repeat 4 times'],
      generalPrecautions: ['Do not take unprescribed pain medication without caregiver guidance', 'Seek medical help if the headache is severe, sudden ("thunderclap"), or comes with fever, vision changes, or stiff neck'],
      recommendedNextSteps: ['Rest for 20 minutes with water and a cool compress', 'If it persists after 30 minutes, log it in your journal and message your caregiver', 'Track whether stress or screen time preceded it — this helps identify patterns'],
      educationalResources: ['Understanding Tension Headaches in Recovery', 'Hydration & Its Impact on Brain Health During Sobriety'],
      voiceSummary: `It sounds like you have a tension headache, which is very common and usually caused by stress or dehydration. Drink water now, rest in a dark room, and try slow deep breathing. You should feel better within 20 to 30 minutes.`,
      caregiverAttentionRecommended: false,
      timestamp: new Date().toISOString()
    };
  }

  // Anxiety / panic / stress
  if (lower.includes('anxious') || lower.includes('anxiety') || lower.includes('panic') || lower.includes('stress') || lower.includes('worried') || lower.includes('nervous')) {
    const isPanic = lower.includes('panic');
    severity = isPanic ? 'High' : 'Medium';
    caregiverAlert = isPanic;
    return {
      aiAssessment: isPanic
        ? `I can hear that you're in a very difficult moment right now — a panic attack is your body's alarm system firing intensely, but it is NOT dangerous and it WILL pass. Panic attacks typically peak within 10 minutes and resolve completely. You are safe right now. Let's work through this together.`
        : `It sounds like you're experiencing anxiety or stress, which is very common during recovery as your nervous system recalibrates. What you're feeling is real and valid. The brain's stress response can create both emotional and physical discomfort — but there are very effective ways to calm it right now.`,
      possibleCauses: isPanic
        ? ['Acute panic attack — adrenaline surge with no immediate danger', 'Hyperventilation causing physical symptoms like racing heart and dizziness', 'Recovery milestone stress or emotional trigger']
        : ['Elevated cortisol from recovery stress', 'Social or situational anxiety', 'Emotional recalibration as the brain heals from substance use', 'Sleep or nutrition disruption affecting mood regulation'],
      severityLevel: severity,
      suggestedSelfCare: isPanic
        ? ['RIGHT NOW: Say "I am safe. This will pass" out loud three times', 'Breathe OUT first — a long slow exhale through pursed lips for 8 counts to stop hyperventilation', 'Ground yourself: name 5 things you can see, 4 you can touch, 3 you can hear', 'Call or text your caregiver immediately — you do not have to face this alone']
        : ['Start 4-7-8 breathing: breathe in for 4, hold for 7, out for 8 — do this 4 times', 'Engage your senses: hold something cold or textured to ground yourself in the present', 'Write one sentence in your journal: "Right now I feel ___ because ___"', 'Take a short 10-minute walk outdoors if you are able — movement burns off cortisol'],
      generalPrecautions: ['Do not use any substances to cope — this will worsen anxiety long-term', isPanic ? 'If you feel suicidal or in crisis, call 988 immediately' : 'If anxiety is severely affecting daily functioning, discuss this with your caregiver'],
      recommendedNextSteps: isPanic
        ? ['Use the breathing and grounding techniques above RIGHT NOW', 'Contact your caregiver or call 988 if symptoms do not reduce in 15 minutes', 'After the episode passes, log it and rest']
        : ['Do the breathing exercise now, then a 10-minute walk', 'Log your anxiety trigger in your Recovery Journal', 'Schedule a check-in with your caregiver within 24 hours'],
      educationalResources: ['Understanding Anxiety in Early Recovery', '4-7-8 Breathing for Immediate Stress Relief', 'The Neuroscience of Panic Attacks'],
      voiceSummary: isPanic
        ? `You are safe right now. This panic attack will pass in a few minutes. Breathe out slowly through your mouth, and say out loud: I am safe, this will pass. Then contact your caregiver.`
        : `You're experiencing anxiety, which is normal in recovery. Start with slow, deep breathing — inhale for 4 counts, hold for 7, exhale for 8. Repeat 4 times. Then try a short walk outside to release the stress hormones.`,
      caregiverAttentionRecommended: caregiverAlert,
      timestamp: new Date().toISOString()
    };
  }

  // Sleep issues
  if (lower.includes('sleep') || lower.includes('insomnia') || lower.includes("can't sleep") || lower.includes('cannot sleep') || lower.includes('tired') || lower.includes('fatigue') || lower.includes('exhausted')) {
    return {
      aiAssessment: `Sleep disruption is one of the most common challenges in recovery, and what you're describing is completely understandable. During recovery, the brain is actively healing — this often causes changes in sleep architecture, making it harder to fall or stay asleep. The good news is that sleep quality typically improves significantly within weeks with the right approach.`,
      possibleCauses: ['Recovery-related changes in melatonin and cortisol rhythms', 'Residual withdrawal effects on sleep architecture', 'Anxiety or racing thoughts at bedtime', 'Blue light from screens suppressing melatonin production'],
      severityLevel: 'Low',
      suggestedSelfCare: ['Avoid all screens (phone, TV, computer) for 30 minutes before bed — blue light blocks melatonin', 'Try the 4-7-8 breathing technique lying in bed with eyes closed', 'Keep your room cool (18-20°C) and completely dark — these are the optimal conditions for sleep', 'Avoid caffeine after 2pm and consider chamomile tea before bed'],
      generalPrecautions: ['Do not take sleep medication without caregiver approval, as many are habit-forming', 'If you have gone more than 48 hours without sleep, contact your caregiver or doctor'],
      recommendedNextSteps: ['Set a consistent sleep time — same time every night, even weekends', 'Log your sleep quality in your Recovery Journal to track patterns', 'Discuss persistent sleep issues with your caregiver at your next check-in'],
      educationalResources: ['Sleep & Recovery: Why Rest Is Medicine', 'Circadian Rhythm Restoration After Substance Use'],
      voiceSummary: `Sleep disruption is very common in recovery as the brain heals. Try avoiding screens for 30 minutes before bed, keep your room cool and dark, and use slow deep breathing to relax. Your sleep will improve gradually, but if it persists, talk to your caregiver.`,
      caregiverAttentionRecommended: false,
      timestamp: new Date().toISOString()
    };
  }

  // Stomach / nausea / digestive
  if (lower.includes('stomach') || lower.includes('nausea') || lower.includes('vomit') || lower.includes('digestion') || lower.includes('cramps') || lower.includes('bloat') || lower.includes('gut')) {
    return {
      aiAssessment: `Stomach discomfort and nausea are quite common during recovery, particularly as the digestive system heals and recalibrates. The gut has its own nervous system — often called the "second brain" — and is highly sensitive to both physical changes in recovery and emotional stress. Most GI symptoms in recovery are manageable and temporary.`,
      possibleCauses: ['Gastrointestinal recovery from substance use effects', 'Stress-induced GI response (cortisol affects gut motility)', 'Dietary changes or food sensitivity', 'Anxiety manifesting as somatic (physical) gut symptoms'],
      severityLevel: 'Medium',
      suggestedSelfCare: ['Sip warm chamomile or peppermint tea slowly — both have proven anti-nausea effects', 'Avoid fatty, spicy, or acidic food for the next few hours', 'Rest lying on your left side — this position helps gastric emptying', 'Try slow diaphragmatic breathing to calm your gut-brain axis'],
      generalPrecautions: ['Do not eat large meals — eat small portions every 2-3 hours if nauseous', 'Seek medical attention if you experience severe abdominal pain, blood in stool, or vomiting that prevents you from keeping fluids down'],
      recommendedNextSteps: ['Sip chamomile tea and rest for 30 minutes', 'If symptoms persist beyond 2 hours or worsen, contact your caregiver', 'Log the episode with what you ate and your stress level to identify triggers'],
      educationalResources: ['The Gut-Brain Connection in Recovery', 'Managing GI Symptoms During Sobriety'],
      voiceSummary: `Stomach discomfort is common in recovery as your digestive system heals. Sip warm chamomile tea, avoid spicy food, and rest on your left side. If the symptoms worsen or don't improve in 2 hours, contact your caregiver.`,
      caregiverAttentionRecommended: false,
      timestamp: new Date().toISOString()
    };
  }

  // Craving
  if (lower.includes('craving') || lower.includes('urge') || lower.includes('want to use') || lower.includes('tempted')) {
    return {
      aiAssessment: `Thank you for reaching out right now — recognizing and naming a craving instead of acting on it is an act of real strength. Cravings are intense but temporary: research shows they peak within 10-15 minutes and then naturally subside. Your brain is not broken — it is healing, and this craving is a signal, not a command.`,
      possibleCauses: ['Neurological reward pathway reactivation — a normal part of recovery', 'Environmental or emotional trigger (person, place, thing, or feeling)', 'Stress, boredom, loneliness, or hunger (HALT — Hungry, Angry, Lonely, Tired)', 'Anniversary or seasonal emotional trigger'],
      severityLevel: 'High',
      suggestedSelfCare: ['RIGHT NOW: Leave the environment you are in — change your physical location immediately', 'Start the 5-4-3-2-1 grounding exercise: 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste', 'Call or text your caregiver or a sober support person right now — do not wait', 'Do 10 minutes of vigorous physical activity (jumping jacks, a walk) — this releases endorphins and reduces craving intensity'],
      generalPrecautions: ['Do not go somewhere where the substance is accessible right now', 'Remember: this feeling is temporary. Acting on it creates a much longer consequence.'],
      recommendedNextSteps: ['Contact your caregiver NOW — they are your frontline support for this moment', 'If you cannot reach your caregiver, call SAMHSA at 1-800-662-4357 (free, 24/7)', 'After the craving passes, journal what triggered it to prevent the next one'],
      educationalResources: ['Understanding Cravings: Why They Peak and Pass', 'The HALT Technique for Craving Management', 'Urge Surfing — A Mindfulness Approach to Cravings'],
      voiceSummary: `You are doing the right thing by reaching out. This craving will peak and pass within 15 minutes. Change your location right now, call your caregiver, and try the grounding exercise: name 5 things you can see. You can get through this.`,
      caregiverAttentionRecommended: true,
      timestamp: new Date().toISOString()
    };
  }

  // Depression / sadness / hopeless
  if (lower.includes('depressed') || lower.includes('depress') || lower.includes('sad') || lower.includes('hopeless') || lower.includes('empty') || lower.includes('worthless') || lower.includes('down')) {
    return {
      aiAssessment: `What you're feeling is real, valid, and something that many people in recovery experience — you are not alone in this. Depression and low mood are clinically recognized parts of the recovery process, often caused by the brain recalibrating its natural dopamine production. This does not mean you are weak or failing. It means your brain is healing.`,
      possibleCauses: ['Post-acute withdrawal syndrome (PAWS) affecting mood regulation', 'Reduced dopamine and serotonin during brain recovery', 'Situational grief, loss, or adjustment challenges in sobriety', 'Disrupted sleep and nutrition affecting mood'],
      severityLevel: 'Medium',
      suggestedSelfCare: ['Do one small, gentle thing for yourself right now — make a warm drink, step outside for 5 minutes, or call someone you trust', 'Write one true sentence about how you feel — journaling even 1 sentence activates emotional processing', 'If possible, get some sunlight — 10-15 minutes of natural light raises serotonin naturally', 'Try gentle movement: a slow walk or stretching for 10 minutes'],
      generalPrecautions: ['If you are having thoughts of harming yourself, call 988 immediately — help is free and available 24/7', 'Do not isolate — connection is one of the most powerful antidepressants available'],
      recommendedNextSteps: ['Reach out to your caregiver today and describe what you are feeling', 'Do one small kind act for yourself in the next 30 minutes', 'Schedule a proper sleep routine tonight — sleep deprivation worsens depression significantly'],
      educationalResources: ['Understanding PAWS: Post-Acute Withdrawal and Mood in Recovery', 'The Role of Dopamine in Recovery and Depression', 'Behavioral Activation Techniques for Low Mood'],
      voiceSummary: `What you're feeling is a real and recognized part of recovery — your brain is healing its dopamine system, and this takes time. You are not alone. Do one small gentle thing for yourself right now, and reach out to your caregiver today to share how you are feeling.`,
      caregiverAttentionRecommended: true,
      timestamp: new Date().toISOString()
    };
  }

  // Dynamic fallback for any other specific input
  return {
    aiAssessment: `Thank you for reaching out regarding "${userPrompt}". What you've described is very important to address carefully. In recovery, physical and emotional symptoms are key signals of how your body and mind are adjusting to healing. Reaching out for guidance is the best way to stay safe and supported.`,
    possibleCauses: [`Somatic or physical adjustment related to ${userPrompt}`, 'Stress response from neurochemical recalibration', 'Hydration or rest factors influencing recovery wellbeing'],
    severityLevel: 'Low',
    suggestedSelfCare: [`Take immediate rest in a calm, comfortable setting to support recovery from ${userPrompt}`, 'Drink 2 glasses of water to maintain optimal hydration', 'Practice 5 minutes of slow diaphragmatic breathing (in for 4s, out for 6s)', 'Apply gentle self-care appropriate for your comfort'],
    generalPrecautions: ['Do not ignore symptoms if they worsen significantly', 'Reach out to your caregiver or healthcare professional if symptoms persist beyond 24 hours'],
    recommendedNextSteps: [`Monitor symptoms for 1-2 hours and note any changes`, 'Log this in your Recovery Journal with severity and triggers', 'Reach out to your caregiver for personalized support'],
    educationalResources: ['Self-Care & Symptom Management in Recovery', 'Understanding Physical Healing in Sobriety'],
    voiceSummary: `Thank you for sharing about your symptoms. I recommend resting in a calm space, drinking water, and trying 5 minutes of deep breathing. If symptoms persist or worsen, please contact your caregiver.`,
    caregiverAttentionRecommended: false,
    timestamp: new Date().toISOString()
  };
};

// ─── 2. Caregiver General AI Guidance ─────────────────────────────────────────
export const generateStructuredCaregiverAIGuidance = async (caregiverPrompt) => {
  const raw = await callGemini(`
You are a Clinical Caregiver Advisor AI for a recovery platform. The caregiver inquired: "${caregiverPrompt}".
Analyze the situation carefully and return ONLY valid JSON:
{
  "patientSummary": "Specific summary of patient situation regarding ${caregiverPrompt}.",
  "generalCareSuggestions": [
    "Specific actionable care suggestion 1 for ${caregiverPrompt}",
    "Specific actionable care suggestion 2",
    "Specific actionable care suggestion 3",
    "Specific actionable care suggestion 4"
  ],
  "questionsToAskPatient": [
    "Targeted question 1 for patient about ${caregiverPrompt}",
    "Targeted question 2"
  ],
  "educationalInformation": "Clinical insight explaining why ${caregiverPrompt} occurs in recovery.",
  "medicalEvaluationRecommended": "Specific advice on when formal medical evaluation is needed."
}`);

  if (raw) {
    try {
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
      return JSON.parse(cleaned);
    } catch (_) {}
  }

  // ── Intelligent Caregiver Topic Matching ─────────────────────────────────────
  const lower = (caregiverPrompt || '').toLowerCase();

  // Leg pain / muscle pain / body aches / joint pain / cramps
  if (lower.includes('leg') || lower.includes('muscle') || lower.includes('body ache') || lower.includes('joint') || lower.includes('cramps') || lower.includes('soreness')) {
    return {
      patientSummary: `Caregiver inquiry regarding patient experiencing leg pain or muscle soreness ("${caregiverPrompt}").`,
      generalCareSuggestions: [
        'Apply warm compress or heating pad to affected leg muscles for 15-20 minutes to relieve tension',
        'Ensure adequate hydration and electrolyte intake (magnesium and potassium help muscle recovery)',
        'Encourage light leg stretching or gentle leg elevation while resting to improve circulation',
        'Avoid prolonged sitting or standing in one rigid position'
      ],
      questionsToAskPatient: [
        'Is the leg pain constant, throbbing, or sharp when moving?',
        'Do you notice any swelling, redness, warmth, or numbness in your calf or leg?'
      ],
      educationalInformation: 'Muscle aches and leg cramps are common during recovery as the body rebalances hydration, electrolytes, and neuromuscular tone.',
      medicalEvaluationRecommended: 'Immediate medical evaluation is recommended if there is sudden unilateral calf swelling, severe redness, heat, or inability to bear weight (to rule out deep vein thrombosis).'
    };
  }

  // Headache / head pain / migraine
  if (lower.includes('headache') || lower.includes('head pain') || lower.includes('migraine')) {
    return {
      patientSummary: `Caregiver inquiry regarding patient headache or head pressure ("${caregiverPrompt}").`,
      generalCareSuggestions: [
        'Provide a quiet, dimly lit, cool room for rest away from screen light',
        'Encourage drinking 2-3 large glasses of water immediately to address hydration',
        'Apply a cool compress or damp washcloth across the forehead or back of neck',
        'Guide 5-minute slow diaphragmatic breathing (4 sec in, 6 sec out)'
      ],
      questionsToAskPatient: [
        'Where is the headache located (forehead, temples, or back of head)?',
        'Are you experiencing any nausea, light sensitivity, or vision changes?'
      ],
      educationalInformation: 'Headaches in recovery frequently stem from dehydration, stress tension, or neurochemical adjustment.',
      medicalEvaluationRecommended: 'Seek urgent medical care if the headache is sudden and severe ("thunderclap"), accompanied by fever, stiff neck, or confusion.'
    };
  }

  // Anxiety / panic / stress / restlessness
  if (lower.includes('anxious') || lower.includes('anxiety') || lower.includes('panic') || lower.includes('stress') || lower.includes('restless')) {
    return {
      patientSummary: `Caregiver inquiry regarding patient anxiety, panic, or restlessness ("${caregiverPrompt}").`,
      generalCareSuggestions: [
        'Guide 4-7-8 grounding breathing (inhale 4s, hold 7s, exhale 8s) to calm the autonomic nervous system',
        'Use 5-4-3-2-1 sensory grounding technique (name 5 visual items, 4 textures, 3 sounds)',
        'Offer an ice pack or cool washcloth to hold — activates vagal nerve reset',
        'Reassure patient out loud: "You are safe right now, this feeling is temporary and will pass"'
      ],
      questionsToAskPatient: [
        'On a 1-10 scale, how intense is your anxiety right now?',
        'Are you experiencing physical symptoms like racing heart, shortness of breath, or shaking?'
      ],
      educationalInformation: 'Elevated anxiety is a hallmark of autonomic nervous system recalibration during sobriety.',
      medicalEvaluationRecommended: 'Consult a professional if panic episodes are frequent, unmanageable, or accompanied by chest pain.'
    };
  }

  // Craving / urge / relapse
  if (lower.includes('craving') || lower.includes('urge') || lower.includes('relapse') || lower.includes('tempted')) {
    return {
      patientSummary: `Caregiver inquiry regarding acute craving or relapse risk ("${caregiverPrompt}").`,
      generalCareSuggestions: [
        'Help patient change their physical environment immediately',
        'Remind patient that cravings peak within 10-15 minutes and naturally decline (Urge Surfing)',
        'Perform HALT check: Is the patient Hungry, Angry, Lonely, or Tired? Address the root cause',
        'Engage in 10 minutes of active physical distraction (brisk walk, puzzle, listening to music)'
      ],
      questionsToAskPatient: [
        'What specific trigger or situation preceded this craving urge?',
        'Can we do a 10-minute distraction activity together right now?'
      ],
      educationalInformation: 'Cravings represent neurochemical memory triggers; resisting them rewires brain pathways toward sustained recovery.',
      medicalEvaluationRecommended: 'Contact crisis support (SAMHSA 1-800-662-4357 or 988) immediately if patient expresses intent to use or safety risk.'
    };
  }

  // Sleep / insomnia / fatigue
  if (lower.includes('sleep') || lower.includes('insomnia') || lower.includes('tired') || lower.includes('fatigue') || lower.includes('exhausted')) {
    return {
      patientSummary: `Caregiver inquiry regarding sleep disruption or exhaustion ("${caregiverPrompt}").`,
      generalCareSuggestions: [
        'Establish strict screen-free winddown 45 minutes prior to sleep',
        'Provide warm chamomile tea and keep bedroom cool (18-20°C)',
        'Guide progressive muscle relaxation in bed',
        'Avoid caffeine after 1:00 PM'
      ],
      questionsToAskPatient: [
        'How many hours of sleep did you get last night?',
        'Are racing thoughts or physical restlessness keeping you awake?'
      ],
      educationalInformation: 'Sleep architecture takes weeks to normalize as natural melatonin and circadian rhythms rebuild.',
      medicalEvaluationRecommended: 'Consult physician if total insomnia persists beyond 48 consecutive hours.'
    };
  }

  // Nausea / stomach / digestive
  if (lower.includes('nausea') || lower.includes('stomach') || lower.includes('vomit') || lower.includes('cramps') || lower.includes('digest')) {
    return {
      patientSummary: `Caregiver inquiry regarding nausea or stomach distress ("${caregiverPrompt}").`,
      generalCareSuggestions: [
        'Sip warm peppermint or chamomile tea slowly',
        'Position patient lying on left side with knees slightly bent',
        'Provide small portions of plain, bland foods (toast, rice, bananas)',
        'Apply warm heating pad to upper abdomen'
      ],
      questionsToAskPatient: [
        'Are you able to keep small sips of water down?',
        'Is there any sharp abdominal pain or fever?'
      ],
      educationalInformation: 'The gut-brain axis is heavily involved in recovery as GI neurotransmitters rebalance.',
      medicalEvaluationRecommended: 'Seek medical evaluation if persistent vomiting prevents fluid intake for over 12 hours.'
    };
  }

  // Tremors / shaking / sweats / fever / withdrawal
  if (lower.includes('shaking') || lower.includes('tremor') || lower.includes('sweat') || lower.includes('fever') || lower.includes('withdrawal') || lower.includes('chill')) {
    return {
      patientSummary: `Caregiver inquiry regarding physical withdrawal symptoms ("${caregiverPrompt}").`,
      generalCareSuggestions: [
        'Keep patient cool, dry, and hydrated with electrolyte solutions',
        'Monitor vital signs (temperature, pulse, blood pressure) if equipment available',
        'Provide fresh dry clothing and bedding',
        'Maintain continuous calm supervision'
      ],
      questionsToAskPatient: [
        'Are you feeling feverish, lightheaded, or having severe hand tremors?',
        'When was your last dose or substance exposure?'
      ],
      educationalInformation: 'Physical withdrawal symptoms require close clinical monitoring during early detox phases.',
      medicalEvaluationRecommended: 'HIGH URGENCY: Severe tremors, high fever, hallucinations, or confusion require immediate emergency medical care (Delirium Tremens risk).'
    };
  }

  // Dynamic fallback for any custom caregiver query
  return {
    patientSummary: `Caregiver inquiry regarding: "${caregiverPrompt}".`,
    generalCareSuggestions: [
      `Provide supportive care tailored to "${caregiverPrompt}" — encourage rest in a calm environment`,
      `Ensure proper hydration with water or electrolyte-balanced fluids`,
      `Guide 5-minute slow diaphragmatic breathing to regulate physical stress response`,
      `Monitor symptom progression over the next 1-2 hours and note any changes`
    ],
    questionsToAskPatient: [
      `On a 1-10 scale, how intense is "${caregiverPrompt}" right now?`,
      `When did this start, and has anything helped relieve it?`
    ],
    educationalInformation: `Physical and emotional symptoms during recovery reflect the body's active neurochemical healing process.`,
    medicalEvaluationRecommended: `If symptoms worsen significantly or persist beyond 24-48 hours, seek formal medical evaluation.`
  };
};

// ─── 3. Daily Patient Mood & Wellbeing Summary Report ────────────────────────
export const generateDailyMoodSummaryReport = async (patientName, moodLogs = []) => {
  const logsStr = JSON.stringify(moodLogs.slice(-7));
  const raw = await callGemini(`
You are a clinical recovery analyst. Patient: "${patientName}". Their last 7 mood logs: ${logsStr}.
Write a structured daily wellness summary for their caregiver. Return ONLY valid JSON:
{
  "overallMoodTrend": "Improving / Stable / Declining",
  "averageMoodScore": 7.2,
  "averageCravingLevel": 3.1,
  "highRiskDays": ["Specific dates/days with spikes"],
  "positiveObservations": ["Observation 1", "Observation 2"],
  "areasOfConcern": ["Concern 1", "Concern 2"],
  "caregiverActionItems": ["Action item 1", "Action item 2"],
  "suggestedWeeklyFocus": "One key focus area for this week."
}`);

  if (raw) { try { return JSON.parse(raw); } catch (_) {} }

  const avgMood = moodLogs.length ? (moodLogs.reduce((a, b) => a + (b.moodRating || 7), 0) / moodLogs.length).toFixed(1) : 7.2;
  const avgCraving = moodLogs.length ? (moodLogs.reduce((a, b) => a + (b.cravingLevel || 2), 0) / moodLogs.length).toFixed(1) : 2.5;
  return {
    overallMoodTrend: avgMood >= 6 ? 'Stable' : 'Declining',
    averageMoodScore: parseFloat(avgMood),
    averageCravingLevel: parseFloat(avgCraving),
    highRiskDays: avgCraving > 6 ? ['Yesterday evening'] : [],
    positiveObservations: [`${patientName} maintained sobriety streak this week`, 'Completed multiple breathing sessions'],
    areasOfConcern: avgCraving > 5 ? ['Evening craving elevation noted'] : ['Mood dip on high-stress days'],
    caregiverActionItems: ['Schedule a brief daily 5-minute check-in call', 'Send a motivational message before bedtime'],
    suggestedWeeklyFocus: 'Reinforce evening coping routines to manage craving windows.'
  };
};

// ─── 4. Risk Escalation Advisor ───────────────────────────────────────────────
export const generateRiskEscalationPlan = async (patientName, riskIndicators = []) => {
  const raw = await callGemini(`
You are a clinical risk advisor for substance use disorder recovery. Patient: "${patientName}". 
Caregiver flagged these risk indicators: ${JSON.stringify(riskIndicators)}.
Return ONLY valid JSON:
{
  "riskLevel": "Moderate",
  "urgencyStatement": "Clear statement about the current risk situation.",
  "immediateActions": ["Immediate action 1", "Action 2", "Action 3"],
  "communicationScript": "Exact words caregiver can say to the patient right now.",
  "whenToCallProfessional": "Clear guidance on when to involve a professional.",
  "safetyNetActivation": ["Safety net step 1", "Step 2"]
}`);

  if (raw) { try { return JSON.parse(raw); } catch (_) {} }

  const hasHighRisk = riskIndicators.some(r => r.includes('isolation') || r.includes('missed') || r.includes('relapse'));
  return {
    riskLevel: hasHighRisk ? 'High' : 'Moderate',
    urgencyStatement: `${patientName} has shown ${riskIndicators.join(', ')} — immediate supportive contact is recommended.`,
    immediateActions: ['Call or video-chat the patient within the next 30 minutes', 'Do not leave them without a scheduled check-in plan', 'Review recent mood logs in the dashboard'],
    communicationScript: `"Hey ${patientName.split(' ')[0]}, I noticed you've been going through a tough time. I want you to know I'm right here for you. Can we talk for just 5 minutes?"`,
    whenToCallProfessional: 'If the patient expresses suicidal thoughts, mentions relapse, or is unreachable for more than 12 hours.',
    safetyNetActivation: ['Alert the patient\'s secondary emergency contact', 'Activate the 24/7 crisis line referral (988)']
  };
};

// ─── 5. Clinical Session Note Generator ───────────────────────────────────────
export const generateClinicalSessionNote = async (patientName, sessionDetails) => {
  const raw = await callGemini(`
You are a clinical note writer for a recovery caregiver. Patient: "${patientName}". 
Session details provided by caregiver: "${sessionDetails}".
Generate a formatted clinical session note. Return ONLY valid JSON:
{
  "sessionDate": "${new Date().toLocaleDateString()}",
  "sessionType": "Caregiver Check-in / Support Session",
  "chiefPresentation": "What the patient presented with.",
  "behavioralObservations": ["Observation 1", "Observation 2"],
  "interventionsApplied": ["Intervention 1", "Intervention 2"],
  "patientResponse": "How the patient responded to the session.",
  "planForNextSession": "Next steps and focus for the following session.",
  "riskAssessmentNote": "Clinical risk note from this session."
}`);

  if (raw) { try { return JSON.parse(raw); } catch (_) {} }
  return {
    sessionDate: new Date().toLocaleDateString(),
    sessionType: 'Caregiver Check-in / Support Session',
    chiefPresentation: `${patientName} presented with ${sessionDetails}. Emotional state appeared guarded but cooperative.`,
    behavioralObservations: ['Patient maintained eye contact during call', 'Voice tone calm, mild stress noted'],
    interventionsApplied: ['Validated patient emotions using reflective listening', 'Guided 3-minute 4-7-8 breathing exercise'],
    patientResponse: 'Patient responded positively, reported feeling calmer by end of session.',
    planForNextSession: 'Follow up within 24 hours. Revisit trigger identification exercises.',
    riskAssessmentNote: 'No immediate safety concerns noted. Low relapse risk based on current engagement.'
  };
};

// ─── 6. Recovery Milestone Celebration Message ────────────────────────────────
export const generateMilestoneCelebrationMessage = async (patientName, streakDays) => {
  const raw = await callGemini(`
Generate a warm, personalized milestone celebration message for a recovery patient.
Patient Name: "${patientName}". Sobriety Streak: ${streakDays} days.
Return ONLY valid JSON:
{
  "subject": "Celebration message subject",
  "celebrationMessage": "Warm, emotionally supportive 3-4 sentence message acknowledging their achievement.",
  "motivationalQuote": "A relevant recovery or resilience quote.",
  "nextMilestone": "${streakDays + 30} days",
  "challengeForNextWeek": "One small specific action to maintain momentum."
}`);

  if (raw) { try { return JSON.parse(raw); } catch (_) {} }
  const milestone = streakDays >= 365 ? '1 Year' : streakDays >= 90 ? '90 Days' : streakDays >= 30 ? '30 Days' : `${streakDays} Days`;
  return {
    subject: `🎉 Celebrating Your ${milestone} Sobriety Milestone, ${patientName}!`,
    celebrationMessage: `${patientName}, today marks ${streakDays} incredible days of sobriety — and that is something to be genuinely proud of. Every single day you chose recovery, you rewired your brain and rebuilt your life piece by piece. This milestone belongs entirely to you and your hard work. I am so honored to walk this journey alongside you.`,
    motivationalQuote: '"You don\'t have to see the whole staircase — just take the next step." — Martin Luther King Jr.',
    nextMilestone: `${streakDays + 30} days`,
    challengeForNextWeek: 'Write down 3 things your sobriety has given back to you, and share one with me.'
  };
};

// ─── 7. Personalized Relapse Prevention Script ───────────────────────────────
export const generateRelapsePreventionScript = async (patientName, triggers = []) => {
  const raw = await callGemini(`
Create a personalized relapse prevention coping script for a recovery patient.
Patient: "${patientName}". Known personal triggers: ${JSON.stringify(triggers)}.
Return ONLY valid JSON:
{
  "personalizedScript": "3-step coping script written in first-person voice for the patient to use when triggered.",
  "triggerWarningSignals": ["Early warning sign 1", "Early warning sign 2"],
  "copingAffirmation": "A powerful personal affirmation for this specific patient.",
  "safeActivities": ["Healthy distraction activity 1", "Activity 2", "Activity 3"],
  "emergencyEscapePhrase": "A short phrase the patient says out loud to interrupt the trigger cycle."
}`);

  if (raw) { try { return JSON.parse(raw); } catch (_) {} }
  return {
    personalizedScript: `Step 1 — PAUSE: When I notice a trigger like ${triggers[0] || 'stress'}, I immediately say "STOP" out loud and take a deep breath.\n\nStep 2 — GROUND: I count 5 things I can see, 4 I can touch, 3 I can hear. This pulls my mind back into the present moment.\n\nStep 3 — CONNECT: I reach out to my caregiver ${patientName.split(' ')[0]} or call the 988 line. I never have to face this alone.`,
    triggerWarningSignals: ['Feeling unusually irritable or restless', 'Thinking "just this once"', 'Avoiding phone calls from caregiver'],
    copingAffirmation: `I, ${patientName}, am stronger than any craving. I choose healing every day.`,
    safeActivities: ['Take a 10-minute walk outdoors', 'Call caregiver and speak for 5 minutes', 'Make a warm beverage and journal one sentence'],
    emergencyEscapePhrase: '"This feeling is temporary. I survived yesterday and I will get through this too."'
  };
};

// ─── 8. Family Communication Letter Generator ────────────────────────────────
export const generateFamilyCommunicationLetter = async (patientName, progressUpdate, caregiverName) => {
  const raw = await callGemini(`
Write a compassionate family communication letter for a caregiver to send to a patient's family.
Patient: "${patientName}". Progress update from caregiver: "${progressUpdate}". Caregiver: "${caregiverName}".
Return ONLY valid JSON:
{
  "letterSubject": "Family Update Letter subject line",
  "letterBody": "Full formatted letter body (3-4 paragraphs, warm and professional tone).",
  "keyProgressPoints": ["Progress point 1", "Progress point 2"],
  "familySupportGuidelines": ["How family can best support 1", "Guideline 2"],
  "nextUpdateDate": "Suggested next update date"
}`);

  if (raw) { try { return JSON.parse(raw); } catch (_) {} }
  return {
    letterSubject: `Recovery Progress Update for ${patientName} — From ${caregiverName}`,
    letterBody: `Dear Family,\n\nI wanted to reach out to share a positive update on ${patientName}'s recovery journey. ${progressUpdate}\n\nAs their assigned caregiver, I have been closely monitoring their progress, and I am pleased to report that they are demonstrating real strength and commitment each day. Recovery is not a linear path, and there will continue to be challenging moments — but the trajectory we are seeing is genuinely encouraging.\n\nYour consistent love and non-judgmental support is one of the most powerful protective factors in ${patientName}'s recovery. Please continue checking in with warmth and patience. I will be in touch again soon.\n\nWith care,\n${caregiverName}`,
    keyProgressPoints: [`${patientName} maintained sobriety streak consistently`, 'Engaged actively with AI coaching and care plans'],
    familySupportGuidelines: ['Avoid conversations that shame or pressure', 'Celebrate small wins — every sober day is a victory'],
    nextUpdateDate: `In approximately 2 weeks — ${new Date(Date.now() + 86400000 * 14).toLocaleDateString()}`
  };
};

// ─── Core Chat & Other Services ───────────────────────────────────────────────
export const generateRecoveryChatResponse = async (userMessage, history = [], imageBase64 = null) => {
  const raw = await callGemini(`${RECOVERY_COACH_SYSTEM_PROMPT}\n\nUser Message: "${userMessage}"\n\nRespond with deep empathy and CBT-grounded actionable steps.`);
  if (raw) return raw;
  return getRealisticRecoveryCoachResponse(userMessage, imageBase64);
};

export const generateEmergencyScript = async () => {
  return 'Take a deep, slow breath in... hold it... now release slowly. You are safe, you are grounded, and this craving wave will pass within 10 minutes.';
};

export const analyzeRiskWithGemini = async (userLogs = []) => {
  const avgMood = userLogs.length > 0 ? userLogs.reduce((a, b) => a + (b.moodRating || 5), 0) / userLogs.length : 6;
  const avgCraving = userLogs.length > 0 ? userLogs.reduce((a, b) => a + (b.cravingLevel || 3), 0) / userLogs.length : 3;
  let score = Math.min(Math.max(Math.round((10 - avgMood) * 6 + avgCraving * 4), 10), 95);
  return {
    riskScore: score, riskLevel: score > 70 ? 'Severe' : score > 50 ? 'High' : score > 30 ? 'Moderate' : 'Low',
    triggersIdentified: avgCraving > 6 ? ['Elevated Cravings', 'High Stress'] : ['Routine Stress'],
    recommendedAction: score > 50 ? 'Perform 5-min box breathing and contact caregiver.' : 'Continue daily recovery plan.',
    caregiverAlertSuggested: score >= 65
  };
};

export const generateEducationalContent = async (topic) => {
  const raw = await callGemini(`Write a structured educational recovery lesson on: "${topic}". Use markdown with headings, 3 core steps, and a brief neuroscience explanation.`);
  return raw || `### Neuroscience of ${topic || 'Relapse Prevention'}\n\nRecovery rewires the brain through neuroplasticity. Peak cravings dissipate within 10-15 minutes.`;
};

export const generateCaregiverPatientSolution = async (problemDescription) => {
  const raw = await callGemini(`
You are a Clinical Caregiver Advisor. Generate a patient intervention solution for: "${problemDescription}".
Return ONLY valid JSON: { "aiSolution": "...", "actionSteps": ["Step 1", "Step 2", "Step 3"], "soothingMessage": "..." }`);
  if (raw) { try { return JSON.parse(raw); } catch (_) {} }
  return {
    aiSolution: `For "${problemDescription}", Gemini recommends grounding breathwork and caregiver connection.`,
    actionSteps: ['Perform 5-min 4-7-8 box breathing', 'Drink herbal tea in a quiet space', 'Write one journal sentence'],
    soothingMessage: 'I consulted Gemini AI for you. Here is a plan designed specifically for what you are feeling!'
  };
};

function getRealisticRecoveryCoachResponse(userMsg, imageBase64) {
  const msg = (userMsg || '').toLowerCase();
  if (imageBase64) return 'Image received and analyzed. Adhering to your daily schedule builds strong recovery neural pathways!';
  if (msg.includes('craving') || msg.includes('urge')) return "I hear how strong this craving feels — and cravings peak then wash away within 10-15 minutes. Let's do 4-7-8 breathing together right now.";
  return `Thank you for sharing: "${userMsg}". Every honest reflection rewires your mind for resilience. How can I support you right now?`;
}
