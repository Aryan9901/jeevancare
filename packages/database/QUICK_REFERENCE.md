# Database Quick Reference

## Connection Examples

### PostgreSQL (Prisma)

```typescript
import { getPrismaClient } from '@aarogya/database';

const prisma = getPrismaClient();

// Find users
const users = await prisma.user.findMany({
  where: { role: 'doctor' },
  include: { 
    profile: true,
    doctorProfile: true 
  }
});

// Create user
const user = await prisma.user.create({
  data: {
    email: 'doctor@example.com',
    passwordHash: hashedPassword,
    role: 'doctor',
    profile: {
      create: {
        firstName: 'John',
        lastName: 'Doe'
      }
    }
  }
});

// Update user
await prisma.user.update({
  where: { id: userId },
  data: { isVerified: true }
});

// Delete user
await prisma.user.delete({
  where: { id: userId }
});
```

### MongoDB (Mongoose)

```typescript
import { connectMongoDB, HealthRecord } from '@aarogya/database';

await connectMongoDB();

// Create record
const record = await HealthRecord.create({
  patientId: 'patient-123',
  recordType: 'lab_report',
  title: 'Blood Test Results',
  date: new Date(),
  documents: [{
    fileId: 'file-123',
    fileName: 'blood_test.pdf',
    fileType: 'application/pdf',
    fileSize: 1024000,
    s3Url: 'https://s3.../blood_test.pdf'
  }]
});

// Find records
const records = await HealthRecord.find({
  patientId: 'patient-123'
}).sort({ date: -1 });

// Update record
await HealthRecord.updateOne(
  { _id: recordId },
  { $push: { accessLog: { accessedBy: userId, action: 'view' } } }
);
```

### Redis

```typescript
import { RedisCache } from '@aarogya/database';

const cache = new RedisCache();

// Set cache with TTL
await cache.set('user:123', { name: 'John' }, 3600);

// Get cache
const user = await cache.get<User>('user:123');

// Delete cache
await cache.delete('user:123');

// Check existence
const exists = await cache.exists('user:123');

// Increment counter
await cache.increment('login:attempts:user123');
```

## Common Queries

### User Management

```typescript
// Get user with all relations
const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' },
  include: {
    profile: true,
    doctorProfile: true,
    facilitatorProfile: {
      include: { nodalCenter: true }
    }
  }
});

// Get all doctors with specialization
const doctors = await prisma.user.findMany({
  where: { 
    role: 'doctor',
    doctorProfile: {
      specialization: 'Cardiologist'
    }
  },
  include: { doctorProfile: true }
});
```

### Appointments

```typescript
// Get upcoming appointments for a doctor
const appointments = await prisma.appointment.findMany({
  where: {
    doctorId: doctorId,
    scheduledTime: { gte: new Date() },
    status: { in: ['scheduled', 'confirmed'] }
  },
  include: {
    patient: { include: { profile: true } },
    nodalCenter: true
  },
  orderBy: { scheduledTime: 'asc' }
});

// Book appointment
const appointment = await prisma.appointment.create({
  data: {
    patientId: patientId,
    doctorId: doctorId,
    facilitatorId: facilitatorId,
    scheduledTime: new Date('2025-10-15T10:00:00Z'),
    durationMinutes: 30,
    status: 'scheduled'
  }
});
```

### Consultations

```typescript
// Create consultation with notes
const consultation = await prisma.consultation.create({
  data: {
    patientId: patientId,
    doctorId: doctorId,
    appointmentId: appointmentId,
    status: 'in_progress',
    startTime: new Date(),
    notes: {
      create: {
        notes: 'Patient presents with...',
        diagnosis: 'Preliminary diagnosis...',
        createdBy: doctorId
      }
    }
  }
});

// Get consultation history
const history = await prisma.consultation.findMany({
  where: { patientId: patientId },
  include: {
    doctor: { include: { profile: true, doctorProfile: true } },
    notes: true,
    prescription: { include: { prescriptionItems: { include: { drug: true } } } }
  },
  orderBy: { startTime: 'desc' }
});
```

### Prescriptions

```typescript
// Create prescription with items
const prescription = await prisma.prescription.create({
  data: {
    consultationId: consultationId,
    patientId: patientId,
    doctorId: doctorId,
    digitalSignature: signature,
    prescriptionItems: {
      create: [
        {
          drugId: 'drug-paracetamol',
          dosage: '500mg',
          frequency: 'Twice daily',
          duration: '5 days',
          instructions: 'Take after meals'
        }
      ]
    }
  },
  include: {
    prescriptionItems: { include: { drug: true } }
  }
});

// Search drugs
const drugs = await prisma.drug.findMany({
  where: {
    OR: [
      { name: { contains: searchTerm, mode: 'insensitive' } },
      { genericName: { contains: searchTerm, mode: 'insensitive' } }
    ]
  },
  take: 10
});
```

### Health Records (MongoDB)

