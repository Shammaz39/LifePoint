import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import ActivityItem from './ActivityItem';
import ActivityForm from './ActivityForm';
import ProgressRing from './ProgressRing';
import { Plus } from 'lucide-react';

export default function ActivityList() {
    const { user } = useAuth();
    const [activities, setActivities] = useState([]);
    const [completedIds, setCompletedIds] = useState(new Set());
    const [dailyPoints, setDailyPoints] = useState(0);
    const [showForm, setShowForm] = useState(false);
    const [editingActivity, setEditingActivity] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch data
    const loadData = async () => {
        try {
            const today = new Date().toISOString().split('T')[0];

            // Parallel fetch
            const [activitiesRes, logsRes] = await Promise.all([
                supabase.from('activities').select('*').order('created_at', { ascending: true }),
                supabase.from('activity_logs').select('*').eq('log_date', today)
            ]);

            if (activitiesRes.error) throw activitiesRes.error;
            if (logsRes.error) throw logsRes.error;

            setActivities(activitiesRes.data);

            const loggedIds = new Set(logsRes.data.map(log => log.activity_id));
            setCompletedIds(loggedIds);

            const points = logsRes.data.reduce((sum, log) => sum + log.points_earned, 0);
            setDailyPoints(points);

        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) loadData();
    }, [user]);

    const handleToggle = async (activity, isChecking) => {
        const today = new Date().toISOString().split('T')[0];

        // Optimistic Update
        const prevCompleted = new Set(completedIds);
        const prevPoints = dailyPoints;

        setCompletedIds(prev => {
            const next = new Set(prev);
            if (isChecking) next.add(activity.id);
            else next.delete(activity.id);
            return next;
        });

        setDailyPoints(prev => isChecking ? prev + activity.points : prev - activity.points);

        try {
            if (isChecking) {
                const { error } = await supabase.from('activity_logs').insert({
                    user_id: user.id,
                    activity_id: activity.id,
                    log_date: today,
                    points_earned: activity.points
                });
                if (error) throw error;
            } else {
                const { error } = await supabase.from('activity_logs')
                    .delete()
                    .eq('user_id', user.id)
                    .eq('activity_id', activity.id)
                    .eq('log_date', today);
                if (error) throw error;
            }
        } catch (err) {
            // Revert on error
            console.error('Toggle failed', err);
            setCompletedIds(prevCompleted);
            setDailyPoints(prevPoints);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this activity?')) return;
        try {
            await supabase.from('activities').delete().eq('id', id);
            loadData();
        } catch (err) {
            console.error(err);
        }
    };

    const completedCount = completedIds.size;
    const totalCount = activities.length;

    return (
        <div className="dashboard-content">
            <div className="overview-section">
                <ProgressRing
                    completedCount={completedCount}
                    totalCount={totalCount}
                    totalPoints={dailyPoints}
                />
            </div>

            <div className="list-header">
                <h3>My Habits</h3>
                <button className="button primary small" onClick={() => setShowForm(true)}>
                    <Plus size={16} /> Add
                </button>
            </div>

            <div className="activity-list">
                {isLoading ? (
                    <p className="empty-state">Loading habits...</p>
                ) : activities.length === 0 ? (
                    <p className="empty-state">No habits defined yet. Start today!</p>
                ) : (
                    activities.map(activity => (
                        <ActivityItem
                            key={activity.id}
                            activity={activity}
                            isCompleted={completedIds.has(activity.id)}
                            onToggle={handleToggle}
                            onEdit={(act) => { setEditingActivity(act); setShowForm(true); }}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </div>

            {showForm && (
                <ActivityForm
                    onClose={() => { setShowForm(false); setEditingActivity(null); }}
                    onSave={loadData}
                    initialData={editingActivity}
                />
            )}
        </div>
    );
}
