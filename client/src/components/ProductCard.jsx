import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import StarRating from './StarRating';

const ProductCard = ({ product }) => {
    const navigate = useNavigate();
    const [imgError, setImgError] = useState(false);

    const fallbackImg = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect fill="#f0f0f0" width="300" height="300"/><text fill="#999" font-family="sans-serif" font-size="16" x="50%" y="50%" dominant-baseline="middle" text-anchor="middle">No Image</text></svg>'
    );

    return (
        <div className="product-card" onClick={() => navigate(`/product/${product.id}`)}>
            <div className="product-card-image">
                <img
                    src={imgError ? fallbackImg : product.image_url}
                    alt={product.name}
                    loading="lazy"
                    onError={() => setImgError(true)}
                />
            </div>
            <div className="product-card-info">
                <h3>{product.name}</h3>
                <div className="product-rating">
                    <StarRating rating={product.rating} />
                    <span className="rating-text">{product.rating}/5</span>
                </div>
                <div className="product-price">
                    <span className="current-price">${product.price}</span>
                    {product.original_price && (
                        <span className="original-price">${product.original_price}</span>
                    )}
                    {product.discount_percent > 0 && (
                        <span className="discount-badge">-{product.discount_percent}%</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
