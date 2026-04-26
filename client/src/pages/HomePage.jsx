import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchProducts } from '../store/productsSlice';
import ProductCard from '../components/ProductCard';
import StarRating from '../components/StarRating';
import { FaStar, FaCheckCircle } from 'react-icons/fa';

const HomePage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { items, loading } = useSelector((state) => state.products);

    useEffect(() => {
        dispatch(fetchProducts({ page_size: 20 }));
    }, [dispatch]);

    const newArrivals = items.filter(p => p.is_new_arrival).slice(0, 4);
    const topSelling = items.filter(p => p.is_top_selling).slice(0, 4);

    const testimonials = [
        { name: 'Sarah M.', rating: 5, text: "I'm blown away by the quality and style of the clothes I received from PrimBuy. From casual wear to elegant dresses, every piece I've bought has exceeded my expectations." },
        { name: 'Alex K.', rating: 5, text: "Finding clothes that align with my personal style used to be a challenge until I discovered PrimBuy. The range of options they offer is truly remarkable, catering to a variety of tastes." },
        { name: 'James L.', rating: 5, text: "As someone who's always on the lookout for unique fashion pieces, I'm thrilled to have stumbled upon PrimBuy. The selection of clothes is not only diverse but also on-point with the latest trends." },
    ];

    return (
        <main>
            <section className="hero">
                <div className="container">
                    <div className="hero-content">
                        <h1>FIND CLOTHES THAT MATCHES YOUR STYLE</h1>
                        <p>Browse through our diverse range of meticulously crafted garments, designed to bring out your individuality and cater to your sense of style.</p>
                        <Link to="/products" className="hero-btn">Shop Now</Link>
                        <div className="hero-stats">
                            <div className="hero-stat">
                                <h3>200+</h3>
                                <span>International Brands</span>
                            </div>
                            <div className="hero-stat">
                                <h3>2,000+</h3>
                                <span>High-Quality Products</span>
                            </div>
                            <div className="hero-stat">
                                <h3>30,000+</h3>
                                <span>Happy Customers</span>
                            </div>
                        </div>
                    </div>
                    <div className="hero-image">
                        <img
                            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600"
                            alt="Fashion models"
                            style={{ borderRadius: '0', objectFit: 'cover', height: '100%' }}
                        />
                    </div>
                </div>
            </section>

            <div className="brand-bar">
                <div className="container">
                    <span className="brand-logo">VERSACE</span>
                    <span className="brand-logo">ZARA</span>
                    <span className="brand-logo">GUCCI</span>
                    <span className="brand-logo">PRADA</span>
                    <span className="brand-logo" style={{ fontStyle: 'italic' }}>Calvin Klein</span>
                </div>
            </div>

            <section className="section">
                <div className="container">
                    <h2 className="section-title">NEW ARRIVALS</h2>
                    {loading ? (
                        <div className="loading-spinner"><div className="spinner"></div></div>
                    ) : (
                        <div className="products-grid">
                            {newArrivals.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                    <Link to="/products?new_arrivals=true" className="view-all-btn">View All</Link>
                </div>
            </section>

            <hr className="section-divider" />

            <section className="section">
                <div className="container">
                    <h2 className="section-title">TOP SELLING</h2>
                    {loading ? (
                        <div className="loading-spinner"><div className="spinner"></div></div>
                    ) : (
                        <div className="products-grid">
                            {topSelling.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                    <Link to="/products?top_selling=true" className="view-all-btn">View All</Link>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="style-section">
                        <h2 className="section-title">BROWSE BY DRESS STYLE</h2>
                        <div className="style-row" style={{ marginBottom: '20px' }}>
                            <div className="style-card" onClick={() => navigate('/products?category=casual')}>
                                <h3>Casual</h3>
                                <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400" alt="Casual" />
                            </div>
                            <div className="style-card" onClick={() => navigate('/products?category=formal')}>
                                <h3>Formal</h3>
                                <img src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400" alt="Formal" />
                            </div>
                        </div>
                        <div className="style-row" style={{ gridTemplateColumns: '2fr 1fr' }}>
                            <div className="style-card" onClick={() => navigate('/products?category=party')}>
                                <h3>Party</h3>
                                <img src="https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400" alt="Party" />
                            </div>
                            <div className="style-card" onClick={() => navigate('/products?category=gym')}>
                                <h3>Gym</h3>
                                <img src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400" alt="Gym" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <h2 className="section-title">OUR HAPPY CUSTOMERS</h2>
                    <div className="testimonials-grid">
                        {testimonials.map((t, i) => (
                            <div key={i} className="testimonial-card">
                                <div className="testimonial-stars">
                                    {[...Array(t.rating)].map((_, j) => (
                                        <FaStar key={j} />
                                    ))}
                                </div>
                                <div className="testimonial-name">
                                    {t.name}
                                    <FaCheckCircle className="verified-badge" />
                                </div>
                                <p className="testimonial-text">"{t.text}"</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
};

export default HomePage;
