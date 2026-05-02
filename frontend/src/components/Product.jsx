import { Card, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FaHeart, FaRegHeart, FaTag, FaBalanceScale } from 'react-icons/fa';
import Rating from './Rating';
import {
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
} from '../slices/usersApiSlice';
import { addToCompare, removeFromCompare, getCompareList } from '../screens/CompareScreen';
import { useState } from 'react';

const Product = ({ product }) => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const { data: wishlist } = useGetWishlistQuery(undefined, { skip: !userInfo });
  const [addToWishlist, { isLoading: adding }] = useAddToWishlistMutation();
  const [removeFromWishlist, { isLoading: removing }] = useRemoveFromWishlistMutation();

  const [inCompare, setInCompare] = useState(() => getCompareList().includes(product._id));

  const isWishlisted = wishlist?.some((p) => p._id === product._id);

  const wishlistHandler = async (e) => {
    e.preventDefault();
    if (!userInfo) { toast.info('Sign in to save to wishlist'); return; }
    try {
      if (isWishlisted) {
        await removeFromWishlist(product._id).unwrap();
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product._id).unwrap();
        toast.success('Saved to wishlist ❤️');
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update wishlist');
    }
  };

  const compareHandler = (e) => {
    e.preventDefault();
    if (inCompare) {
      removeFromCompare(product._id);
      setInCompare(false);
      toast.info('Removed from comparison');
    } else {
      const result = addToCompare(product._id);
      if (result === 'max') {
        toast.warning('Max 3 products in comparison');
      } else if (result) {
        setInCompare(true);
        toast.success('Added to comparison — view at /compare');
      }
    }
  };

  const isNew = () => {
    const diff = (new Date() - new Date(product.createdAt)) / (1000 * 60 * 60 * 24);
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

        <div className='product-card-actions'>
          <button
            className={`product-action-icon ${isWishlisted ? 'product-action-icon--active-red' : ''}`}
            onClick={wishlistHandler}
            disabled={adding || removing}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            {isWishlisted ? <FaHeart /> : <FaRegHeart />}
          </button>

          <button
            className={`product-action-icon ${inCompare ? 'product-action-icon--active-blue' : ''}`}
            onClick={compareHandler}
            aria-label={inCompare ? 'Remove from compare' : 'Add to compare'}
            title={inCompare ? 'In comparison' : 'Compare'}
          >
            <FaBalanceScale />
          </button>
        </div>

        {isNew() && (
          <Badge bg='success' className='product-badge product-badge--new'>NEW</Badge>
        )}
        {product.countInStock === 0 && (
          <Badge bg='danger' className='product-badge product-badge--out'>SOLD OUT</Badge>
        )}
        {product.countInStock > 0 && product.countInStock < 5 && (
          <Badge bg='warning' text='dark' className='product-badge product-badge--low'>
            LOW STOCK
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
          <span className='text-muted mx-1'>·</span>
          <small className='text-muted'>{product.brand}</small>
        </div>

        <Card.Text as='div' className='mb-2'>
          <Rating
            value={product.rating}
            text={`${product.numReviews} review${product.numReviews !== 1 ? 's' : ''}`}
          />
        </Card.Text>

        {product.description && (
          <p className='product-description text-muted small mb-2'>
            {product.description.length > 75
              ? product.description.substring(0, 75) + '...'
              : product.description}
          </p>
        )}

        <div className='mt-auto d-flex align-items-center justify-content-between'>
          <span className='product-price-tag'>${product.price}</span>
          {inCompare && (
            <small
              className='text-primary text-decoration-underline'
              style={{ cursor: 'pointer', fontSize: '0.75rem' }}
              onClick={() => navigate('/compare')}
            >
              View Compare
            </small>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default Product;
