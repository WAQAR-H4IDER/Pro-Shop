import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Row, Col, Image, ListGroup, Card, Button, Form, Badge, Tab, Tabs,
} from 'react-bootstrap';
import { toast } from 'react-toastify';
import {
  FaShoppingCart, FaHeart, FaRegHeart, FaBalanceScale, FaStar,
  FaRegStar, FaCheckCircle, FaTimesCircle, FaTruck, FaUndo, FaShieldAlt,
} from 'react-icons/fa';
import {
  useGetProductDetailsQuery,
  useGetProductsQuery,
  useCreateReviewMutation,
} from '../slices/productsApiSlice';
import {
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
} from '../slices/usersApiSlice';
import Rating from '../components/Rating';
import Loader from '../components/Loader';
import Message from '../components/Message';
import Meta from '../components/Meta';
import Product from '../components/Product';
import { addToCart } from '../slices/cartSlice';
import { addToCompare, removeFromCompare, getCompareList } from './CompareScreen';

const StarPicker = ({ value, onChange }) => (
  <div className='star-picker' role='group' aria-label='Select rating'>
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type='button'
        className={`star-pick-btn ${value >= n ? 'active' : ''}`}
        onClick={() => onChange(n)}
        aria-label={`${n} star${n > 1 ? 's' : ''}`}
      >
        {value >= n ? <FaStar /> : <FaRegStar />}
      </button>
    ))}
  </div>
);

