import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from '@firebase/auth';
import {
  addDoc, collection, deleteDoc, deleteField, doc, getDocs, onSnapshot, orderBy, query, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from './firebase';
import { BUILTIN } from './categories';
import { localDateString, localTimeString } from './datetime';
import { Category, Item, ItemType } from './types';

/* ---------- auth ---------- */

interface AuthState { user: User | null; ready: boolean }
const AuthCtx = createContext<AuthState>({ user: null, ready: false });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, ready: false });
  useEffect(() => onAuthStateChanged(auth, (user) => setState({ user, ready: true })), []);
  return <AuthCtx.Provider value={state}>{children}</AuthCtx.Provider>;
}
export const useAuth = () => useContext(AuthCtx);

/* ---------- archive (items + categories) ---------- */

interface ArchiveState { items: Item[]; categories: Category[]; loading: boolean }
const ArchiveCtx = createContext<ArchiveState>({ items: [], categories: [], loading: true });

const itemsCol = (uid: string) => collection(db, 'users', uid, 'items');
const catsCol = (uid: string) => collection(db, 'users', uid, 'categories');

export function ArchiveProvider({ uid, children }: { uid: string; children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubItems = onSnapshot(query(itemsCol(uid), orderBy('createdAt', 'desc')), (snap) => {
      setItems(snap.docs.map((d) => ({ tags: [], text: '', ...d.data(), id: d.id }) as unknown as Item));
      setLoading(false);
    });
    const unsubCats = onSnapshot(query(catsCol(uid), orderBy('order')), async (snap) => {
      if (snap.empty) {
        // First sign-in: seed the built-in categories.
        const batch = writeBatch(db);
        BUILTIN.forEach(({ id, ...c }) => batch.set(doc(catsCol(uid), id), c));
        await batch.commit();
        return;
      }
      setCategories(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Category));
    });
    return () => { unsubItems(); unsubCats(); };
  }, [uid]);

  return <ArchiveCtx.Provider value={{ items, categories, loading }}>{children}</ArchiveCtx.Provider>;
}
export const useArchive = () => useContext(ArchiveCtx);

/* ---------- actions ---------- */

function uid(): string {
  const u = auth.currentUser;
  if (!u) throw new Error('Not signed in');
  return u.uid;
}

/** The phone's own date and time, so the AI can resolve "tomorrow" or "Friday" in the user's time zone. */
const nowStamp = () => ({ createdAt: Date.now(), localDate: localDateString(), localTime: localTimeString() });

/** Items start as "processing"; the Cloud Function fills in category/title/summary/date/time. */
export async function addNote(text: string, title?: string) {
  await addDoc(itemsCol(uid()), {
    type: 'note', title: title?.trim() ?? '', text: text.trim(), tags: [],
    category: 'inbox', status: 'processing', ...nowStamp(),
  });
}

export async function addFile(
  type: Exclude<ItemType, 'note'>, localUri: string, fileName: string, mimeType: string,
) {
  const id = uid();
  const safe = fileName.replace(/[^\w.\-]+/g, '_');
  const path = `users/${id}/files/${Date.now()}-${safe}`;
  const blob = await (await fetch(localUri)).blob();
  await uploadBytes(ref(storage, path), blob, { contentType: mimeType });
  const fileUrl = await getDownloadURL(ref(storage, path));
  await addDoc(itemsCol(id), {
    type, title: fileName, text: '', tags: [], category: 'inbox', status: 'processing',
    storagePath: path, fileUrl, fileName, mimeType, ...nowStamp(),
  });
}

/** Manual move. Marked `corrected` so the AI can learn from it next time. */
export async function moveItem(item: Item, category: string) {
  await updateDoc(doc(itemsCol(uid()), item.id), {
    category, status: 'done', corrected: true,
    correctedFrom: item.suggestedCategory ?? item.category,
  });
}

/** Set or clear the appointment date and time by hand (e.g. when the AI misread it). */
export async function setDue(item: Item, date: string | null, time: string | null) {
  await updateDoc(doc(itemsCol(uid()), item.id), {
    dueDate: date ?? deleteField(), dueTime: date && time ? time : deleteField(),
  });
}

export async function removeItem(item: Item) {
  if (item.storagePath) await deleteObject(ref(storage, item.storagePath)).catch(() => {});
  await deleteDoc(doc(itemsCol(uid()), item.id));
}

export async function addCategory(name: string, icon: string, color: string) {
  const existing = await getDocs(catsCol(uid()));
  const id = `c_${Date.now()}`;
  await setDoc(doc(catsCol(uid()), id), { name: name.trim(), icon, color, order: existing.size + 1 });
}

export async function removeCategory(id: string, itemsInIt: Item[]) {
  const batch = writeBatch(db);
  itemsInIt.forEach((i) => batch.update(doc(itemsCol(uid()), i.id), { category: 'inbox', status: 'needs_review' }));
  batch.delete(doc(catsCol(uid()), id));
  await batch.commit();
}
