import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { ShieldCheck, Users, UserCog, Trash2, Crown, Eye, Activity, Target, Weight, Download } from 'lucide-react';
import { motion as Motion } from 'framer-motion';

function exportPdfTable(title, rows) {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const bodyRows = rows
        .map((row) => `<tr>${headers.map((h) => `<td>${String(row[h] ?? '')}</td>`).join('')}</tr>`)
        .join('');
    const html = `
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; }
            h1 { margin: 0 0 16px; font-size: 20px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background: #f3f4f6; font-weight: 700; }
            .meta { margin-bottom: 12px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <div class="meta">Generated: ${new Date().toLocaleString()}</div>
          <table>
            <thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </body>
      </html>`;

    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    if (!printWindow) return;
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
}

export default function Admin() {
    const { listUsers, deleteUser, currentUser } = useAuth();
    const [userRows, setUserRows] = useState([]);
    const [adminCount, setAdminCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [busyUid, setBusyUid] = useState(null);
    const [error, setError] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedUserStats, setSelectedUserStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(false);

    const refreshUsers = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const allUsers = await listUsers();
            setAdminCount(allUsers.filter((u) => (u.role || 'user') === 'admin').length);
            const normalUsers = allUsers.filter((u) => (u.role || 'user') === 'user');

            const rows = await Promise.all(
                normalUsers.map(async (user) => {
                    const [profileSnap, progressSnap] = await Promise.all([
                        getDoc(doc(db, 'profiles', user.uid)),
                        getDoc(doc(db, 'progress', user.uid)),
                    ]);

                    const profile = profileSnap.exists() ? profileSnap.data() : null;
                    const entries = progressSnap.exists() && Array.isArray(progressSnap.data().entries)
                        ? progressSnap.data().entries
                        : [];
                    const lastEntry = entries[0] || null;

                    return {
                        ...user,
                        profile,
                        entries,
                        entriesCount: entries.length,
                        lastWeight: lastEntry?.weight || null,
                        lastDate: lastEntry?.dateLabel || null,
                    };
                })
            );

            setUserRows(rows);
            if (selectedUser?.uid) {
                const updatedSelected = rows.find((u) => u.uid === selectedUser.uid) || null;
                setSelectedUser(updatedSelected);
                setSelectedUserStats(updatedSelected ? {
                    profile: updatedSelected.profile,
                    entriesCount: updatedSelected.entriesCount,
                    lastWeight: updatedSelected.lastWeight,
                    lastDate: updatedSelected.lastDate,
                } : null);
            }
        } catch (err) {
            setError(err.message || 'Failed to load users.');
        } finally {
            setLoading(false);
        }
    }, [listUsers, selectedUser?.uid]);

    useEffect(() => {
        refreshUsers();
    }, [refreshUsers]);

    const loadUserStats = useCallback(async (user) => {
        if (!user) return;
        setSelectedUser(user);
        setStatsLoading(true);
        setError('');
        try {
            const profileSnap = await getDoc(doc(db, 'profiles', user.uid));
            const progressSnap = await getDoc(doc(db, 'progress', user.uid));

            const profile = profileSnap.exists() ? profileSnap.data() : null;
            const entries = progressSnap.exists() && Array.isArray(progressSnap.data().entries)
                ? progressSnap.data().entries
                : [];
            const lastEntry = entries[0] || null;

            setSelectedUserStats({
                profile,
                entriesCount: entries.length,
                lastWeight: lastEntry?.weight || null,
                lastDate: lastEntry?.dateLabel || null,
            });
        } catch (err) {
            setError(err.message || 'Failed to load user activity.');
            setSelectedUserStats(null);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    const handleDelete = async (uid) => {
        const target = userRows.find((u) => u.uid === uid);
        if (!target) return;
        const confirmed = window.confirm(`Delete user "${target.email}"? This removes profile and progress data.`);
        if (!confirmed) return;

        setBusyUid(uid);
        setError('');
        try {
            await deleteUser(uid);
            await refreshUsers();
            if (selectedUser?.uid === uid) {
                setSelectedUser(null);
                setSelectedUserStats(null);
            }
        } catch (err) {
            setError(err.message || 'Failed to delete user.');
        } finally {
            setBusyUid(null);
        }
    };

    const handleExportUsersPdf = () => {
        const rows = userRows.map((user) => ({
            Email: user.email || '',
            Name: user.displayName || '',
            Goal: user.profile?.goal || '',
            Activity: user.profile?.activityLevel || '',
            Weight: user.profile?.weight ? `${user.profile.weight} kg` : '',
            Entries: user.entriesCount || 0,
            LastWeight: user.lastWeight ? `${user.lastWeight} kg` : '',
            LastDate: user.lastDate || '',
        }));
        exportPdfTable('Iron-Mind User Dashboard Report', rows);
    };

    return (
        <Motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 pb-10"
        >
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-gradient">Admin Console</h1>
                    <p className="text-text-muted mt-1">Manage users, inspect their progress, and export user data.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={handleExportUsersPdf} className="btn-secondary px-5 py-2.5 flex items-center gap-2">
                        <Download size={16} />
                        Export PDF
                    </button>
                    <button onClick={refreshUsers} className="btn-secondary px-5 py-2.5">Refresh Users</button>
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-500 text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="card">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Total Users</p>
                    <p className="text-3xl font-bold mt-2 flex items-center gap-2"><Users size={24} className="text-primary" />{userRows.length}</p>
                </div>
                <div className="card">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Admins</p>
                    <p className="text-3xl font-bold mt-2 flex items-center gap-2"><Crown size={24} className="text-amber-500" />{adminCount}</p>
                </div>
                <div className="card">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Current User</p>
                    <p className="text-lg font-bold mt-3 flex items-center gap-2"><ShieldCheck size={20} className="text-emerald-500" />{currentUser?.email}</p>
                </div>
            </div>

            <div className="card overflow-x-auto">
                <h2 className="text-xl mb-5 flex items-center gap-2"><UserCog size={20} className="text-primary" />User Management</h2>
                {loading ? (
                    <p className="text-text-muted">Loading users...</p>
                ) : (
                    <table className="w-full min-w-[700px] text-sm">
                        <thead>
                            <tr className="text-left text-text-muted uppercase text-[10px] tracking-widest border-b border-border">
                                <th className="py-3">Email</th>
                                <th className="py-3">Name</th>
                                <th className="py-3">Goal</th>
                                <th className="py-3">Entries</th>
                                <th className="py-3">Last Weight</th>
                                <th className="py-3">Updated</th>
                                <th className="py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {userRows.map((user) => {
                                const isCurrent = user.uid === currentUser?.uid;
                                const disabled = busyUid === user.uid;
                                return (
                                    <tr key={user.uid} className="border-b border-border/60 hover:bg-section/40 transition-colors">
                                        <td className="py-4 font-semibold text-text-main">{user.email}</td>
                                        <td className="py-4 text-text-muted">{user.displayName}</td>
                                        <td className="py-4 text-text-muted">{user.profile?.goal || '-'}</td>
                                        <td className="py-4 text-text-muted">{user.entriesCount || 0}</td>
                                        <td className="py-4 text-text-muted">{user.lastWeight ? `${user.lastWeight} kg` : '-'}</td>
                                        <td className="py-4 text-text-muted">{new Date(user.updatedAt || user.createdAt).toLocaleString()}</td>
                                        <td className="py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    disabled={disabled}
                                                    onClick={() => loadUserStats(user)}
                                                    className="px-3 py-2 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 disabled:opacity-40"
                                                    title="View user progress"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                                <button
                                                    disabled={disabled || isCurrent}
                                                    onClick={() => handleDelete(user.uid)}
                                                    className="px-3 py-2 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 disabled:opacity-40"
                                                    title={isCurrent ? 'You cannot delete your own active session' : 'Delete user'}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="card">
                <h2 className="text-xl mb-5 flex items-center gap-2"><Activity size={20} className="text-primary" />User Activity</h2>
                {!selectedUser ? (
                    <p className="text-text-muted">Select a user from the table to view progress/activity.</p>
                ) : statsLoading ? (
                    <p className="text-text-muted">Loading user activity...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-section border border-border rounded-xl p-4">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">User</p>
                            <p className="text-lg font-semibold text-text-main mt-2">{selectedUser.email}</p>
                            <p className="text-sm text-text-muted mt-1">{selectedUser.displayName || 'No name'}</p>
                        </div>
                        <div className="bg-section border border-border rounded-xl p-4">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Progress Entries</p>
                            <p className="text-3xl font-bold mt-2 text-text-main">{selectedUserStats?.entriesCount || 0}</p>
                        </div>
                        <div className="bg-section border border-border rounded-xl p-4">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-2"><Weight size={14} />Last Weight</p>
                            <p className="text-xl font-semibold text-text-main mt-2">
                                {selectedUserStats?.lastWeight ? `${selectedUserStats.lastWeight} kg` : 'No data'}
                            </p>
                            <p className="text-sm text-text-muted mt-1">{selectedUserStats?.lastDate || '-'}</p>
                        </div>
                        <div className="bg-section border border-border rounded-xl p-4">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-2"><Target size={14} />Goal</p>
                            <p className="text-xl font-semibold text-text-main mt-2">{selectedUserStats?.profile?.goal || 'Not set'}</p>
                            <p className="text-sm text-text-muted mt-1">{selectedUserStats?.profile?.activityLevel || 'No activity level'}</p>
                        </div>
                    </div>
                )}
            </div>
        </Motion.div>
    );
}