const ProductScreen = () => {
  const { id: productId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [inCompare, setInCompare] = useState(() =>
    getCompareList().includes(productId)
  );
  const [activeImg, setActiveImg] = useState(0);

  const { data: product, isLoading, refetch, error } = useGetProductDetailsQuery(productId);
  const { userInfo } = useSelector((state) => state.auth);

  const { data: wishlist } = useGetWishlistQuery(undefined, { skip: !userInfo });
  const [addToWishlist, { isLoading: adding }] = useAddToWishlistMutation();
  const [removeFromWishlist, { isLoading: removing }] = useRemoveFromWishlistMutation();

  const { data: relatedData } = useGetProductsQuery(
    { category: product?.category, pageNumber: 1 },
    { skip: !product?.category }
  );

  const [createReview, { isLoading: loadingReview }] = useCreateReviewMutation();

  const isWishlisted = wishlist?.some((p) => p._id === productId);
  const relatedProducts = relatedData?.products?.filter((p) => p._id !== productId).slice(0, 4);

  const addToCartHandler = () => {
    dispatch(addToCart({ ...product, qty }));
    toast.success(`"${product.name}" added to cart!`);
    navigate('/cart');
  };

  const wishlistHandler = async () => {
    if (!userInfo) { toast.info('Please sign in to save to wishlist'); return; }
    try {
      if (isWishlisted) {
        await removeFromWishlist(productId).unwrap();
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(productId).unwrap();
        toast.success('Saved to wishlist ❤️');
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update wishlist');
    }
  };

  const compareHandler = () => {
    if (inCompare) {
      removeFromCompare(productId);
      setInCompare(false);
      toast.info('Removed from comparison');
    } else {
      const result = addToCompare(productId);
      if (result === 'max') {
        toast.warning('You can only compare up to 3 products');
      } else if (result) {
        setInCompare(true);
        toast.success('Added to comparison');
      }
    }
  };

  const submitReviewHandler = async (e) => {
    e.preventDefault();
    if (!rating) { toast.warning('Please select a star rating'); return; }
    try {
      await createReview({ productId, rating, comment }).unwrap();
      refetch();
      toast.success('Review submitted!');
      setRating(0);
      setComment('');
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  const images = product ? [product.image, product.image, product.image] : [];

  return (
    <>
      <Link className='btn btn-light my-3' to='/'>← Back to Products</Link>

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>{error?.data?.message || error.error}</Message>
      ) : (
        <>
          <Meta title={product.name} description={product.description} />

          {/* ── Main product section ── */}
          <Row className='product-detail-row g-4'>
            {/* Image column */}
            <Col md={5}>
              <div className='product-detail-img-wrap'>
                <Image
                  src={images[activeImg]}
                  alt={product.name}
                  fluid
                  className='product-detail-main-img'
                />
                {product.countInStock === 0 && (
                  <Badge bg='danger' className='product-detail-oos-badge'>Out of Stock</Badge>
                )}
              </div>
              <div className='product-thumbnails'>
                {images.map((img, i) => (
                  <button
                    key={i}
                    className={`product-thumb ${activeImg === i ? 'product-thumb--active' : ''}`}
                    onClick={() => setActiveImg(i)}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={img} alt={`View ${i + 1}`} />
                  </button>
                ))}
              </div>
            </Col>

            {/* Info column */}
            <Col md={4}>
              <div className='product-detail-info'>
                <Badge bg='secondary' className='mb-2'>{product.category}</Badge>
                <h1 className='product-detail-name'>{product.name}</h1>
                <div className='product-detail-brand'>by <strong>{product.brand}</strong></div>

                <div className='product-detail-rating'>
                  <Rating value={product.rating} />
                  <span className='product-detail-reviews'>
                    {product.numReviews} review{product.numReviews !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className='product-detail-price'>${product.price}</div>

                <p className='product-detail-description'>{product.description}</p>

                <div className='product-detail-badges'>
                  <span className='product-detail-badge'>
                    <FaTruck className='me-1 text-success' /> Free shipping over $100
                  </span>
                  <span className='product-detail-badge'>
                    <FaUndo className='me-1 text-primary' /> 30-day returns
                  </span>
                  <span className='product-detail-badge'>
                    <FaShieldAlt className='me-1 text-warning' /> 1-year warranty
                  </span>
                </div>

                <div className='d-flex gap-2 mt-3'>
                  <Button
                    variant={isWishlisted ? 'danger' : 'outline-danger'}
                    onClick={wishlistHandler}
                    disabled={adding || removing}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className='product-action-btn'
                  >
                    {isWishlisted ? <FaHeart /> : <FaRegHeart />}
                    <span className='ms-2 d-none d-sm-inline'>
                      {isWishlisted ? 'Wishlisted' : 'Wishlist'}
                    </span>
                  </Button>

                  <Button
                    variant={inCompare ? 'success' : 'outline-secondary'}
                    onClick={compareHandler}
                    className='product-action-btn'
                    as={inCompare ? Link : undefined}
                    to={inCompare ? '/compare' : undefined}
                  >
                    <FaBalanceScale />
                    <span className='ms-2 d-none d-sm-inline'>
                      {inCompare ? 'In Compare' : 'Compare'}
                    </span>
                  </Button>
                </div>
              </div>
            </Col>

            {/* Buy box */}
            <Col md={3}>
              <Card className='product-buy-box'>
                <Card.Body>
                  <div className='buy-box-price'>${product.price}</div>
                  <div className='buy-box-status mb-3'>
                    {product.countInStock > 0 ? (
                      <span className='text-success'>
                        <FaCheckCircle className='me-1' />
                        {product.countInStock < 5
                          ? `Only ${product.countInStock} left in stock!`
                          : 'In Stock'}
                      </span>
                    ) : (
                      <span className='text-danger'>
                        <FaTimesCircle className='me-1' /> Out of Stock
                      </span>
                    )}
                  </div>

                  {product.countInStock > 0 && (
                    <Form.Group className='mb-3'>
                      <Form.Label className='fw-semibold'>Quantity</Form.Label>
                      <Form.Select
                        value={qty}
                        onChange={(e) => setQty(Number(e.target.value))}
                        aria-label='Select quantity'
                      >
                        {[...Array(Math.min(product.countInStock, 10)).keys()].map((x) => (
                          <option key={x + 1} value={x + 1}>{x + 1}</option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  )}

                  <Button
                    variant='warning'
                    size='lg'
                    className='w-100 fw-bold'
                    disabled={product.countInStock === 0}
                    onClick={addToCartHandler}
                  >
                    <FaShoppingCart className='me-2' />
                    {product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
                  </Button>

                  <div className='buy-box-meta mt-3'>
                    <small className='text-muted d-block'>✓ Ships within 1–2 business days</small>
                    <small className='text-muted d-block'>✓ Free 30-day returns</small>
                    <small className='text-muted d-block'>✓ Secure checkout</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* ── Tabs ── */}
          <div className='product-detail-tabs mt-4'>
            <Tabs defaultActiveKey='reviews' className='mb-3'>
              <Tab eventKey='reviews' title={`Reviews (${product.reviews.length})`}>
                <Row>
                  <Col md={6}>
                    {product.reviews.length === 0 ? (
                      <Message>No reviews yet. Be the first to review!</Message>
                    ) : (
                      <ListGroup variant='flush' className='review-list'>
                        {product.reviews.map((review) => (
                          <ListGroup.Item key={review._id} className='review-item'>
                            <div className='review-header'>
                              <strong>{review.name}</strong>
                              <span className='review-date'>
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <Rating value={review.rating} />
                            <p className='review-comment mt-1 mb-0'>{review.comment}</p>
                          </ListGroup.Item>
                        ))}
                      </ListGroup>
                    )}
                  </Col>
                  <Col md={6}>
                    <div className='write-review-box'>
                      <h4>Write a Review</h4>
                      {loadingReview && <Loader />}
                      {userInfo ? (
                        <Form onSubmit={submitReviewHandler}>
                          <Form.Group className='mb-3'>
                            <Form.Label>Your Rating</Form.Label>
                            <StarPicker value={rating} onChange={setRating} />
                          </Form.Group>
                          <Form.Group className='mb-3'>
                            <Form.Label>Your Review</Form.Label>
                            <Form.Control
                              as='textarea'
                              rows={4}
                              required
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              placeholder='Share your experience with this product...'
                            />
                          </Form.Group>
                          <Button type='submit' variant='primary' disabled={loadingReview}>
                            Submit Review
                          </Button>
                        </Form>
                      ) : (
                        <Message>
                          Please <Link to='/login'>sign in</Link> to write a review
                        </Message>
                      )}
                    </div>
                  </Col>
                </Row>
              </Tab>

              <Tab eventKey='specs' title='Specifications'>
                <ListGroup variant='flush' className='specs-list'>
                  {[
                    { label: 'Brand', value: product.brand },
                    { label: 'Category', value: product.category },
                    { label: 'Price', value: `$${product.price}` },
                    { label: 'Stock', value: product.countInStock > 0 ? `${product.countInStock} units` : 'Out of stock' },
                    { label: 'Rating', value: `${product.rating} / 5 (${product.numReviews} reviews)` },
                  ].map(({ label, value }) => (
                    <ListGroup.Item key={label} className='d-flex justify-content-between'>
                      <span className='fw-semibold text-muted'>{label}</span>
                      <span>{value}</span>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Tab>

              <Tab eventKey='shipping' title='Shipping & Returns'>
                <div className='shipping-info'>
                  <h5>🚚 Shipping Information</h5>
                  <ul>
                    <li>Standard Delivery: 5–7 business days (Free on orders over $100)</li>
                    <li>Express Delivery: 2–3 business days ($9.99)</li>
                    <li>Overnight Delivery: Next business day ($19.99)</li>
                    <li>International Shipping: Available to 50+ countries</li>
                  </ul>
                  <h5 className='mt-3'>🔄 Returns Policy</h5>
                  <ul>
                    <li>30-day hassle-free returns</li>
                    <li>Item must be in original packaging</li>
                    <li>Free return shipping for defective items</li>
                    <li>Refunds processed within 3–5 business days</li>
                  </ul>
                </div>
              </Tab>
            </Tabs>
          </div>

          {/* ── Related Products ── */}
          {relatedProducts?.length > 0 && (
            <div className='related-products-section mt-5'>
              <h3 className='section-title'>Related Products</h3>
              <Row>
                {relatedProducts.map((p) => (
                  <Col key={p._id} xs={12} sm={6} md={3}>
                    <Product product={p} />
                  </Col>
                ))}
              </Row>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default ProductScreen;
