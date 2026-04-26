import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, clearError } from '../store/authSlice';
import toast from 'react-hot-toast';

const LoginPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, loading, error } = useSelector((state) => state.auth);

    const [form, setForm] = useState({ username: '', password: '' });

    useEffect(() => {
        if (user) {
            toast.success(`Welcome back, ${user.first_name || user.username}!`);
            navigate('/');
        }
        return () => { dispatch(clearError()); };
    }, [user, navigate, dispatch]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.username.trim() || !form.password.trim()) {
            toast.error('Please fill in all fields');
            return;
        }
        dispatch(loginUser(form));
    };

    useEffect(() => {
        if (error) {
            toast.error(typeof error === 'string' ? error : 'Invalid credentials. Please try again.');
        }
    }, [error]);

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>Welcome Back</h1>
                <p className="subtitle">Login to your account to continue shopping</p>

                {error && <div className="auth-error">{typeof error === 'string' ? error : 'Invalid credentials. Please try again.'}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="username">Username or Email</label>
                        <input
                            id="username"
                            type="text"
                            placeholder="Enter your username or email"
                            value={form.username}
                            onChange={(e) => setForm(prev => ({ ...prev, username: e.target.value }))}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                            required
                        />
                    </div>
                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Sign Up</Link>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
