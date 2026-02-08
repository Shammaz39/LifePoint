import { X, AlertTriangle } from 'lucide-react';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, loading }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ borderColor: 'var(--danger-color)' }}>
                <div className="modal-header" style={{ marginBottom: '16px' }}>
                    <h3 style={{ color: 'var(--danger-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertTriangle size={24} />
                        Delete Account
                    </h3>
                    <button onClick={onClose} style={{ color: 'var(--text-secondary)' }}>
                        <X size={24} />
                    </button>
                </div>

                <p style={{ lineHeight: '1.6', marginBottom: '24px' }}>
                    Are you sure you want to delete your account?
                    <br /><br />
                    <strong style={{ color: '#F3F4F6' }}>This action is permanent and cannot be undone.</strong>
                    All your habits, logs, and history will be erased immediately.
                </p>

                <div className="modal-actions" style={{ display: 'flex', gap: '12px' }}>
                    <button
                        onClick={onClose}
                        className="btn-secondary"
                        style={{ marginTop: 0, flex: 1 }}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="btn-primary"
                        style={{
                            marginTop: 0,
                            flex: 1,
                            backgroundColor: 'var(--danger-color)',
                            color: '#fff'
                        }}
                        disabled={loading}
                    >
                        {loading ? 'Deleting...' : 'Delete Forever'}
                    </button>
                </div>
            </div>
        </div>
    );
}