```typescript
// Get patient timeline
const timeline = await HealthRecord.find({
  patientId: patientId
})
  .sort({ date: -1 })
  .limit(50);

// Add document to record
await HealthRecord.updateOne(
  { _id: recordId },
  {
    $push: {
      documents: {
        fileId: 'file-456',
        fileName: 'xray.jpg',
        fileType: 'image/jpeg',
        fileSize: 2048000,
        s3Url: 'https://s3.../xray.jpg',
        uploadedAt: new Date()
      }
    }
  }
);

// Log access
await HealthRecord.updateOne(
  { _id: recordId },
  {
    $push: {
      accessLog: {
        accessedBy: userId,
        accessedAt: new Date(),
        action: 'download'
      }
    }
  }
);
```

### Symptom Checker Sessions

```typescript
import { SymptomCheckerSession } from '@aarogya/database';

// Create session
const session = await SymptomCheckerSession.create({
  sessionId: 'session-123',
  patientId: 'patient-123',
  conversationHistory: [],
  collectedSymptoms: [],
  isEmergency: false,
  isCompleted: false
});

// Add message
await SymptomCheckerSession.updateOne(
  { sessionId: sessionId },
  {
    $push: {
      conversationHistory: {
        role: 'user',
        content: 'I have a headache',
        timestamp: new Date()
      },
      collectedSymptoms: 'headache'
    }
  }
);

// Complete session
await SymptomCheckerSession.updateOne(
  { sessionId: sessionId },
  {
    $set: {
      isCompleted: true,
      recommendedSpecialist: 'General Physician',
      severity: 'moderate',
      summary: 'Patient reports headache...'
    }
  }
);
```

## Transactions

### PostgreSQL Transaction

```typescript
const result = await prisma.$transaction(async (tx) => {
  // Create consultation
  const consultation = await tx.consultation.create({
    data: { /* ... */ }
  });

  // Create prescription
  const prescription = await tx.prescription.create({
    data: {
      consultationId: consultation.id,
      /* ... */
    }
  });

  // Update appointment
  await tx.appointment.update({
    where: { id: appointmentId },
    data: { status: 'completed' }
  });

  return { consultation, prescription };
});
```

### MongoDB Transaction

```typescript
import { mongoose } from '@aarogya/database';

const session = await mongoose.startSession();
session.startTransaction();

try {
  const record = await HealthRecord.create([{
    patientId: patientId,
    /* ... */
  }], { session });

  const detail = await ConsultationDetail.create([{
    consultationId: consultationId,
    /* ... */
  }], { session });

  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  session.endSession();
}
```

## Aggregations

### PostgreSQL Aggregation

```typescript
// Count consultations by doctor
const stats = await prisma.consultation.groupBy({
  by: ['doctorId'],
  _count: { id: true },
  _avg: { durationMinutes: true },
  where: {
    status: 'completed',
    startTime: { gte: new Date('2025-01-01') }
  }
});

// Get appointment statistics
const appointmentStats = await prisma.appointment.aggregate({
  _count: { id: true },
  _avg: { durationMinutes: true },
  where: { status: 'completed' }
});
```

### MongoDB Aggregation

```typescript
// Get record count by type
const stats = await HealthRecord.aggregate([
  { $match: { patientId: patientId } },
  { $group: {
    _id: '$recordType',
    count: { $sum: 1 }
  }}
]);

// Get recent activity
const activity = await HealthRecord.aggregate([
  { $unwind: '$accessLog' },
  { $sort: { 'accessLog.accessedAt': -1 } },
  { $limit: 10 },
  { $project: {
    patientId: 1,
    title: 1,
    accessedBy: '$accessLog.accessedBy',
    accessedAt: '$accessLog.accessedAt',
    action: '$accessLog.action'
  }}
]);
```

## Indexes

### Check Index Usage (PostgreSQL)

```sql
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

### Create Custom Index

```typescript
// In Prisma schema
@@index([patientId, scheduledTime])
@@index([doctorId, status])
```

### MongoDB Index Management

```typescript
// Create index
await HealthRecord.collection.createIndex(
  { patientId: 1, date: -1 },
  { background: true }
);

// List indexes
const indexes = await HealthRecord.collection.indexes();

// Drop index
await HealthRecord.collection.dropIndex('index_name');
```

## Performance Tips

1. **Use select/include wisely**: Only fetch needed fields
2. **Batch operations**: Use `createMany`, `updateMany` for bulk operations
3. **Use indexes**: Ensure frequently queried fields are indexed
4. **Connection pooling**: Configure appropriate pool size
5. **Cache frequently accessed data**: Use Redis for hot data
6. **Pagination**: Always paginate large result sets
7. **Avoid N+1 queries**: Use `include` or `select` with relations

## Default Test Data

After seeding, you can use these credentials:

- **Admin**: admin@aarogya.com / Password123!
- **Doctor**: dr.sharma@aarogya.com / Password123!
- **Facilitator**: facilitator@aarogya.com / Password123!
- **Patient**: patient1@example.com / Password123!
