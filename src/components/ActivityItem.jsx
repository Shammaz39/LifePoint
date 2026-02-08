import { Check } from 'lucide-react';

export default function ActivityItem({ activity, isCompleted, onToggle, onEdit, onDelete }) {
    // onEdit and onDelete are optional now (used in Habits, not Today)

    return (
        <div
            className={`list-item ${isCompleted ? 'checked' : ''}`}
            onClick={() => onToggle && onToggle(activity, !isCompleted)}
            style={{ cursor: onToggle ? 'pointer' : 'default' }}
        >
            <div className="checkbox-circle">
                {isCompleted && <Check size={16} strokeWidth={3} />}
            </div>

            <div style={{ flex: 1 }}>
                <div style={{
                    fontWeight: 500,
                    textDecoration: isCompleted ? 'line-through' : 'none',
                    color: isCompleted ? 'var(--text-secondary)' : 'var(--text-primary)'
                }}>
                    {activity.name}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {activity.points} pts
                </div>
            </div>
        </div>
    );
}
