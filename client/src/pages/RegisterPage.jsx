import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser, clearError } from '../store/authSlice';
import toast from 'react-hot-toast';

const RegisterPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, loading, error } = useSelector((state) => state.auth);

    const [form, setForm] = useState({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        password: '',
        password2: '',
    });

    const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '', color: '' });

    useEffect(() => {
        if (user) {
            toast.success('Account created successfully! Welcome to PrimBuy 🎉');
            navigate('/');
        }
        return () => { dispatch(clearError()); };
    }, [user, navigate, dispatch]);

    useEffect(() => {
        if (error) {
            const msg = typeof error === 'string' ? error :
                Object.values(error).flat().join(' ');
            toast.error(msg || 'Registration failed. Please try again.');
        }
    }, [error]);

    // Password strength checker
    const checkPasswordStrength = (password) => {
        let score = 0;
        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
        const colors = ['', '#e74c3c', '#f39c12', '#f1c40f', '#27ae60', '#2ecc71'];

        setPasswordStrength({ score, label: labels[score], color: colors[score] });
    };

    const handlePasswordChange = (value) => {
        setForm(prev => ({ ...prev, password: value }));
        checkPasswordStrength(value);
    };

    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validation
        if (!form.username.trim()) {
            toast.error('Username is required');
            return;
        }
        if (!form.email.trim() || !isValidEmail(form.email)) {
            toast.error('Please enter a valid email address');
            return;
        }
        if (form.password.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }
        if (form.password !== form.password2) {
            toast.error('Passwords do not match');
            return;
        }

        dispatch(registerUser(form));
    };

    const renderError = () => {
        if (!error) return null;
        if (typeof error === 'string') return <div className="auth-error">{error}</div>;
        const messages = [];
        Object.entries(error).forEach(([key, value]) => {
            if (Array.isArray(value)) messages.push(...value);
            else messages.push(String(value));
        });
        return <div className="auth-error">{messages.join(' ')}</div>;
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>Create Account</h1>
                <p className="subtitle">Sign up to start shopping with PrimBuy</p>

                {renderError()}

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-group">
                            <label htmlFor="first_name">First Name</label>
                            <input
                                id="first_name"
                                type="text"
                                placeholder="First name"
                                value={form.first_name}
                                onChange={(e) => setForm(prev => ({ ...prev, first_name: e.target.value }))}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="last_name">Last Name</label>
                            <input
                                id="last_name"
                                type="text"
                                placeholder="Last name"
                                value={form.last_name}
                                onChange={(e) => setForm(prev => ({ ...prev, last_name: e.target.value }))}
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="reg-username">Username *</label>
                        <input
                            id="reg-username"
                            type="text"
                            placeholder="Choose a username"
                            value={form.username}
                            onChange={(e) => setForm(prev => ({ ...prev, username: e.target.value }))}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="reg-email">Email *</label>
                        <input
                            id="reg-email"
                            type="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                            required
                            className={form.email && !isValidEmail(form.email) ? 'input-error' : ''}
                        />
                        {form.email && !isValidEmail(form.email) && (
                            <span className="field-error">Please enter a valid email</span>
                        )}
                    </div>
                    <div className="form-group">
                        <label htmlFor="reg-password">Password *</label>
                        <input
                            id="reg-password"
                            type="password"
                            placeholder="Create a password (min 8 chars)"
                            value={form.password}
                            onChange={(e) => handlePasswordChange(e.target.value)}
                            required
                        />
                        {form.password && (
                            <div className="password-strength">
                                <div className="strength-bar">
                                    <div
                                        className="strength-fill"
                                        style={{
                                            width: `${(passwordStrength.score / 5) * 100}%`,
                                            backgroundColor: passwordStrength.color,
                                        }}
                                    />
                                </div>
                                <span style={{ color: passwordStrength.color, fontSize: '12px' }}>
                                    {passwordStrength.label}
                                </span>
                            </div>
                        )}
                    </div>
                    <div className="form-group">
                        <label htmlFor="reg-password2">Confirm Password *</label>
                        <input
                            id="reg-password2"
                            type="password"
                            placeholder="Confirm your password"
                            value={form.password2}
                            onChange={(e) => setForm(prev => ({ ...prev, password2: e.target.value }))}
                            required
                            className={form.password2 && form.password !== form.password2 ? 'input-error' : ''}
                        />
                        {form.password2 && form.password !== form.password2 && (
                            <span className="field-error">Passwords do not match</span>
                        )}
                    </div>
                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign In</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
