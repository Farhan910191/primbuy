import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { fetchCart, updateCartItem, removeFromCart } from '../store/cartSlice';
import { createOrder } from '../store/ordersSlice';
import { FaTrash, FaChevronRight, FaArrowRight } from 'react-icons/fa';
import toast from 'react-hot-toast';

const CartPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items, loading } = useSelector((state) => state.cart);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        if (user) dispatch(fetchCart());
    }, [dispatch, user]);

    const subtotal = items.reduce((sum, item) => {
        return sum + parseFloat(item.product?.price || 0) * item.quantity;
    }, 0);

    const discountRate = 0.20;
    const discount = subtotal * discountRate;
    const deliveryFee = subtotal > 0 ? 15 : 0;
    const total = subtotal - discount + deliveryFee;

    const handleQuantityChange = (id, newQuantity) => {
        if (newQuantity < 1) return;
        dispatch(updateCartItem({ id, quantity: newQuantity }));
    };

    const handleRemove = (id) => {
        dispatch(removeFromCart(id)).then(() => {
            toast.success('Item removed from cart');
        });
    };

    const handleCheckout = () => {
        if (!user) {
            navigate('/login');
            return;
        }
        dispatch(createOrder({
            discount_amount: discount.toFixed(2),
            delivery_fee: deliveryFee.toFixed(2),
        })).then((action) => {
            if (!action.error) {
                toast.success('🎉 Order placed successfully!');
                navigate('/orders');
            } else {
                toast.error('Failed to place order. Please try again.');
            }
        });
    };

    if (!user) {
        return (
            <div className="cart-page">
                <div className="container">
                    <div className="empty-state">
                        <h2>Please log in to view your cart</h2>
                        <p>You need to be logged in to manage your shopping cart.</p>
                        <Link to="/login" className="hero-btn" style={{ display: 'inline-block', marginTop: '16px' }}>
                            Log In
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="container">
                <div className="breadcrumb">
                    <Link to="/">Home</Link>
                    <FaChevronRight className="separator" />
                    <span>Cart</span>
                </div>
                <h1>YOUR CART</h1>

                {loading ? (
                    <div className="loading-spinner"><div className="spinner"></div></div>
                ) : items.length === 0 ? (
                    <div className="empty-state">
                        <h2>Your cart is empty</h2>
                        <p>Looks like you haven't added any items to your cart yet.</p>
                        <Link to="/products" className="hero-btn" style={{ display: 'inline-block', marginTop: '16px' }}>
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="cart-layout">
                        <div className="cart-items">
                            {items.map(item => (
                                <div key={item.id} className="cart-item">
                                    <div className="cart-item-image">
                                        <img src={item.product?.image_url} alt={item.product?.name} />
                                    </div>
                                    <div className="cart-item-info">
                                        <div className="cart-item-top">
                                            <div>
                                                <h3>{item.product?.name}</h3>
                                                <p className="cart-item-details">
                                                    Size: {item.size || 'N/A'} &nbsp;|&nbsp; Color: {item.color || 'N/A'}
                                                </p>
                                            </div>
                                            <button className="cart-item-delete" onClick={() => handleRemove(item.id)}>
                                                <FaTrash />
                                            </button>
                                        </div>
                                        <div className="cart-item-bottom">
                                            <span className="cart-item-price">${item.product?.price}</span>
                                            <div className="quantity-selector">
                                                <button onClick={() => handleQuantityChange(item.id, item.quantity - 1)}>−</button>
                                                <span>{item.quantity}</span>
                                                <button onClick={() => handleQuantityChange(item.id, item.quantity + 1)}>+</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="order-summary">
                            <h2>Order Summary</h2>
                            <div className="summary-row label">
                                <span>Subtotal</span>
                                <span>${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="summary-row discount label">
                                <span>Discount (-20%)</span>
                                <span className="value">-${discount.toFixed(2)}</span>
                            </div>
                            <div className="summary-row label">
                                <span>Delivery Fee</span>
                                <span>${deliveryFee.toFixed(2)}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Total</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <div className="promo-form">
                                <input type="text" placeholder="Add promo code" />
                                <button onClick={() => toast('Promo codes coming soon!', { icon: '🏷️' })}>Apply</button>
                            </div>
                            <button className="checkout-btn" onClick={handleCheckout}>
                                Go to Checkout <FaArrowRight />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartPage;
