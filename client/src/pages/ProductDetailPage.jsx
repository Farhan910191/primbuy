import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductDetail } from '../store/productsSlice';
import { addToCart, fetchCart } from '../store/cartSlice';
import StarRating from '../components/StarRating';
import { FaChevronRight, FaStar, FaCheckCircle, FaEllipsisH } from 'react-icons/fa';
import { FiSliders } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';

const ProductDetailPage = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { currentProduct: product, loading } = useSelector((state) => state.products);
    const { user } = useSelector((state) => state.auth);

    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('reviews');
    const [imgError, setImgError] = useState(false);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);

    const handleSubmitReview = async () => {
        if (!user) {
            toast.error('Please log in to write a review');
            navigate('/login');
            return;
        }
        if (!reviewComment.trim()) {
            toast.error('Please write a comment');
            return;
        }
        setSubmittingReview(true);
        try {
            await api.post(`/products/${id}/reviews/`, {
                rating: reviewRating,
                comment: reviewComment,
            });
            toast.success('Review submitted successfully!');
            setShowReviewForm(false);
            setReviewComment('');
            setReviewRating(5);
            dispatch(fetchProductDetail(id));
        } catch (err) {
            const errData = err.response?.data;
            const msg = typeof errData === 'object'
                ? Object.values(errData).flat().join(' ')
                : errData?.detail || 'Failed to submit review';
            toast.error(msg.includes('unique') ? 'You have already reviewed this product' : msg);
        } finally {
            setSubmittingReview(false);
        }
    };

    const fallbackImg = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect fill="#f0f0f0" width="400" height="400"/><text fill="#999" font-family="sans-serif" font-size="18" x="50%" y="50%" dominant-baseline="middle" text-anchor="middle">No Image</text></svg>'
    );

    useEffect(() => {
        dispatch(fetchProductDetail(id));
        setImgError(false);
    }, [dispatch, id]);

    useEffect(() => {
        if (product) {
            if (product.sizes?.length) setSelectedSize(product.sizes[0]);
            if (product.colors?.length) setSelectedColor(product.colors[0]);
        }
    }, [product]);

    const handleAddToCart = () => {
        if (!user) {
            toast.error('Please log in to add items to cart');
            navigate('/login');
            return;
        }
        dispatch(addToCart({
            product_id: product.id,
            quantity,
            size: selectedSize,
            color: selectedColor,
        })).then((action) => {
            if (!action.error) {
                toast.success(`${product.name} added to cart!`);
                dispatch(fetchCart());
            } else {
                toast.error('Failed to add to cart');
            }
        });
    };

    if (loading) {
        return (
            <div className="detail-page">
                <div className="container">
                    <div className="detail-skeleton">
                        <div className="skeleton-gallery">
                            <div className="skeleton-box" style={{ width: '100%', height: '500px' }} />
                        </div>
                        <div className="skeleton-info">
                            <div className="skeleton-box" style={{ width: '80%', height: '32px', marginBottom: '16px' }} />
                            <div className="skeleton-box" style={{ width: '40%', height: '20px', marginBottom: '16px' }} />
                            <div className="skeleton-box" style={{ width: '50%', height: '28px', marginBottom: '24px' }} />
                            <div className="skeleton-box" style={{ width: '100%', height: '60px', marginBottom: '24px' }} />
                            <div className="skeleton-box" style={{ width: '60%', height: '40px' }} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) return <div className="empty-state"><h2>Product not found</h2></div>;

    const imgSrc = imgError ? fallbackImg : product.image_url;

    return (
        <div className="detail-page">
            <div className="container">
                <div className="breadcrumb">
                    <Link to="/">Home</Link>
                    <FaChevronRight className="separator" />
                    <Link to="/products">Shop</Link>
                    <FaChevronRight className="separator" />
                    <span>{product.name}</span>
                </div>

                <div className="detail-layout">
                    <div className="detail-gallery">
                        <div className="gallery-thumbs">
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className={`gallery-thumb ${i === 0 ? 'active' : ''}`}>
                                    <img src={imgSrc} alt={`${product.name} view ${i + 1}`} onError={() => setImgError(true)} />
                                </div>
                            ))}
                        </div>
                        <div className="gallery-main">
                            <img src={imgSrc} alt={product.name} onError={() => setImgError(true)} />
                        </div>
                    </div>

                    <div className="detail-info">
                        <h1>{product.name}</h1>
                        <div className="detail-rating">
                            <StarRating rating={product.rating} size={20} />
                            <span className="rating-text">{product.rating}/5</span>
                        </div>
                        <div className="detail-price">
                            <span className="current-price">${product.price}</span>
                            {product.original_price && (
                                <span className="original-price">${product.original_price}</span>
                            )}
                            {product.discount_percent > 0 && (
                                <span className="discount-badge">-{product.discount_percent}%</span>
                            )}
                        </div>
                        <p className="detail-description">{product.description}</p>

                        {product.colors?.length > 0 && (
                            <div className="detail-option">
                                <h4>Select Colors</h4>
                                <div className="detail-colors">
                                    {product.colors.map(color => (
                                        <div
                                            key={color}
                                            className={`detail-color ${selectedColor === color ? 'active' : ''}`}
                                            style={{ backgroundColor: color }}
                                            onClick={() => setSelectedColor(color)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {product.sizes?.length > 0 && (
                            <div className="detail-option">
                                <h4>Choose Size</h4>
                                <div className="detail-sizes">
                                    {product.sizes.map(size => (
                                        <button
                                            key={size}
                                            className={`detail-size ${selectedSize === size ? 'active' : ''}`}
                                            onClick={() => setSelectedSize(size)}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="detail-actions">
                            <div className="quantity-selector">
                                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                                <span>{quantity}</span>
                                <button onClick={() => setQuantity(q => q + 1)}>+</button>
                            </div>
                            <button className="add-to-cart-btn" onClick={handleAddToCart}>
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>

                <div className="detail-tabs">
                    <div className="tabs-header">
                        <button
                            className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                            onClick={() => setActiveTab('details')}
                        >
                            Product Details
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reviews')}
                        >
                            Rating & Reviews
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'faqs' ? 'active' : ''}`}
                            onClick={() => setActiveTab('faqs')}
                        >
                            FAQs
                        </button>
                    </div>

                    {activeTab === 'reviews' && (
                        <div>
                            <div className="reviews-header">
                                <h3>All Reviews <span className="rating-text">({product.review_count})</span></h3>
                                <div className="reviews-actions">
                                    <button className="reviews-filter-btn"><FiSliders /></button>
                                    <select className="reviews-sort">
                                        <option>Latest</option>
                                        <option>Oldest</option>
                                        <option>Highest Rating</option>
                                        <option>Lowest Rating</option>
                                    </select>
                                    <button className="write-review-btn" onClick={() => {
                                        if (!user) { toast.error('Please log in to write a review'); navigate('/login'); return; }
                                        setShowReviewForm(!showReviewForm);
                                    }}>Write a Review</button>
                                </div>
                            </div>
                            {showReviewForm && (
                                <div className="review-form">
                                    <h4>Write Your Review</h4>
                                    <div className="review-form-rating">
                                        <label>Your Rating:</label>
                                        <div className="star-selector">
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <FaStar
                                                    key={star}
                                                    className={`star-select ${star <= reviewRating ? 'active' : ''}`}
                                                    onClick={() => setReviewRating(star)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <textarea
                                        className="review-textarea"
                                        placeholder="Share your experience with this product..."
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        rows={4}
                                    />
                                    <div className="review-form-actions">
                                        <button className="review-cancel-btn" onClick={() => setShowReviewForm(false)}>Cancel</button>
                                        <button className="review-submit-btn" onClick={handleSubmitReview} disabled={submittingReview}>
                                            {submittingReview ? 'Submitting...' : 'Submit Review'}
                                        </button>
                                    </div>
                                </div>
                            )}
                            {product.reviews?.length > 0 ? (
                                <div className="reviews-grid">
                                    {product.reviews.map(review => (
                                        <div key={review.id} className="review-card">
                                            <div className="review-card-top">
                                                <StarRating rating={review.rating} />
                                                <button className="review-menu"><FaEllipsisH /></button>
                                            </div>
                                            <div className="reviewer-name">
                                                {review.user?.first_name || review.user?.username}
                                                {review.is_verified && <FaCheckCircle className="verified-badge" />}
                                            </div>
                                            <p className="review-text">"{review.comment}"</p>
                                            <p className="review-date">
                                                Posted on {new Date(review.created_at).toLocaleDateString('en-US', {
                                                    year: 'numeric', month: 'long', day: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <p>No reviews yet. Be the first to review this product!</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'details' && (
                        <div style={{ padding: '24px 0' }}>
                            <p style={{ fontSize: '14px', color: '#737373', lineHeight: 1.8 }}>
                                {product.description}
                            </p>
                            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div><strong>Category:</strong> <span style={{ textTransform: 'capitalize' }}>{product.category}</span></div>
                                <div><strong>Available Sizes:</strong> {product.sizes?.join(', ')}</div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'faqs' && (
                        <div style={{ padding: '24px 0' }}>
                            <div className="empty-state"><p>FAQs coming soon.</p></div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;
