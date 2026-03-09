import { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../hooks/useAuth';

function sanitizeNotes(rawNotes) {
    const notes = String(rawNotes || '').trim();
    if (!notes) return '';
    const lines = notes.split('\n').map((line) => line.trim()).filter(Boolean);
    const dedupedLines = lines.filter((line, idx) => line.toLowerCase() !== lines[idx - 1]?.toLowerCase());
    return dedupedLines.join('\n');
}

export function useProgress() {
    const { currentUser } = useAuth();
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);

    const progressRef = useMemo(
        () => (currentUser ? doc(db, 'progress', currentUser.uid) : null),
        [currentUser]
    );

    useEffect(() => {
        let active = true;

        async function load() {
            if (!currentUser || !progressRef) {
                if (active) {
                    setEntries([]);
                    setLoading(false);
                }
                return;
            }

            setLoading(true);
            try {
                const snap = await getDoc(progressRef);
                if (!active) return;
                if (snap.exists() && Array.isArray(snap.data().entries)) {
                    setEntries(snap.data().entries);
                } else {
                    setEntries([]);
                    await setDoc(progressRef, { entries: [], updatedAt: serverTimestamp() }, { merge: true });
                }
            } catch (error) {
                console.error('Failed to load progress:', error);
                if (active) setEntries([]);
            } finally {
                if (active) setLoading(false);
            }
        }

        load();
        return () => {
            active = false;
        };
    }, [currentUser, progressRef]);

    async function addEntry(weight, notes) {
        if (!currentUser || !progressRef) return;
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const newEntry = {
            id: now.getTime().toString(),
            weight: parseFloat(weight),
            notes: sanitizeNotes(notes),
            dateLabel: date,
            date,
        };
        const updated = [newEntry, ...entries];
        setEntries(updated);
        await setDoc(progressRef, { entries: updated, updatedAt: serverTimestamp() }, { merge: true });
    }

    return { entries, loading, addEntry };
}
