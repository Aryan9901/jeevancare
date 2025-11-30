/**
 * Training dataset for symptom-disease-specialist mapping
 * This dataset contains symptom patterns mapped to specialists and severity levels
 */

export interface TrainingExample {
  symptoms: string[];
  specialist: string;
  severity: 'mild' | 'moderate' | 'severe';
  isEmergency: boolean;
}

export const trainingDataset: TrainingExample[] = [
  // Cardiology - Emergency cases
  {
    symptoms: ['chest pain', 'shortness of breath', 'sweating'],
    specialist: 'Cardiologist',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['chest pressure', 'left arm pain', 'nausea'],
    specialist: 'Cardiologist',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['severe chest pain', 'difficulty breathing', 'dizziness'],
    specialist: 'Cardiologist',
    severity: 'severe',
    isEmergency: true,
  },

  // Cardiology - Non-emergency
  {
    symptoms: ['palpitations', 'irregular heartbeat'],
    specialist: 'Cardiologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['high blood pressure', 'headache'],
    specialist: 'Cardiologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['chest discomfort', 'fatigue'],
    specialist: 'Cardiologist',
    severity: 'mild',
    isEmergency: false,
  },

  // Dermatology
  {
    symptoms: ['skin rash', 'itching', 'redness'],
    specialist: 'Dermatologist',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['acne', 'oily skin', 'pimples'],
    specialist: 'Dermatologist',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['eczema', 'dry skin', 'scaling'],
    specialist: 'Dermatologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['severe burn', 'blistering', 'pain'],
    specialist: 'Dermatologist',
    severity: 'severe',
    isEmergency: true,
  },

  // Neurology - Emergency
  {
    symptoms: ['severe headache', 'vision changes', 'confusion'],
    specialist: 'Neurologist',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['seizure', 'loss of consciousness', 'convulsions'],
    specialist: 'Neurologist',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['sudden numbness', 'facial drooping', 'slurred speech'],
    specialist: 'Neurologist',
    severity: 'severe',
    isEmergency: true,
  },

  // Neurology - Non-emergency
  {
    symptoms: ['migraine', 'headache', 'light sensitivity'],
    specialist: 'Neurologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['tremor', 'shaking hands'],
    specialist: 'Neurologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['numbness', 'tingling', 'pins and needles'],
    specialist: 'Neurologist',
    severity: 'mild',
    isEmergency: false,
  },

  // Orthopedic
  {
    symptoms: ['back pain', 'stiffness'],
    specialist: 'Orthopedic',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['joint pain', 'swelling', 'limited mobility'],
    specialist: 'Orthopedic',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['fracture', 'severe pain', 'deformity'],
    specialist: 'Orthopedic',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['sprain', 'ankle pain', 'swelling'],
    specialist: 'Orthopedic',
    severity: 'mild',
    isEmergency: false,
  },

  // ENT Specialist
  {
    symptoms: ['ear pain', 'hearing loss'],
    specialist: 'ENT Specialist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['sore throat', 'difficulty swallowing'],
    specialist: 'ENT Specialist',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['sinus pain', 'nasal congestion', 'headache'],
    specialist: 'ENT Specialist',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['severe throat swelling', 'difficulty breathing', 'choking'],
    specialist: 'ENT Specialist',
    severity: 'severe',
    isEmergency: true,
  },

  // Ophthalmology
  {
    symptoms: ['blurred vision', 'eye strain'],
    specialist: 'Ophthalmologist',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['eye pain', 'redness', 'discharge'],
    specialist: 'Ophthalmologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['sudden vision loss', 'eye injury'],
    specialist: 'Ophthalmologist',
    severity: 'severe',
    isEmergency: true,
  },

  // Gastroenterology
  {
    symptoms: ['stomach pain', 'nausea', 'vomiting'],
    specialist: 'Gastroenterologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['diarrhea', 'abdominal cramps'],
    specialist: 'Gastroenterologist',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['severe abdominal pain', 'bloody stool', 'fever'],
    specialist: 'Gastroenterologist',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['constipation', 'bloating'],
    specialist: 'Gastroenterologist',
    severity: 'mild',
    isEmergency: false,
  },

  // Pulmonology - Emergency
  {
    symptoms: ['severe difficulty breathing', 'wheezing', 'chest tightness'],
    specialist: 'Pulmonologist',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['choking', 'cannot breathe', 'turning blue'],
    specialist: 'Pulmonologist',
    severity: 'severe',
    isEmergency: true,
  },

  // Pulmonology - Non-emergency
  {
    symptoms: ['persistent cough', 'phlegm'],
    specialist: 'Pulmonologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['asthma', 'wheezing', 'shortness of breath'],
    specialist: 'Pulmonologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['chronic cough', 'chest congestion'],
    specialist: 'Pulmonologist',
    severity: 'mild',
    isEmergency: false,
  },

  // Psychiatry
  {
    symptoms: ['anxiety', 'panic attacks', 'racing heart'],
    specialist: 'Psychiatrist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['depression', 'sadness', 'loss of interest'],
    specialist: 'Psychiatrist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['suicidal thoughts', 'self-harm', 'hopelessness'],
    specialist: 'Psychiatrist',
    severity: 'severe',
    isEmergency: true,
  },
  {
    symptoms: ['stress', 'insomnia', 'irritability'],
    specialist: 'Psychiatrist',
    severity: 'mild',
    isEmergency: false,
  },

  // Endocrinology
  {
    symptoms: ['excessive thirst', 'frequent urination', 'fatigue'],
    specialist: 'Endocrinologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['weight gain', 'cold intolerance', 'dry skin'],
    specialist: 'Endocrinologist',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['thyroid swelling', 'difficulty swallowing'],
    specialist: 'Endocrinologist',
    severity: 'moderate',
    isEmergency: false,
  },

  // Urology
  {
    symptoms: ['painful urination', 'frequent urination'],
    specialist: 'Urologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['blood in urine', 'kidney pain'],
    specialist: 'Urologist',
    severity: 'severe',
    isEmergency: false,
  },
  {
    symptoms: ['urinary retention', 'inability to urinate', 'severe pain'],
    specialist: 'Urologist',
    severity: 'severe',
    isEmergency: true,
  },

  // Nephrology
  {
    symptoms: ['kidney pain', 'swelling', 'decreased urination'],
    specialist: 'Nephrologist',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['blood in urine', 'foamy urine', 'fatigue'],
    specialist: 'Nephrologist',
    severity: 'moderate',
    isEmergency: false,
  },

  // General Physician
  {
    symptoms: ['fever', 'fatigue', 'body aches'],
    specialist: 'General Physician',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['cold', 'runny nose', 'sneezing'],
    specialist: 'General Physician',
    severity: 'mild',
    isEmergency: false,
  },
  {
    symptoms: ['flu', 'fever', 'cough', 'body aches'],
    specialist: 'General Physician',
    severity: 'moderate',
    isEmergency: false,
  },
  {
    symptoms: ['general weakness', 'loss of appetite'],
    specialist: 'General Physician',
    severity: 'mild',
    isEmergency: false,
  },
];

/**
 * Get unique symptoms from the dataset for vocabulary building
 */
export function getUniqueSymptoms(): string[] {
  const symptomsSet = new Set<string>();
  trainingDataset.forEach((example) => {
    example.symptoms.forEach((symptom) => {
      symptomsSet.add(symptom.toLowerCase());
    });
  });
  return Array.from(symptomsSet).sort();
}

/**
 * Get unique specialists from the dataset
 */
export function getUniqueSpecialists(): string[] {
  const specialistsSet = new Set<string>();
  trainingDataset.forEach((example) => {
    specialistsSet.add(example.specialist);
  });
  return Array.from(specialistsSet).sort();
}
