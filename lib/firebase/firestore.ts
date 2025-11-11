/**
 * Firestore Operations
 * Firestoreデータベース操作のヘルパー関数
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  QueryConstraint,
  DocumentData,
  WhereFilterOp,
} from 'firebase/firestore';
import { getFirebaseDb } from './config';
import { getAdminDb } from './admin';

/**
 * ドキュメントを取得
 */
export async function getDocument(
  collectionName: string,
  documentId: string
): Promise<DocumentData | null> {
  const db = getFirebaseDb();
  const docRef = doc(db, collectionName, documentId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }

  return null;
}

/**
 * ドキュメントを作成または更新
 */
export async function setDocument(
  collectionName: string,
  documentId: string,
  data: DocumentData
): Promise<void> {
  const db = getFirebaseDb();
  const docRef = doc(db, collectionName, documentId);
  await setDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  }, { merge: true });
}

/**
 * ドキュメントを追加（自動ID生成）
 */
export async function addDocument(
  collectionName: string,
  data: DocumentData
): Promise<string> {
  const db = getFirebaseDb();
  const collectionRef = collection(db, collectionName);
  const docRef = await addDoc(collectionRef, {
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  return docRef.id;
}

/**
 * ドキュメントを更新
 */
export async function updateDocument(
  collectionName: string,
  documentId: string,
  data: Partial<DocumentData>
): Promise<void> {
  const db = getFirebaseDb();
  const docRef = doc(db, collectionName, documentId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

/**
 * ドキュメントを削除
 */
export async function deleteDocument(
  collectionName: string,
  documentId: string
): Promise<void> {
  const db = getFirebaseDb();
  const docRef = doc(db, collectionName, documentId);
  await deleteDoc(docRef);
}

/**
 * コレクションをクエリ
 */
export async function queryCollection(
  collectionName: string,
  constraints: QueryConstraint[] = []
): Promise<DocumentData[]> {
  const db = getFirebaseDb();
  const collectionRef = collection(db, collectionName);
  const q = query(collectionRef, ...constraints);
  const querySnapshot = await getDocs(q);

  const documents: DocumentData[] = [];
  querySnapshot.forEach((doc) => {
    documents.push({ id: doc.id, ...doc.data() });
  });

  return documents;
}

/**
 * サーバーサイド: ドキュメントを取得
 */
export async function getDocumentAdmin(
  collectionName: string,
  documentId: string
): Promise<DocumentData | null> {
  const db = getAdminDb();
  const docRef = db.collection(collectionName).doc(documentId);
  const docSnap = await docRef.get();

  if (docSnap.exists) {
    return { id: docSnap.id, ...docSnap.data() };
  }

  return null;
}

/**
 * サーバーサイド: ドキュメントを作成または更新
 */
export async function setDocumentAdmin(
  collectionName: string,
  documentId: string,
  data: DocumentData
): Promise<void> {
  const db = getAdminDb();
  const docRef = db.collection(collectionName).doc(documentId);
  await docRef.set(
    {
      ...data,
      updatedAt: Timestamp.now(),
    },
    { merge: true }
  );
}

/**
 * サーバーサイド: ドキュメントを追加
 */
export async function addDocumentAdmin(
  collectionName: string,
  data: DocumentData
): Promise<string> {
  const db = getAdminDb();
  const collectionRef = db.collection(collectionName);
  const docRef = await collectionRef.add({
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  return docRef.id;
}

/**
 * サーバーサイド: ドキュメントを更新
 */
export async function updateDocumentAdmin(
  collectionName: string,
  documentId: string,
  data: Partial<DocumentData>
): Promise<void> {
  const db = getAdminDb();
  const docRef = db.collection(collectionName).doc(documentId);
  await docRef.update({
    ...data,
    updatedAt: Timestamp.now(),
  });
}

/**
 * サーバーサイド: コレクションをクエリ
 */
export async function queryCollectionAdmin(
  collectionName: string,
  filters: { field: string; operator: WhereFilterOp; value: any }[] = [],
  orderByField?: string,
  orderDirection: 'asc' | 'desc' = 'asc',
  limitCount?: number
): Promise<DocumentData[]> {
  const db = getAdminDb();
  let collectionRef: any = db.collection(collectionName);

  // Apply filters
  filters.forEach(({ field, operator, value }) => {
    collectionRef = collectionRef.where(field, operator, value);
  });

  // Apply ordering
  if (orderByField) {
    collectionRef = collectionRef.orderBy(orderByField, orderDirection);
  }

  // Apply limit
  if (limitCount) {
    collectionRef = collectionRef.limit(limitCount);
  }

  const querySnapshot = await collectionRef.get();

  const documents: DocumentData[] = [];
  querySnapshot.forEach((doc: any) => {
    documents.push({ id: doc.id, ...doc.data() });
  });

  return documents;
}

/**
 * Timestamp をISO文字列に変換
 */
export function timestampToDate(timestamp: Timestamp): string {
  return timestamp.toDate().toISOString();
}

/**
 * ISO文字列を Timestamp に変換
 */
export function dateToTimestamp(dateString: string): Timestamp {
  return Timestamp.fromDate(new Date(dateString));
}
