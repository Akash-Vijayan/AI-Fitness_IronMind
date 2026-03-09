import { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../hooks/useAuth';

export function useProfile() {
    const { currentUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const profileRef = useMemo(
        () => (currentUser ? doc(db, 'profiles', currentUser.uid) : null),
        [currentUser]
    );

    useEffect(() => {
        let active = true;

        async function load() {
            if (!currentUser || !profileRef) {
                if (active) {
                    setProfile(null);
                    setLoading(false);
                }
                return;
            }

            setLoading(true);
            try {
                const snap = await getDoc(profileRef);
                if (!active) return;
                if (snap.exists()) {
                    setProfile(snap.data());
                } else {
                    setProfile(null);
                }
            } catch (error) {
                console.error('Failed to load profile:', error);
                if (active) setProfile(null);
            } finally {
                if (active) setLoading(false);
            }
        }

        load();
        return () => {
            active = false;
        };
    }, [currentUser, profileRef]);

    async function saveProfile(data) {
        if (!currentUser || !profileRef) return;
        const payload = { ...data, updatedAt: serverTimestamp() };
        await setDoc(profileRef, payload, { merge: true });
        setProfile((prev) => ({ ...(prev || {}), ...data }));
    }

    return { profile, loading, saveProfile };
}
