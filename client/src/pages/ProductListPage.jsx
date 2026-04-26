import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../store/productsSlice';
import ProductCard from '../components/ProductCard';
import { FiSliders } from 'react-icons/fi';
import { FaChevronRight, FaChevronLeft } from 'react-icons/fa';

const PAGE_SIZE = 9;

const ProductListPage = () => {
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();
    const { items, loading, totalCount } = useSelector((state) => state.products);

    const [filters, setFilters] = useState({
        category: searchParams.get('category') || '',
        min_price: searchParams.get('min_price') || '',
        max_price: searchParams.get('max_price') || '',
        size: searchParams.get('size') || '',
        sort: searchParams.get('sort') || '-created_at',
        search: searchParams.get('search') || '',
        new_arrivals: searchParams.get('new_arrivals') || '',
        top_selling: searchParams.get('top_selling') || '',
    });

    const [page, setPage] = useState(1);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

    useEffect(() => {
        const params = { page, page_size: PAGE_SIZE };
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params[key] = value;
        });
        dispatch(fetchProducts(params));
    }, [dispatch, filters, page]);

    // Update filters when URL params change
    useEffect(() => {
        setFilters({
            category: searchParams.get('category') || '',
            min_price: searchParams.get('min_price') || '',
            max_price: searchParams.get('max_price') || '',
            size: searchParams.get('size') || '',
            sort: searchParams.get('sort') || '-created_at',
            search: searchParams.get('search') || '',
            new_arrivals: searchParams.get('new_arrivals') || '',
            top_selling: searchParams.get('top_selling') || '',
        });
        setPage(1);
    }, [searchParams]);

    const categories = [
        { value: '', label: 'All' },
        { value: 'casual', label: 'Casual' },
        { value: 'formal', label: 'Formal' },
        { value: 'party', label: 'Party' },
        { value: 'gym', label: 'Gym' },
    ];

    const sizes = ['S', 'M', 'L', 'XL'];

    const colors = [
        '#000000', '#FFFFFF', '#1A237E', '#E74C3C',
        '#F39C12', '#2ECC71', '#795548', '#8E44AD',
        '#3498DB', '#FFD700',
    ];

    const handleCategoryFilter = (cat) => {
        setFilters(prev => ({ ...prev, category: cat, new_arrivals: '', top_selling: '' }));
        setPage(1);
    };

    const handleSizeFilter = (s) => {
        setFilters(prev => ({ ...prev, size: prev.size === s ? '' : s }));
        setPage(1);
    };

    const getTitle = () => {
        if (filters.search) return `Search: "${filters.search}"`;
        if (filters.new_arrivals) return 'New Arrivals';
        if (filters.top_selling) return 'Top Selling';
        if (filters.category) return categories.find(c => c.value === filters.category)?.label || 'Products';
        return 'All Products';
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        let start = Math.max(1, page - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);
        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }
        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        return pages;
    };

    const SkeletonGrid = () => (
        <div className="listing-grid">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="product-card skeleton-card">
                    <div className="skeleton-box" style={{ width: '100%', height: '280px', borderRadius: '16px' }} />
                    <div style={{ padding: '12px 0' }}>
                        <div className="skeleton-box" style={{ width: '80%', height: '18px', marginBottom: '8px' }} />
                        <div className="skeleton-box" style={{ width: '50%', height: '14px', marginBottom: '8px' }} />
                        <div className="skeleton-box" style={{ width: '40%', height: '20px' }} />
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div className="listing-page">
            <div className="container">
                <div className="breadcrumb">
                    <a href="/">Home</a>
                    <FaChevronRight className="separator" />
                    <span>{getTitle()}</span>
                </div>

                <div className="listing-layout">
                    {/* Filter Sidebar */}
                    <aside className={`filter-sidebar ${showMobileFilters ? 'show' : ''}`}>
                        <div className="filter-header">
                            <h3>Filters</h3>
                            <FiSliders />
                        </div>

                        <div className="filter-section">
                            <ul className="filter-categories">
                                {categories.map(cat => (
                                    <li key={cat.value}>
                                        <button
                                            className={filters.category === cat.value ? 'active' : ''}
                                            onClick={() => handleCategoryFilter(cat.value)}
                                        >
                                            {cat.label}
                                            <FaChevronRight size={10} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="filter-section">
                            <h4>Price</h4>
                            <div className="price-range">
                                <input
                                    type="number"
                                    placeholder="Min"
                                    value={filters.min_price}
                                    onChange={(e) => setFilters(prev => ({ ...prev, min_price: e.target.value }))}
                                />
                                <span>—</span>
                                <input
                                    type="number"
                                    placeholder="Max"
                                    value={filters.max_price}
                                    onChange={(e) => setFilters(prev => ({ ...prev, max_price: e.target.value }))}
                                />
                            </div>
                            <button className="apply-filter-btn" onClick={() => setPage(1)}>Apply</button>
                        </div>

                        <div className="filter-section">
                            <h4>Colors</h4>
                            <div className="filter-colors">
                                {colors.map(color => (
                                    <div
                                        key={color}
                                        className="color-swatch"
                                        style={{ backgroundColor: color, border: color === '#FFFFFF' ? '1px solid #ddd' : 'none' }}
                                        title={color}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="filter-section">
                            <h4>Size</h4>
                            <div className="filter-sizes">
                                {sizes.map(s => (
                                    <button
                                        key={s}
                                        className={`size-btn ${filters.size === s ? 'active' : ''}`}
                                        onClick={() => handleSizeFilter(s)}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="filter-section">
                            <h4>Dress Style</h4>
                            <ul className="filter-categories">
                                {categories.slice(1).map(cat => (
                                    <li key={cat.value}>
                                        <button
                                            className={filters.category === cat.value ? 'active' : ''}
                                            onClick={() => handleCategoryFilter(cat.value)}
                                        >
                                            {cat.label}
                                            <FaChevronRight size={10} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>

                    <button className="mobile-filter-btn" onClick={() => setShowMobileFilters(!showMobileFilters)}>
                        <FiSliders /> Filters
                    </button>

                    <div>
                        <div className="listing-header">
                            <h2>{getTitle()}</h2>
                            <div className="listing-meta">
                                <span className="result-count">Showing {items.length} of {totalCount} products</span>
                                <select
                                    className="listing-sort"
                                    value={filters.sort}
                                    onChange={(e) => { setFilters(prev => ({ ...prev, sort: e.target.value })); setPage(1); }}
                                >
                                    <option value="-created_at">Most Recent</option>
                                    <option value="price">Price: Low to High</option>
                                    <option value="-price">Price: High to Low</option>
                                    <option value="-rating">Highest Rated</option>
                                    <option value="name">Name: A-Z</option>
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <SkeletonGrid />
                        ) : items.length > 0 ? (
                            <>
                                <div className="listing-grid">
                                    {items.map(product => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>
                                {totalPages > 1 && (
                                    <div className="pagination">
                                        <button
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                            className="pagination-arrow"
                                        >
                                            <FaChevronLeft /> Previous
                                        </button>
                                        {getPageNumbers().map(p => (
                                            <button
                                                key={p}
                                                className={`pagination-num ${page === p ? 'active' : ''}`}
                                                onClick={() => setPage(p)}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                        <button
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            disabled={page === totalPages}
                                            className="pagination-arrow"
                                        >
                                            Next <FaChevronRight />
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="empty-state">
                                <h2>No products found</h2>
                                <p>Try adjusting your filters or search query.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductListPage;
