import React, { useEffect, useState } from 'react';
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile as updateAuthProfile,
} from 'firebase/auth';
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
} from 'firebase/firestore';
import { auth, db, firebaseReady } from '../firebase/config';
import { AuthContext } from './authContextValue';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || 'admin@ironmind.ai').toLowerCase();

function getRoleByEmail(email) {
    return email?.trim().toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user';
}

function normalizeTimestamp(ts) {
    if (!ts) return null;
    if (typeof ts === 'string') return ts;
    if (typeof ts?.toDate === 'function') return ts.toDate().toISOString();
    return null;
}

async function upsertUserDoc(firebaseUser) {
    if (!db) {
        throw new Error('Firebase is not configured.');
    }
    const ref = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(ref);
    const existing = snap.exists() ? snap.data() : null;
    const role = existing?.role || getRoleByEmail(firebaseUser.email);
    const payload = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || existing?.displayName || (firebaseUser.email || 'user').split('@')[0],
        role,
        updatedAt: serverTimestamp(),
        ...(existing ? {} : { createdAt: serverTimestamp() }),
    };
    await setDoc(ref, payload, { merge: true });
    return { ...payload, createdAt: existing?.createdAt || new Date(), updatedAt: new Date() };
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        if (!firebaseReady || !auth) {
            setCurrentUser(null);
            setAuthLoading(false);
            return undefined;
        }
        const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
            if (!firebaseUser) {
                setCurrentUser(null);
                setAuthLoading(false);
                return;
            }
            try {
                const userDoc = await upsertUserDoc(firebaseUser);
                setCurrentUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email || '',
                    displayName: firebaseUser.displayName || userDoc.displayName || 'User',
                    role: userDoc.role || 'user',
                });
            } catch (error) {
                console.error('Failed loading auth user:', error);
                setCurrentUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email || '',
                    displayName: firebaseUser.displayName || 'User',
                    role: getRoleByEmail(firebaseUser.email || ''),
                });
            } finally {
                setAuthLoading(false);
            }
        });
        return unsub;
    }, []);

    async function signup(email, password, name) {
        if (!firebaseReady || !auth) throw new Error('Firebase is not configured.');
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name) {
            await updateAuthProfile(cred.user, { displayName: name });
        }
        await upsertUserDoc({ ...cred.user, displayName: name || cred.user.displayName });
    }

    async function login(email, password) {
        if (!firebaseReady || !auth) throw new Error('Firebase is not configured.');
        const cred = await signInWithEmailAndPassword(auth, email, password);
        await upsertUserDoc(cred.user);
    }

    async function logout() {
        if (!firebaseReady || !auth) throw new Error('Firebase is not configured.');
        await signOut(auth);
    }

    async function listUsers() {
        if (!firebaseReady || !db) throw new Error('Firebase is not configured.');
        const q = query(collection(db, 'users'), orderBy('email'));
        const snap = await getDocs(q);
        return snap.docs
            .map((d) => {
                const data = d.data();
                return {
                    id: d.id,
                    ...data,
                    createdAt: normalizeTimestamp(data.createdAt) || new Date().toISOString(),
                    updatedAt: normalizeTimestamp(data.updatedAt) || normalizeTimestamp(data.createdAt) || new Date().toISOString(),
                };
            })
            .filter((u) => !u.deletedAt);
    }

    async function updateUserRole(uid, role) {
        if (!firebaseReady || !db) throw new Error('Firebase is not configured.');
        const nextRole = role === 'admin' ? 'admin' : 'user';
        await setDoc(doc(db, 'users', uid), { role: nextRole, updatedAt: serverTimestamp() }, { merge: true });
        if (currentUser?.uid === uid) {
            setCurrentUser((prev) => (prev ? { ...prev, role: nextRole } : prev));
        }
    }

    async function deleteUser(uid) {
        if (!firebaseReady || !db || !auth) throw new Error('Firebase is not configured.');
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) return;
        const target = userSnap.data();
        if ((target?.email || '').toLowerCase() === ADMIN_EMAIL) {
            throw new Error('Cannot delete default admin user.');
        }

        await deleteDoc(userRef);
        await deleteDoc(doc(db, 'profiles', uid));
        await deleteDoc(doc(db, 'progress', uid));

        if (currentUser?.uid === uid) {
            await signOut(auth);
        }
    }

    const value = {
        currentUser,
        authLoading,
        login,
        signup,
        logout,
        listUsers,
        updateUserRole,
        deleteUser,
        isAdmin: currentUser?.role === 'admin',
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
