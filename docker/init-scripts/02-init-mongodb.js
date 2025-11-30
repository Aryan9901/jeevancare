// MongoDB Initialization Script for Aarogya Connect
// This script runs automatically when the MongoDB container starts for the first time

db = db.getSiblingDB('aarogya_connect');

// Create collections with validation
db.createCollection('health_records', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['patientId', 'recordType', 'date', 'title'],
      properties: {
        patientId: {
          bsonType: 'string',
          description: 'Patient ID is required'
        },
        recordType: {
          enum: ['consultation', 'lab_report', 'prescription', 'imaging', 'other'],
          description: 'Record type must be one of the enum values'
        },
        date: {
          bsonType: 'date',
          description: 'Date is required'
        },
        title: {
          bsonType: 'string',
          description: 'Title is required'
        }
      }
    }
  }
});

db.createCollection('consultation_details', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['consultationId', 'patientId', 'doctorId'],
      properties: {
        consultationId: {
          bsonType: 'string',
          description: 'Consultation ID is required'
        },
        patientId: {
          bsonType: 'string',
          description: 'Patient ID is required'
        },
        doctorId: {
          bsonType: 'string',
          description: 'Doctor ID is required'
        }
      }
    }
  }
});

db.createCollection('symptom_checker_sessions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['sessionId', 'patientId'],
      properties: {
        sessionId: {
          bsonType: 'string',
          description: 'Session ID is required'
        },
        patientId: {
          bsonType: 'string',
          description: 'Patient ID is required'
        }
      }
    }
  }
});

// Create indexes
db.health_records.createIndex({ patientId: 1, date: -1 });
db.health_records.createIndex({ 'metadata.consultationId': 1 });
db.health_records.createIndex({ 'metadata.tags': 1 });

db.consultation_details.createIndex({ consultationId: 1 }, { unique: true });
db.consultation_details.createIndex({ patientId: 1 });
db.consultation_details.createIndex({ doctorId: 1 });

db.symptom_checker_sessions.createIndex({ sessionId: 1 }, { unique: true });
db.symptom_checker_sessions.createIndex({ patientId: 1 });
db.symptom_checker_sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 2592000 }); // 30 days TTL

print('MongoDB database initialized successfully for Aarogya Connect');
