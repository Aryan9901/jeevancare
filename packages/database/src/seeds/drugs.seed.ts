import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const seedDrugs = async () => {
  console.log('Seeding drugs...');

  const drugs = [
    {
      name: 'Paracetamol 500mg',
      genericName: 'Paracetamol',
      category: 'Analgesic',
      manufacturer: 'Generic Pharma',
      description: 'Pain reliever and fever reducer',
      sideEffects: 'Nausea, stomach pain, loss of appetite',
      contraindications: 'Severe liver disease',
    },
    {
      name: 'Amoxicillin 500mg',
      genericName: 'Amoxicillin',
      category: 'Antibiotic',
      manufacturer: 'Generic Pharma',
      description: 'Penicillin antibiotic for bacterial infections',
      sideEffects: 'Diarrhea, nausea, vomiting, rash',
      contraindications: 'Penicillin allergy',
    },
    {
      name: 'Metformin 500mg',
      genericName: 'Metformin',
      category: 'Antidiabetic',
      manufacturer: 'Generic Pharma',
      description: 'Oral diabetes medicine for type 2 diabetes',
      sideEffects: 'Nausea, diarrhea, stomach upset',
      contraindications: 'Kidney disease, metabolic acidosis',
    },
    {
      name: 'Amlodipine 5mg',
      genericName: 'Amlodipine',
      category: 'Antihypertensive',
      manufacturer: 'Generic Pharma',
      description: 'Calcium channel blocker for high blood pressure',
      sideEffects: 'Swelling, dizziness, flushing',
      contraindications: 'Severe hypotension',
    },
    {
      name: 'Omeprazole 20mg',
      genericName: 'Omeprazole',
      category: 'Proton Pump Inhibitor',
      manufacturer: 'Generic Pharma',
      description: 'Reduces stomach acid production',
      sideEffects: 'Headache, nausea, diarrhea',
      contraindications: 'Hypersensitivity to omeprazole',
    },
    {
      name: 'Cetirizine 10mg',
      genericName: 'Cetirizine',
      category: 'Antihistamine',
      manufacturer: 'Generic Pharma',
      description: 'Allergy relief medication',
      sideEffects: 'Drowsiness, dry mouth, fatigue',
      contraindications: 'Severe kidney disease',
    },
    {
      name: 'Azithromycin 500mg',
      genericName: 'Azithromycin',
      category: 'Antibiotic',
      manufacturer: 'Generic Pharma',
      description: 'Macrolide antibiotic for bacterial infections',
      sideEffects: 'Diarrhea, nausea, abdominal pain',
      contraindications: 'Liver disease, myasthenia gravis',
    },
    {
      name: 'Ibuprofen 400mg',
      genericName: 'Ibuprofen',
      category: 'NSAID',
      manufacturer: 'Generic Pharma',
      description: 'Nonsteroidal anti-inflammatory drug',
      sideEffects: 'Stomach upset, heartburn, dizziness',
      contraindications: 'Peptic ulcer, severe heart failure',
    },
    {
      name: 'Atorvastatin 10mg',
      genericName: 'Atorvastatin',
      category: 'Statin',
      manufacturer: 'Generic Pharma',
      description: 'Cholesterol-lowering medication',
      sideEffects: 'Muscle pain, digestive problems',
      contraindications: 'Active liver disease, pregnancy',
    },
    {
      name: 'Salbutamol Inhaler',
      genericName: 'Salbutamol',
      category: 'Bronchodilator',
      manufacturer: 'Generic Pharma',
      description: 'Relieves asthma and COPD symptoms',
      sideEffects: 'Tremor, headache, rapid heartbeat',
      contraindications: 'Hypersensitivity to salbutamol',
    },
  ];

  for (const drug of drugs) {
    await prisma.drug.upsert({
      where: { id: `drug-${drug.genericName.toLowerCase()}` },
      update: {},
      create: {
        id: `drug-${drug.genericName.toLowerCase()}`,
        ...drug,
      },
    });
  }

  console.log('✅ Drugs seeded successfully');
};
