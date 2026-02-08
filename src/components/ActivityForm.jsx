import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { X } from 'lucide-react';

const PRESET_POINTS = [5, 10, 20, 30, 50, 100];

export default function ActivityForm({ onClose, onSave, initialData = null }) {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [name, setName] = useState(initialData?.name || '');
    const [points, setPoints] = useState(initialData?.points || 10);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (initialData) {
                const { error } = await supabase
                    .from('activities')
                    .update({ name, points })
                    .eq('id', initialData.id);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('activities')
                    .insert([{ user_id: user.id, name, points }]);
                if (error) throw error;
            }
            showToast(initialData ? 'Habit updated' : 'Habit created', 'success');
            onSave();
            onClose();
        } catch (error) {
            console.error('Error saving activity:', error);
            showToast('Failed to save activity', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{initialData ? 'Edit Habit' : 'New Habit'}</h3>
                    <button onClick={onClose} style={{ color: 'var(--text-secondary)' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Habit Name</label>
                        <input
                            className="form-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Read for 30 mins"
                            autoFocus
                            required
                        />
                    </div>

                    <div className="form-group">
                        <div className="flex-between">
                            <label className="form-label">Points Value</label>
                            <span className="text-muted" style={{ fontSize: '0.8rem' }}>{points} pts</span>
                        </div>

                        <input
                            type="range"
                            min="1"
                            max="100"
                            value={points}
                            onChange={(e) => setPoints(parseInt(e.target.value))}
                            style={{ width: '100%', margin: '10px 0', accentColor: 'var(--primary-color)' }}
                        />

                        <div className="points-grid">
                            {PRESET_POINTS.map(p => (
                                <div
                                    key={p}
                                    className={`point-chip ${points === p ? 'active' : ''}`}
                                    onClick={() => setPoints(p)}
                                >
                                    {p}
                                </div>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Saving...' : (initialData ? 'Save Changes' : 'Create Habit')}
                    </button>
                </form>
            </div>
        </div>
    );
}
