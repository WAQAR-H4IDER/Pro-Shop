import { useState, useEffect } from 'react';
import { Table, Button, Badge, Alert } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { FaTrash, FaBalanceScale, FaShoppingCart, FaStar } from 'react-icons/fa';
import { useGetProductDetailsQuery } from '../slices/productsApiSlice';
import { addToCart } from '../slices/cartSlice';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';
import Meta from '../components/Meta';

const COMPARE_KEY = 'proshop_compare';
export const getCompareList = () =>
  JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]');
export const saveCompareList = (ids) =>
  localStorage.setItem(COMPARE_KEY, JSON.stringify(ids));
export const addToCompare = (id) => {
  const list = getCompareList();
  if (list.includes(id)) return false;
  if (list.length >= 3) return 'max';
  saveCompareList([...list, id]);
  return true;
};
export const removeFromCompare = (id) => {
  saveCompareList(getCompareList().filter((x) => x !== id));
};

const ProductColumn = ({ productId, onRemove }) => {
  const { data: product, isLoading, error } = useGetProductDetailsQuery(productId);
  const dispatch = useDispatch();

  if (isLoading) return <td><Loader /></td>;
  if (error || !product) return <td><span className='text-danger'>Not found</span></td>;

  const addToCartHandler = () => {
    if (product.countInStock === 0) return;
    dispatch(addToCart({ ...product, product: product._id, qty: 1 }));
    toast.success(`"${product.name}" added to cart!`);
  };

  return (
    <td className='compare-product-col'>
      <div className='compare-product-img-wrap'>
        <img src={product.image} alt={product.name} className='compare-product-img' />
        <button
          className='compare-remove-btn'
          onClick={() => onRemove(productId)}
          aria-label={`Remove ${product.name}`}
          title='Remove from comparison'
        >×</button>
      </div>
      <Link to={`/product/${product._id}`} className='compare-product-name'>
        {product.name}
      </Link>
      <div className='compare-product-brand text-muted'>{product.brand}</div>
      <Button
        variant={product.countInStock > 0 ? 'primary' : 'secondary'}
        size='sm'
        className='w-100 mt-2'
        disabled={product.countInStock === 0}
        onClick={addToCartHandler}
      >
        <FaShoppingCart className='me-1' />
        {product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
      </Button>
    </td>
  );
};

const SpecCell = ({ productId, spec }) => {
  const { data: product, isLoading } = useGetProductDetailsQuery(productId);
  if (isLoading) return <td><small className='text-muted'>Loading...</small></td>;
  if (!product) return <td>—</td>;
  const val = product[spec.key];
  return (
    <td className='compare-spec-cell'>
      {spec.render ? spec.render(val, product) : val ?? '—'}
    </td>
  );
};

const SPEC_ROWS = [
  {
    label: 'Price',
    key: 'price',
    render: (v) => <strong className='text-primary fs-5'>${v}</strong>,
  },
  {
    label: 'Rating',
    key: 'rating',
    render: (v, p) => (
      <span>
        <FaStar className='text-warning' /> {v}{' '}
        <small className='text-muted'>({p.numReviews} reviews)</small>
      </span>
    ),
  },
  { label: 'Category', key: 'category' },
  { label: 'Brand', key: 'brand' },
  {
    label: 'Availability',
    key: 'countInStock',
    render: (v) =>
      v > 0 ? (
        <Badge bg={v < 5 ? 'warning' : 'success'} text={v < 5 ? 'dark' : 'white'}>
          {v < 5 ? `Only ${v} left` : 'In Stock'}
        </Badge>
      ) : (
        <Badge bg='danger'>Out of Stock</Badge>
      ),
  },
  {
    label: 'Description',
    key: 'description',
    render: (v) => <small className='text-muted'>{v?.substring(0, 120)}...</small>,
  },
];

const CompareScreen = () => {
  const [compareIds, setCompareIds] = useState(getCompareList);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const newId = searchParams.get('add');
    if (newId) {
      setCompareIds((prev) => {
        if (prev.includes(newId) || prev.length >= 3) return prev;
        const updated = [...prev, newId];
        saveCompareList(updated);
        return updated;
      });
    }
  }, [searchParams]);

  const removeHandler = (id) => {
    const updated = compareIds.filter((x) => x !== id);
    setCompareIds(updated);
    saveCompareList(updated);
  };

  const clearAll = () => {
    setCompareIds([]);
    saveCompareList([]);
  };

  return (
    <>
      <Meta title='Compare Products | ProShop' />

      <div className='compare-header'>
        <div>
          <h1>
            <FaBalanceScale className='me-2 text-primary' />
            Compare Products
          </h1>
          <p className='text-muted mb-0'>
            Side-by-side comparison of up to 3 products
          </p>
        </div>
        <div className='d-flex gap-2'>
          <Button variant='outline-secondary' as={Link} to='/' size='sm'>
            ← Browse Products
          </Button>
          {compareIds.length > 0 && (
            <Button variant='outline-danger' size='sm' onClick={clearAll}>
              <FaTrash className='me-1' /> Clear All
            </Button>
          )}
        </div>
      </div>

      {compareIds.length === 0 ? (
        <Alert variant='info' className='compare-empty text-center py-5'>
          <FaBalanceScale size={48} className='d-block mx-auto mb-3 text-primary' />
          <h4>No products to compare yet</h4>
          <p>
            Browse products and click the <FaBalanceScale className='text-secondary' /> icon on any
            product card to add it here (up to 3).
          </p>
          <Button as={Link} to='/' variant='primary'>
            Start Browsing
          </Button>
        </Alert>
      ) : (
        <div className='compare-table-wrap'>
          <Table bordered responsive className='compare-table'>
            <thead>
              <tr>
                <th className='compare-label-col'>Product</th>
                {compareIds.map((id) => (
                  <ProductColumn key={id} productId={id} onRemove={removeHandler} />
                ))}
                {compareIds.length < 3 && (
                  <td className='compare-add-slot'>
                    <div className='compare-add-placeholder'>
                      <span className='compare-add-plus'>+</span>
                      <small>Add another product</small>
                      <Button as={Link} to='/' variant='outline-primary' size='sm' className='mt-2'>
                        Browse
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            </thead>
            <tbody>
              {SPEC_ROWS.map((row) => (
                <tr key={row.key}>
                  <th className='compare-label-col'>{row.label}</th>
                  {compareIds.map((id) => (
                    <SpecCell key={id} productId={id} spec={row} />
                  ))}
                  {compareIds.length < 3 && <td className='compare-empty-cell' />}
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </>
  );
};

export default CompareScreen;
