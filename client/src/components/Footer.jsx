import { Link } from 'react-router-dom';
import { FaTwitter, FaFacebookF, FaInstagram, FaGithub } from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import { useState } from 'react';
import toast from 'react-hot-toast';

const Footer = () => {
    const [email, setEmail] = useState('');

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error('Please enter a valid email address');
            return;
        }
        toast.success('Successfully subscribed! 🎉');
        setEmail('');
    };

    return (
        <>
            <div className="container">
                <div className="newsletter-section">
                    <h2>STAY UP TO DATE ABOUT OUR LATEST OFFERS</h2>
                    <form className="newsletter-form" onSubmit={handleSubscribe}>
                        <input
                            type="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <button type="submit">Subscribe to Newsletter</button>
                    </form>
                </div>
            </div>
            <footer>
                <div className="container">
                    <div className="footer-grid">
                        <div className="footer-brand">
                            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 900 }}>PrimBuy</h3>
                            <p>We have clothes that suits your style and which you're proud to wear. From women to men.</p>
                            <div className="footer-social">
                                <a href="#" aria-label="Twitter"><FaTwitter /></a>
                                <a href="#" aria-label="Facebook"><FaFacebookF /></a>
                                <a href="#" aria-label="Instagram"><FaInstagram /></a>
                                <a href="#" aria-label="GitHub"><FaGithub /></a>
                            </div>
                        </div>
                        <div className="footer-col">
                            <h4>Company</h4>
                            <ul>
                                <li><Link to="/about">About</Link></li>
                                <li><Link to="/features">Features</Link></li>
                                <li><Link to="/works">Works</Link></li>
                                <li><Link to="/career">Career</Link></li>
                            </ul>
                        </div>
                        <div className="footer-col">
                            <h4>Help</h4>
                            <ul>
                                <li><Link to="/support">Customer Support</Link></li>
                                <li><Link to="/delivery">Delivery Details</Link></li>
                                <li><Link to="/terms">Terms & Conditions</Link></li>
                                <li><Link to="/privacy">Privacy Policy</Link></li>
                            </ul>
                        </div>
                        <div className="footer-col">
                            <h4>FAQ</h4>
                            <ul>
                                <li><Link to="/profile">Account</Link></li>
                                <li><Link to="/orders">Manage Deliveries</Link></li>
                                <li><Link to="/orders">Orders</Link></li>
                                <li><Link to="/cart">Payments</Link></li>
                            </ul>
                        </div>
                        <div className="footer-col">
                            <h4>Resources</h4>
                            <ul>
                                <li><Link to="/ebooks">Free eBooks</Link></li>
                                <li><Link to="/tutorials">Development Tutorial</Link></li>
                                <li><Link to="/blog">How to - Blog</Link></li>
                                <li><Link to="/youtube">Youtube Playlist</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>PrimBuy © 2000-2024, All Rights Reserved</p>
                        <div className="payment-icons">
                            <div className="payment-icon">VISA</div>
                            <div className="payment-icon">MC</div>
                            <div className="payment-icon">PP</div>
                            <div className="payment-icon">AP</div>
                            <div className="payment-icon">GP</div>
                        </div>
                    </div>
                </div>
            </footer>
        </>
    );
};

export default Footer;
