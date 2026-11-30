import { initializeApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { parseFirebaseConfig } from './config';

let db: Firestore | undefined;

export function getDb(): Firestore {
  db ??= getFirestore(initializeApp(parseFirebaseConfig(import.meta.env)));
  return db;
}
