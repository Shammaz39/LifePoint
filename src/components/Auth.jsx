import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { supabase } from '../lib/supabase'
import { Eye, EyeOff } from 'lucide-react'

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true)
    const navigate = useNavigate()
    const [isForgotPassword, setIsForgotPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [name, setName] = useState('')

    const { signIn, signUp } = useAuth()
    const { showToast } = useToast()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            if (isForgotPassword) {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin
                })
                if (error) throw error
                showToast('Password reset link sent. Please check your email.', 'success')
                setIsForgotPassword(false)
                setIsLogin(true)
            } else if (isLogin) {
                const { error } = await signIn(email, password)
                if (error) throw error
                showToast('Welcome back!', 'success')
                navigate('/')
            } else {
                const { error } = await signUp(email, password, name)
                if (error) throw error
                showToast('Account created! Please check your email.', 'success')
            }
        } catch (error) {
            showToast(error.message || 'Authentication failed', 'error')
        } finally {
            setLoading(false)
        }
    }

    if (isForgotPassword) {
        return (
            <div className="auth-page">
                <h1 className="mb-4" style={{ fontSize: '2rem' }}>Reset Password</h1>
                <p className="description text-muted">Enter your email to receive a reset link.</p>

                <form onSubmit={handleSubmit} style={{ maxWidth: '320px', margin: '0 auto', width: '100%' }}>
                    <input
                        className="auth-input"
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button className="btn-primary" disabled={loading}>
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setIsForgotPassword(false)}
                    >
                        Back to Sign In
                    </button>
                </form>
            </div>
        )
    }

    return (
        <div className="auth-page">
            <h1 className="mb-4" style={{ fontSize: '2rem' }}>
                {isLogin ? 'Welcome back.' : 'Join LifePoint'}
            </h1>
            <p className="description text-muted">
                {isLogin ? 'Sign in to your quiet space.' : 'Start your journey today.'}
            </p>

            <form onSubmit={handleSubmit} style={{ maxWidth: '320px', margin: '0 auto', width: '100%' }}>
                {!isLogin && (
                    <input
                        className="auth-input"
                        type="text"
                        placeholder="Your Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                )}
                <input
                    className="auth-input"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <div style={{ position: 'relative' }}>
                    <input
                        className="auth-input"
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                            position: 'absolute',
                            right: '12px',
                            top: '50%',
                            transform: 'translateY(-65%)',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer'
                        }}
                    >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>

                {isLogin && (
                    <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
                        <button
                            type="button"
                            onClick={() => setIsForgotPassword(true)}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--text-secondary)',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                textDecoration: 'underline'
                            }}
                        >
                            Forgot password?
                        </button>
                    </div>
                )}

                <button className="btn-primary" disabled={loading}>
                    {loading ? 'Wait...' : (isLogin ? 'Sign In' : 'Create Account')}
                </button>

                <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setIsLogin(!isLogin)}
                >
                    {isLogin ? "New here? Create account" : "Already have an account? Sign in"}
                </button>
            </form>
        </div>
    )
}
