import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiSearch, FiShoppingCart, FiUser, FiMenu, FiX } from 'react-icons/fi';
import { FaUser, FaShoppingBag, FaSignOutAlt } from 'react-icons/fa';
import { logout } from '../store/authSlice';
import toast from 'react-hot-toast';

const Header = () => {
    const [showBanner, setShowBanner] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userDropdown, setUserDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const { user } = useSelector((state) => state.auth);
    const { items: cartItems } = useSelector((state) => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setUserDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
        }
    };

    const handleLogout = () => {
        dispatch(logout());
        setUserDropdown(false);
        toast.success('Logged out successfully');
        navigate('/');
    };

    const bannerVisible = showBanner && !user;

    // Adjust body padding and navbar top based on banner visibility
    useEffect(() => {
        const bannerHeight = bannerVisible ? 38 : 0;
        document.body.style.paddingTop = `${70 + bannerHeight}px`;
        return () => { document.body.style.paddingTop = '70px'; };
    }, [bannerVisible]);

    return (
        <header>
            {bannerVisible && (
                <div className="top-banner">
                    Sign up and get 20% off to your first order.
                    <Link to="/register">Sign Up Now</Link>
                    <button className="close-banner" onClick={() => setShowBanner(false)} aria-label="Close banner">
                        <FiX />
                    </button>
                </div>
            )}
            <nav className="navbar" style={{ top: bannerVisible ? '38px' : '0' }}>
                <div className="container">
                    <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
                        {mobileMenuOpen ? <FiX /> : <FiMenu />}
                    </button>
                    <Link to="/" className="navbar-logo">PrimBuy</Link>
                    <div className={`navbar-links ${mobileMenuOpen ? 'show' : ''}`}>
                        <Link to="/products" onClick={() => setMobileMenuOpen(false)}>Shop</Link>
                        <Link to="/products?new_arrivals=true" onClick={() => setMobileMenuOpen(false)}>On Sale</Link>
                        <Link to="/products?new_arrivals=true" onClick={() => setMobileMenuOpen(false)}>New Arrivals</Link>
                        <Link to="/products" onClick={() => setMobileMenuOpen(false)}>Brands</Link>
                    </div>
                    <form className="navbar-search" onSubmit={handleSearch}>
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search for products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </form>
                    <div className="navbar-actions">
                        <Link to="/cart" id="cart-icon" aria-label="Cart">
                            <FiShoppingCart />
                            {cartItems.length > 0 && (
                                <span className="cart-badge">{cartItems.length}</span>
                            )}
                        </Link>
                        {user ? (
                            <div className="user-dropdown-container" ref={dropdownRef}>
                                <button
                                    onClick={() => setUserDropdown(!userDropdown)}
                                    className="user-dropdown-trigger"
                                    id="user-icon"
                                    aria-label="User menu"
                                >
                                    <FiUser />
                                </button>
                                {userDropdown && (
                                    <div className="user-dropdown">
                                        <div className="user-dropdown-header">
                                            <strong>{user.first_name || user.username}</strong>
                                            <span>{user.email}</span>
                                        </div>
                                        <Link to="/profile" onClick={() => setUserDropdown(false)}>
                                            <FaUser /> My Profile
                                        </Link>
                                        <Link to="/orders" onClick={() => setUserDropdown(false)}>
                                            <FaShoppingBag /> My Orders
                                        </Link>
                                        <button onClick={handleLogout} className="dropdown-logout">
                                            <FaSignOutAlt /> Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link to="/login" id="login-icon" aria-label="Login">
                                <FiUser />
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile menu overlay */}
            {mobileMenuOpen && <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} />}
        </header>
    );
};

export default Header;
