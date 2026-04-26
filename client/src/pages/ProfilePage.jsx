import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchProfile, logout } from '../store/authSlice';
import { fetchOrders } from '../store/ordersSlice';
import { FaChevronRight, FaUser, FaEnvelope, FaShoppingBag, FaSignOutAlt } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ProfilePage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const { items: orders } = useSelector((state) => state.orders);

    useEffect(() => {
        if (user) {
            dispatch(fetchProfile());
            dispatch(fetchOrders());
        }
    }, [dispatch, user]);

    const handleLogout = () => {
        dispatch(logout());
        toast.success('Logged out successfully');
        navigate('/');
    };

    if (!user) {
        return (
            <div className="profile-page">
                <div className="container">
                    <div className="empty-state">
                        <h2>Please log in to view your profile</h2>
                        <Link to="/login" className="hero-btn" style={{ display: 'inline-block', marginTop: '16px' }}>
                            Log In
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="container">
                <div className="breadcrumb">
                    <Link to="/">Home</Link>
                    <FaChevronRight className="separator" />
                    <span>My Profile</span>
                </div>
                <h1>MY PROFILE</h1>

                <div className="profile-layout">
                    {/* Profile Card */}
                    <div className="profile-card">
                        <div className="profile-avatar">
                            <FaUser size={40} />
                        </div>
                        <h2>{user.first_name} {user.last_name}</h2>
                        <p className="profile-username">@{user.username}</p>

                        <div className="profile-info">
                            <div className="profile-info-row">
                                <FaEnvelope />
                                <span>{user.email}</span>
                            </div>
                            <div className="profile-info-row">
                                <FaShoppingBag />
                                <span>{orders.length} Orders Placed</span>
                            </div>
                        </div>

                        <button className="logout-btn" onClick={handleLogout}>
                            <FaSignOutAlt /> Logout
                        </button>
                    </div>

                    {/* Recent Orders */}
                    <div className="profile-orders">
                        <div className="profile-orders-header">
                            <h3>Recent Orders</h3>
                            <Link to="/orders">View All</Link>
                        </div>

                        {orders.length === 0 ? (
                            <div className="empty-state" style={{ padding: '40px 0' }}>
                                <p>No orders yet</p>
                            </div>
                        ) : (
                            <div className="orders-list">
                                {orders.slice(0, 3).map(order => (
                                    <div key={order.id} className="order-card mini">
                                        <div className="order-card-header">
                                            <div>
                                                <h3>Order #{order.id}</h3>
                                                <p className="order-date">
                                                    {new Date(order.created_at).toLocaleDateString('en-US', {
                                                        month: 'short', day: 'numeric', year: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                            <span className="order-status-badge" style={{ textTransform: 'capitalize' }}>
                                                {order.status}
                                            </span>
                                        </div>
                                        <div className="order-total">
                                            Total: ${order.total} • {order.items?.length || 0} items
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
