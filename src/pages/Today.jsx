import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import ProgressRing from '../components/ProgressRing';
import ActivityItem from '../components/ActivityItem';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { useToast } from '../context/ToastContext';
import { ChevronLeft, ChevronRight, Settings } from 'lucide-react';

export default function Today() {
    const { user, signOut, deleteAccount } = useAuth();
    const { showToast } = useToast();
    const [activities, setActivities] = useState([]);
    const [completedIds, setCompletedIds] = useState(new Set());
    const [dailyPoints, setDailyPoints] = useState(0);
    const [firstName, setFirstName] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Date State
    const [viewDate, setViewDate] = useState(new Date());

    // Extract first name from metadata
    useEffect(() => {
        if (user?.user_metadata?.full_name) {
            setFirstName(user.user_metadata.full_name.split(' ')[0]);
        } else {
            setFirstName('friend');
        }
    }, [user]);

    // View Date Helpers
    const isToday = (date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    const formatDate = (date) => {
        if (isToday(date)) return 'Today';

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (date.getDate() === yesterday.getDate() &&
            date.getMonth() === yesterday.getMonth() &&
            date.getFullYear() === yesterday.getFullYear()) {
            return 'Yesterday';
        }

        return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
    };

    const changeDate = (days) => {
        const newDate = new Date(viewDate);
        newDate.setDate(newDate.getDate() + days);
        // Optional: Prevent going to future? User constraint says "last 5 days". For now allow past nav.
        if (days > 0 && isToday(viewDate)) return; // Can't go to future
        setViewDate(newDate);
    };

    // Fetch Logic
    useEffect(() => {
        if (!user) return;
        const fetchDay = async () => {
            const dateStr = viewDate.toISOString().split('T')[0];

            const { data: acts } = await supabase.from('activities').select('*').order('created_at');
            const { data: logs } = await supabase.from('activity_logs').select('*').eq('log_date', dateStr);

            if (acts) setActivities(acts);
            if (logs) {
                setCompletedIds(new Set(logs.map(l => l.activity_id)));
                setDailyPoints(logs.reduce((sum, l) => sum + l.points_earned, 0));
            }
        };
        fetchDay();
    }, [user, viewDate]);

    const handleToggle = async (activity, isChecking) => {
        const dateStr = viewDate.toISOString().split('T')[0];

        // Optimistic UI
        setCompletedIds(prev => {
            const next = new Set(prev);
            if (isChecking) next.add(activity.id);
            else next.delete(activity.id);
            return next;
        });
        setDailyPoints(prev => isChecking ? prev + activity.points : prev - activity.points);

        if (isChecking) {
            await supabase.from('activity_logs').insert({
                user_id: user.id,
                activity_id: activity.id,
                log_date: dateStr,
                points_earned: activity.points
            });
        } else {
            await supabase.from('activity_logs').delete()
                .eq('user_id', user.id).eq('activity_id', activity.id).eq('log_date', dateStr);
        }
    };

    const handleDeleteAccount = async () => {
        setDeleteLoading(true);
        try {
            await deleteAccount();
            showToast('Account deleted', 'success');
        } catch (error) {
            console.error(error);
            showToast('Failed to delete account', 'error');
            setDeleteLoading(false);
            setIsDeleteModalOpen(false);
        }
    };

    return (
        <div className="page-container">
            <header className="mb-4 flex-between">
                <div>
                    <h1 style={{ fontSize: '1.25rem', fontWeight: 500 }}>
                        {isToday(viewDate) ? `Good to see you, ${firstName}.` : `Viewing History`}
                    </h1>
                </div>
                <button
                    onClick={() => signOut()}
                    style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.8 }}
                >
                    Log Out
                </button>
            </header>

            {/* Date Navigation */}
            <div className="date-nav flex-between" style={{ marginBottom: '20px', background: 'var(--surface-color)', padding: '10px 16px', borderRadius: '12px' }}>
                <button onClick={() => changeDate(-1)} style={{ padding: '4px' }}>
                    <ChevronLeft size={20} color="var(--text-secondary)" />
                </button>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{formatDate(viewDate)}</span>
                <button onClick={() => changeDate(1)} style={{ padding: '4px', opacity: isToday(viewDate) ? 0.3 : 1 }} disabled={isToday(viewDate)}>
                    <ChevronRight size={20} color="var(--text-secondary)" />
                </button>
            </div>

            <div className="ring-container">
                <ProgressRing
                    completedCount={completedIds.size}
                    totalCount={activities.length}
                    totalPoints={dailyPoints}
                />
            </div>

            <div className="today-list">
                {activities.map(act => (
                    <ActivityItem
                        key={act.id}
                        activity={act}
                        isCompleted={completedIds.has(act.id)}
                        onToggle={handleToggle}
                    />
                ))}
                {activities.length === 0 && (
                    <p className="text-center text-muted" style={{ marginTop: '40px' }}>
                        No habits yet. Go to the <b>Habits</b> tab.
                    </p>
                )}
            </div>

            <div style={{ marginTop: '60px', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                <button
                    onClick={() => setIsDeleteModalOpen(true)}
                    style={{ color: 'var(--danger-color)', fontSize: '0.85rem', opacity: 0.7 }}
                >
                    Delete Account
                </button>
            </div>

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteAccount}
                loading={deleteLoading}
            />
        </div>
    );
}
