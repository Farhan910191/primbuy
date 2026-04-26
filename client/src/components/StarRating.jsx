import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const StarRating = ({ rating, size = 16 }) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
        stars.push(<FaStar key={`full-${i}`} size={size} />);
    }
    if (hasHalf) {
        stars.push(<FaStarHalfAlt key="half" size={size} />);
    }
    const remaining = 5 - stars.length;
    for (let i = 0; i < remaining; i++) {
        stars.push(<FaRegStar key={`empty-${i}`} size={size} />);
    }

    return <div className="stars">{stars}</div>;
};

export default StarRating;
