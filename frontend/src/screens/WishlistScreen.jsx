import { Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  FaHeart,
  FaTrash,
  FaShoppingCart,
  FaArrowLeft,
  FaHeartBroken,
} from 'react-icons/fa';
import {
  useGetWishlistQuery,
  useRemoveFromWishlistMutation,
  useClearWishlistMutation,
} from '../slices/usersApiSlice';
import { addToCart } from '../slices/cartSlice';
import { useDispatch } from 'react-redux';
import Loader from '../components/Loader';
import Rating from '../components/Rating';
import Meta from '../components/Meta';

const WishlistScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);

  const { data: wishlist, isLoading, error, refetch } = useGetWishlistQuery(
    undefined,
    { skip: !userInfo }
  );

  const [removeFromWishlist, { isLoading: removing }] =
    useRemoveFromWishlistMutation();
  const [clearWishlist, { isLoading: clearing }] = useClearWishlistMutation();

  const removeHandler = async (productId, productName) => {
    try {
      await removeFromWishlist(productId).unwrap();
      toast.success(`"${productName}" removed from wishlist`);
      refetch();
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const clearHandler = async () => {
    if (window.confirm('Clear your entire wishlist?')) {
      try {
        await clearWishlist().unwrap();
        toast.success('Wishlist cleared');
        refetch();
      } catch {
        toast.error('Failed to clear wishlist');
      }
    }
  };

  const moveToCartHandler = (product) => {
    dispatch(
      addToCart({
        ...product,
        product: product._id,
        qty: 1,
      })
    );
    toast.success(`"${product.name}" added to cart!`);
    navigate('/cart');
  };

  if (!userInfo) {
    return (
      <div className='wishlist-empty'>
        <FaHeart className='wishlist-empty-icon text-muted' />
        <h2>Sign In to View Your Wishlist</h2>
        <p>Save products you love and come back to them any time.</p>
        <Button as={Link} to='/login' variant='primary' size='lg'>
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <>
      <Meta title='My Wishlist | ProShop' />

      <div className='wishlist-header'>
        <div>
          <h1>
            <FaHeart className='text-danger me-2' />
            My Wishlist
            {wishlist?.length > 0 && (
              <Badge bg='danger' className='ms-2 fs-6'>
                {wishlist.length}
              </Badge>
            )}
          </h1>
          <p className='text-muted mb-0'>Products you've saved for later</p>
        </div>
        <div className='d-flex gap-2'>
          <Button
            variant='outline-secondary'
            as={Link}
            to='/'
            size='sm'
          >
            <FaArrowLeft className='me-1' />
            Continue Shopping
          </Button>
          {wishlist?.length > 0 && (
            <Button
              variant='outline-danger'
              size='sm'
              onClick={clearHandler}
              disabled={clearing}
            >
              <FaTrash className='me-1' />
              Clear All
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Alert variant='danger'>
          {error?.data?.message || 'Failed to load wishlist'}
        </Alert>
      ) : wishlist?.length === 0 ? (
        <div className='wishlist-empty'>
          <FaHeartBroken className='wishlist-empty-icon' />
          <h2>Your Wishlist is Empty</h2>
          <p>
            Browse our products and click the{' '}
            <FaHeart className='text-danger' /> heart icon to save items here.
          </p>
          <Button as={Link} to='/' variant='primary' size='lg'>
            <FaShoppingCart className='me-2' />
            Start Shopping
          </Button>
        </div>
      ) : (
        <>
          <Row className='g-3 mt-1'>
            {wishlist.map((product) => (
              <Col key={product._id} xs={12} sm={6} lg={4} xl={3}>
                <Card className='wishlist-card h-100'>
                  <div className='wishlist-card-img-wrap'>
                    <Link to={`/product/${product._id}`}>
                      <Card.Img
                        src={product.image}
                        alt={product.name}
                        className='wishlist-card-img'
                        loading='lazy'
                      />
                    </Link>
                    <button
                      className='wishlist-remove-btn'
                      onClick={() => removeHandler(product._id, product.name)}
                      disabled={removing}
                      aria-label={`Remove ${product.name} from wishlist`}
                      title='Remove from wishlist'
                    >
                      <FaHeart />
                    </button>
                    {product.countInStock === 0 && (
                      <Badge bg='danger' className='wishlist-out-badge'>
                        Out of Stock
                      </Badge>
                    )}
                  </div>

                  <Card.Body className='d-flex flex-column'>
                    <Link
                      to={`/product/${product._id}`}
                      className='wishlist-product-name'
                    >
                      <Card.Title as='div' className='wishlist-title'>
                        {product.name}
                      </Card.Title>
                    </Link>

                    <small className='text-muted mb-1'>{product.category}</small>

                    <div className='mb-2'>
                      <Rating
                        value={product.rating}
                        text={`${product.numReviews} reviews`}
                      />
                    </div>

                    {product.description && (
                      <p className='text-muted small mb-2' style={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
                        {product.description.length > 70
                          ? product.description.substring(0, 70) + '...'
                          : product.description}
                      </p>
                    )}

                    <div className='mt-auto'>
                      <div className='d-flex align-items-center justify-content-between mb-2'>
                        <span className='wishlist-price'>${product.price}</span>
                        {product.countInStock > 0 && product.countInStock < 5 && (
                          <small className='text-danger'>
                            Only {product.countInStock} left!
                          </small>
                        )}
                      </div>

                      <Button
                        variant={product.countInStock > 0 ? 'primary' : 'secondary'}
                        size='sm'
                        className='w-100'
                        disabled={product.countInStock === 0}
                        onClick={() => moveToCartHandler(product)}
                        aria-label={`Add ${product.name} to cart`}
                      >
                        <FaShoppingCart className='me-2' />
                        {product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          <div className='wishlist-footer-bar'>
            <span>
              <strong>{wishlist.length}</strong> item
              {wishlist.length !== 1 ? 's' : ''} saved
            </span>
            <Button
              variant='primary'
              size='lg'
              as={Link}
              to='/'
            >
              <FaShoppingCart className='me-2' />
              Continue Shopping
            </Button>
          </div>
        </>
      )}
    </>
  );
};

export default WishlistScreen;
