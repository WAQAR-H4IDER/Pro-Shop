import { Card, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Rating from './Rating';
import { FaTag } from 'react-icons/fa';

const Product = ({ product }) => {
  const isNew = () => {
    const createdAt = new Date(product.createdAt);
    const now = new Date();
    const diff = (now - createdAt) / (1000 * 60 * 60 * 24);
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
              <small className='text-danger ms-2'>Only {product.countInStock} left!</small>
            )}
          </Card.Text>
        </div>
      </Card.Body>
    </Card>
  );
};

export default Product;
