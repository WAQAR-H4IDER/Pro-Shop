import { Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FaHeart, FaRegHeart, FaTag } from 'react-icons/fa';
import Rating from './Rating';
import {
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
} from '../slices/usersApiSlice';

const Product = ({ product }) => {
  const { userInfo } = useSelector((state) => state.auth);

  const { data: wishlist } = useGetWishlistQuery(undefined, {
    skip: !userInfo,
  });

  const [addToWishlist, { isLoading: adding }] = useAddToWishlistMutation();
  const [removeFromWishlist, { isLoading: removing }] =
    useRemoveFromWishlistMutation();

  const isWishlisted = wishlist?.some((p) => p._id === product._id);

  const wishlistHandler = async (e) => {
    e.preventDefault();
    if (!userInfo) {
      toast.info('Please sign in to save items to your wishlist');
      return;
    }
    try {
      if (isWishlisted) {
        await removeFromWishlist(product._id).unwrap();
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product._id).unwrap();
        toast.success('Added to wishlist ❤️');
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update wishlist');
    }
  };

  const isNew = () => {
    const diff =
      (new Date() - new Date(product.createdAt)) / (1000 * 60 * 60 * 24);
    return diff < 30;
  };

  return (
    <Card className='product-card my-3 h-100' role='article' aria-label={product.name}>
      <div className='product-img-wrap'>
        <Link to={`/product/${product._id}`} tabIndex={-1} aria-hidden='true'>
          <Card.Img
            src={product.image}
            variant='top'
            className='product-img'
            alt={product.name}
            loading='lazy'
          />
        </Link>

        <button
          className={`wishlist-heart-btn ${isWishlisted ? 'wishlist-heart-btn--active' : ''}`}
          onClick={wishlistHandler}
          disabled={adding || removing}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          {isWishlisted ? <FaHeart /> : <FaRegHeart />}
        </button>

        {isNew() && (
          <Badge bg='success' className='product-badge product-badge--new'>
            NEW
          </Badge>
        )}
        {product.countInStock === 0 && (
          <Badge bg='danger' className='product-badge product-badge--out'>
            OUT OF STOCK
          </Badge>
        )}
      </div>

      <Card.Body className='d-flex flex-column'>
        <Link to={`/product/${product._id}`} className='product-name-link'>
          <Card.Title as='div' className='product-title'>
            <strong>{product.name}</strong>
          </Card.Title>
        </Link>

        <div className='d-flex align-items-center gap-1 mb-1'>
          <FaTag className='text-muted' size={11} />
          <small className='text-muted'>{product.category}</small>
        </div>

        <Card.Text as='div' className='mb-2'>
          <Rating
            value={product.rating}
            text={`${product.numReviews} review${product.numReviews !== 1 ? 's' : ''}`}
          />
        </Card.Text>

        {product.description && (
          <p className='product-description text-muted small mb-2'>
            {product.description.length > 80
              ? product.description.substring(0, 80) + '...'
              : product.description}
          </p>
        )}

        <div className='mt-auto'>
          <Card.Text as='div' className='product-price'>
            <strong>${product.price}</strong>
            {product.countInStock > 0 && product.countInStock < 5 && (
              <small className='text-danger ms-2'>
                Only {product.countInStock} left!
              </small>
            )}
          </Card.Text>
        </div>
      </Card.Body>
    </Card>
  );
};

export default Product;
