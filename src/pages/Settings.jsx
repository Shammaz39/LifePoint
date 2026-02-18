import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { LogOut, Trash2, KeyRound } from 'lucide-react';

export default function Settings() {
    const { user, signOut, deleteAccount } = useAuth();
    const { showToast } = useToast();

    // Change Password State
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);

    // Delete Account State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const handleLogout = async () => {
        try {
            await signOut();
            showToast('Logged out successfully', 'success');
        } catch (error) {
            showToast('Failed to log out', 'error');
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        if (newPassword.length < 6) {
            showToast('Password must be at least 6 characters', 'error');
            return;
        }

        setPasswordLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;

            showToast('Password updated successfully', 'success');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            showToast(error.message || 'Failed to update password', 'error');
        } finally {
            setPasswordLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        setDeleteLoading(true);
        try {
            await deleteAccount();
            showToast('Account deleted', 'success');
        } catch (error) {
            console.error(error);
            showToast(error.message || 'Failed to delete account', 'error');
            setDeleteLoading(false);
            setIsDeleteModalOpen(false);
        }
    };

    return (
        <div className="page-container">
            <header className="mb-4">
                <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Settings</h1>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>Manage your account and preferences.</p>
            </header>

            <section className="settings-section mb-5">
                <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <KeyRound size={18} /> Security
                </h2>
                <form onSubmit={handleChangePassword} style={{ background: 'var(--surface-color)', padding: '20px', borderRadius: '12px' }}>
                    <div className="mb-3">
                        <label className="d-block mb-1" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>New Password</label>
                        <input
                            type="password"
                            className="auth-input w-100"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                        />
                    </div>
                    <div className="mb-3">
                        <label className="d-block mb-1" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Confirm Password</label>
                        <input
                            type="password"
                            className="auth-input w-100"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn-primary small"
                        disabled={passwordLoading || !newPassword}
                        style={{ width: 'auto', padding: '8px 16px' }}
                    >
                        {passwordLoading ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </section>

            <section className="settings-section">
                <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    Account Actions
                </h2>
                <div style={{ background: 'var(--surface-color)', padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <button
                        onClick={handleLogout}
                        className="btn-secondary w-100 flex-center"
                        style={{ justifyContent: 'center', gap: '8px' }}
                    >
                        <LogOut size={16} /> Log Out
                    </button>

                    <button
                        onClick={() => setIsDeleteModalOpen(true)}
                        className="btn-secondary w-100 flex-center"
                        style={{ justifyContent: 'center', gap: '8px', color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}
                    >
                        <Trash2 size={16} /> Delete Account
                    </button>
                </div>
            </section>

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteAccount}
                loading={deleteLoading}
            />
        </div>
    );
}
