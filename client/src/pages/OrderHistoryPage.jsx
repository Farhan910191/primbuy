import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchOrders } from '../store/ordersSlice';
import { FaChevronRight, FaBox, FaTruck, FaCheckCircle, FaClock } from 'react-icons/fa';

const statusIcons = {
    pending: <FaClock className="status-icon pending" />,
    processing: <FaBox className="status-icon processing" />,
    shipped: <FaTruck className="status-icon shipped" />,
    delivered: <FaCheckCircle className="status-icon delivered" />,
};

const statusColors = {
    pending: '#f39c12',
    processing: '#3498db',
    shipped: '#8e44ad',
    delivered: '#27ae60',
};

const OrderHistoryPage = () => {
    const dispatch = useDispatch();
    const { items: orders, loading } = useSelector((state) => state.orders);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        if (user) dispatch(fetchOrders());
    }, [dispatch, user]);

    if (!user) {
        return (
            <div className="orders-page">
                <div className="container">
                    <div className="empty-state">
                        <h2>Please log in to view your orders</h2>
                        <Link to="/login" className="hero-btn" style={{ display: 'inline-block', marginTop: '16px' }}>
                            Log In
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="orders-page">
            <div className="container">
                <div className="breadcrumb">
                    <Link to="/">Home</Link>
                    <FaChevronRight className="separator" />
                    <span>My Orders</span>
                </div>
                <h1>ORDER HISTORY</h1>

                {loading ? (
                    <div className="loading-spinner"><div className="spinner"></div></div>
                ) : orders.length === 0 ? (
                    <div className="empty-state">
                        <FaBox size={48} style={{ color: '#ccc', marginBottom: '16px' }} />
                        <h2>No orders yet</h2>
                        <p>You haven't placed any orders. Start shopping to see your orders here!</p>
                        <Link to="/products" className="hero-btn" style={{ display: 'inline-block', marginTop: '16px' }}>
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="orders-list">
                        {orders.map(order => (
                            <div key={order.id} className="order-card">
                                <div className="order-card-header">
                                    <div>
                                        <h3>Order #{order.id}</h3>
                                        <p className="order-date">
                                            {new Date(order.created_at).toLocaleDateString('en-US', {
                                                year: 'numeric', month: 'long', day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                    <div className="order-status" style={{ color: statusColors[order.status] || '#666' }}>
                                        {statusIcons[order.status] || statusIcons.pending}
                                        <span style={{ textTransform: 'capitalize' }}>{order.status}</span>
                                    </div>
                                </div>
                                <div className="order-items-list">
                                    {order.items?.map(item => (
                                        <div key={item.id} className="order-item-row">
                                            <img src={item.product?.image_url} alt={item.product?.name} className="order-item-thumb" />
                                            <div className="order-item-info">
                                                <strong>{item.product?.name}</strong>
                                                <span>Size: {item.size || 'N/A'} | Color: {item.color || 'N/A'}</span>
                                                <span>Qty: {item.quantity} × ${item.price}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="order-card-footer">
                                    <div className="order-totals">
                                        {order.discount_amount > 0 && (
                                            <span className="order-discount">Discount: -${order.discount_amount}</span>
                                        )}
                                        {order.delivery_fee > 0 && (
                                            <span>Delivery: ${order.delivery_fee}</span>
                                        )}
                                    </div>
                                    <div className="order-total">
                                        <strong>Total: ${order.total}</strong>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderHistoryPage;
