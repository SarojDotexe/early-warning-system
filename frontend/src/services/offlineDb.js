import Dexie from 'dexie';

export const db = new Dexie('health_surveillance_ne');

db.version(1).stores({
  households: '++id, householdCode, villageId, synced',
  surveys: '++id, householdCode, surveyDate, synced',
  waterTests: '++id, householdCode, testDate, synced',
  syncQueue: '++id, type, payload, createdAt'
});

export async function queueForSync(type, payload) {
  await db.syncQueue.add({ type, payload, createdAt: new Date().toISOString() });
}

export async function getPendingSync() {
  return db.syncQueue.toArray();
}

export async function clearSynced(ids) {
  return db.syncQueue.bulkDelete(ids);
}

