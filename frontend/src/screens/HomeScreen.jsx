import { Row, Col, Button, Badge, Container } from 'react-bootstrap';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { useGetProductsQuery, useGetProductCategoriesQuery } from '../slices/productsApiSlice';
import Product from '../components/Product';
import Loader from '../components/Loader';
import Message from '../components/Message';
import Paginate from '../components/Paginate';
import ProductCarousel from '../components/ProductCarousel';
import Meta from '../components/Meta';
import MapComponent from '../components/MapComponent';
import { FaShoppingBag, FaStar, FaHeadset } from 'react-icons/fa';

const CATEGORY_ICONS = {
  Electronics: '💻',
  Computers: '🖥️',
  Accessories: '🎧',
  Phones: '📱',
  Cameras: '📷',
  Gaming: '🎮',
  Default: '🛒',
};

const HomeScreen = () => {
  const { pageNumber, keyword: urlKeyword } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const sp = new URLSearchParams(location.search);
  const keyword = urlKeyword || sp.get('keyword') || '';
  const category = sp.get('category') || '';

  const { data, isLoading, error } = useGetProductsQuery({
    keyword,
    pageNumber,
    category,
  });

  const { data: categories } = useGetProductCategoriesQuery();

  const isFiltering = keyword || category;

  const handleCategory = (cat) => {
    if (cat === category) {
      navigate('/');
    } else {
      navigate(`/?category=${encodeURIComponent(cat)}`);
    }
  };

  return (
    <>
      <Meta />

      {!isFiltering && (
        <>
          <section className='hero-section' aria-label='Welcome banner'>
            <div className='hero-content'>
              <Badge bg='warning' text='dark' className='hero-badge mb-3'>
                🔥 New Arrivals Every Week
              </Badge>
              <h1 className='hero-title'>
                Discover Premium<br />
                <span className='hero-highlight'>Electronics & Gadgets</span>
              </h1>
              <p className='hero-subtitle'>
                Shop the latest tech at unbeatable prices. Free shipping on orders
                over $100. 30-day hassle-free returns.
              </p>
              <div className='hero-actions'>
                <Button
                  as={Link}
                  to='/?category=Electronics'
                  variant='warning'
                  size='lg'
                  className='hero-btn-primary me-3'
                >
                  <FaShoppingBag className='me-2' />
                  Shop Now
                </Button>
                <Button
                  as={Link}
                  to='/feedback'
                  variant='outline-light'
                  size='lg'
                >
                  <FaHeadset className='me-2' />
                  Get Support
                </Button>
              </div>
              <div className='hero-stats'>
                <div className='hero-stat'>
                  <strong>10,000+</strong>
                  <span>Products</span>
                </div>
                <div className='hero-stat'>
                  <strong>50,000+</strong>
                  <span>Happy Customers</span>
                </div>
                <div className='hero-stat'>
                  <strong>4.8 <FaStar size={14} /></strong>
                  <span>Avg Rating</span>
                </div>
              </div>
            </div>
          </section>

          <div className='carousel-section'>
            <ProductCarousel />
          </div>

          {categories && categories.length > 0 && (
            <section className='categories-section' aria-label='Product categories'>
              <Container>
                <div className='section-header'>
                  <h2>Shop by Category</h2>
                  <p>Find exactly what you're looking for</p>
                </div>
                <div className='category-grid'>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className={`category-card ${category === cat ? 'category-card--active' : ''}`}
                      onClick={() => handleCategory(cat)}
                      aria-pressed={category === cat}
                      aria-label={`Filter by ${cat}`}
                    >
                      <span className='category-icon'>
                        {CATEGORY_ICONS[cat] || CATEGORY_ICONS.Default}
                      </span>
                      <span className='category-name'>{cat}</span>
                    </button>
                  ))}
                </div>
              </Container>
            </section>
          )}
        </>
      )}

      <main id='main-content'>
        <Container>
          {isFiltering && (
            <div className='filter-bar'>
              {keyword && (
                <span className='filter-tag'>
                  Search: <strong>"{keyword}"</strong>
                </span>
              )}
              {category && (
                <span className='filter-tag'>
                  Category: <strong>{category}</strong>
                </span>
              )}
              <Button
                variant='outline-secondary'
                size='sm'
                as={Link}
                to='/'
                className='ms-2'
              >
                ✕ Clear Filters
              </Button>
            </div>
          )}

          {isLoading ? (
            <Loader />
          ) : error ? (
            <Message variant='danger'>
              {error?.data?.message || error.error}
            </Message>
          ) : (
            <>
              <div className='products-section-header'>
                <h2 className='products-heading'>
                  {category
                    ? `${CATEGORY_ICONS[category] || '🛒'} ${category}`
                    : keyword
                    ? `Results for "${keyword}"`
                    : '⭐ Latest Products'}
                </h2>
                {data?.products?.length > 0 && (
                  <span className='text-muted small'>
                    {data.products.length} product
                    {data.products.length !== 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {data?.products?.length === 0 ? (
                <Message>
                  No products found.{' '}
                  <Link to='/'>Browse all products</Link>
                </Message>
              ) : (
                <Row className='g-4'>
                      {data.products.map((product) => (
                    <Col
                      key={product._id}
                      xs={12}
                      sm={6}
                      lg={4}
                      xl={3}
                      className='d-flex'
                      >
                    <Product product={product} />
                    </Col>
                  ))}
                </Row>
              )}

              <Paginate
                pages={data?.pages}
                page={data?.page}
                keyword={keyword}
              />
            </>
          )}
        </Container>

        {!isFiltering && (
          <>
            <section className='features-strip' aria-label='Store features'>
              <Container>
                <Row className='g-3'>
                  {[
                    { icon: '🚚', title: 'Free Shipping', desc: 'Orders over $100' },
                    { icon: '🔄', title: 'Easy Returns', desc: '30-day policy' },
                    { icon: '🔒', title: 'Secure Payment', desc: 'SSL encrypted' },
                    { icon: '🎁', title: 'Gift Wrapping', desc: 'Available on request' },
                    { icon: '⭐', title: 'Top Rated', desc: '4.8 star avg' },
                    { icon: '🌍', title: 'Ship Worldwide', desc: 'Over 50 countries' },
                  ].map(({ icon, title, desc }) => (
                    <Col xs={6} md={4} lg={2} key={title}>
                      <div className='feature-item text-center'>
                        <div className='feature-icon'>{icon}</div>
                        <div className='feature-title'>{title}</div>
                        <div className='feature-desc'>{desc}</div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Container>
            </section>

            <section className='map-section' aria-label='Store locations'>
              <Container>
                <div className='section-header'>
                  <h2>Find a Store Near You</h2>
                  <p>
                    Visit one of our physical locations for a hands-on experience
                  </p>
                </div>
                <MapComponent />
              </Container>
            </section>
          </>
        )}
      </main>
    </>
  );
};

export default HomeScreen;
