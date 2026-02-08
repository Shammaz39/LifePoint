import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import ActivityForm from '../components/ActivityForm';

export default function Habits() {
    const { user } = useAuth();
    const [activities, setActivities] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingActivity, setEditingActivity] = useState(null);

    const fetchHabits = async () => {
        const { data } = await supabase.from('activities').select('*').order('created_at');
        if (data) setActivities(data);
    };

    useEffect(() => {
        if (user) fetchHabits();
    }, [user]);

    const handleDelete = async (id) => {
        if (confirm('Delete this habit?')) {
            await supabase.from('activities').delete().eq('id', id);
            fetchHabits();
        }
    };

    return (
        <div className="page-container">
            <h2 className="mb-4">My Habits</h2>

            <div className="habits-list">
                {activities.map(act => (
                    <div key={act.id} className="list-item flex-between">
                        <div>
                            <div style={{ fontWeight: 500 }}>{act.name}</div>
                            <div className="text-muted" style={{ fontSize: '0.85rem' }}>{act.points} pts</div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                className="icon-button"
                                onClick={() => { setEditingActivity(act); setShowForm(true); }}
                            >
                                <Edit2 size={18} />
                            </button>
                            <button
                                className="icon-button danger"
                                onClick={() => handleDelete(act.id)}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <button className="fab" onClick={() => setShowForm(true)}>
                <Plus />
            </button>

            {showForm && (
                <ActivityForm
                    onClose={() => { setShowForm(false); setEditingActivity(null); }}
                    onSave={fetchHabits}
                    initialData={editingActivity}
                />
            )}
        </div>
    );
}
