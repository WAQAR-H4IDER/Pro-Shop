import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Row, Col, ListGroup, Image, Form, Button, Card, Badge, InputGroup,
} from 'react-bootstrap';
import {
  FaTrash, FaShoppingCart, FaTag, FaArrowRight, FaLock, FaTruck,
} from 'react-icons/fa';
import { addToCart, removeFromCart } from '../slices/cartSlice';
import { toast } from 'react-toastify';

const COUPONS = {
  SAVE10: { discount: 0.10, label: '10% off' },
  SAVE20: { discount: 0.20, label: '20% off' },
  FREESHIP: { discount: 0, freeShipping: true, label: 'Free Shipping' },
  PROSHOP15: { discount: 0.15, label: '15% off' },
};

const CartScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const cart = useSelector((state) => state.cart);
  const { cartItems } = cart;

  const addToCartHandler = (product, qty) => {
    dispatch(addToCart({ ...product, qty }));
  };

  const removeFromCartHandler = (id) => {
    dispatch(removeFromCart(id));
    toast.info('Item removed from cart');
  };

  const applyCouponHandler = () => {
    const code = couponInput.trim().toUpperCase();
    if (COUPONS[code]) {
      setAppliedCoupon({ code, ...COUPONS[code] });
      setCouponError('');
      toast.success(`Coupon "${code}" applied — ${COUPONS[code].label}!`);
    } else {
      setCouponError('Invalid coupon code. Try SAVE10, SAVE20, PROSHOP15, or FREESHIP.');
      setAppliedCoupon(null);
    }
  };

  const removeCouponHandler = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    toast.info('Coupon removed');
  };

  const checkoutHandler = () => {
    navigate('/login?redirect=/shipping');
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);
  const discount = appliedCoupon ? subtotal * (appliedCoupon.discount || 0) : 0;
  const shipping = subtotal > 100 || appliedCoupon?.freeShipping ? 0 : 9.99;
  const total = subtotal - discount + shipping;
  const totalQty = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <>
      <div className='cart-header'>
        <h1><FaShoppingCart className='me-2' />Shopping Cart</h1>
        {cartItems.length > 0 && (
          <Badge bg='primary' pill className='fs-6'>{totalQty} item{totalQty !== 1 ? 's' : ''}</Badge>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className='cart-empty'>
          <FaShoppingCart className='cart-empty-icon' />
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <Button as={Link} to='/' variant='primary' size='lg'>
            Start Shopping
          </Button>
        </div>
      ) : (
        <Row className='g-4'>
          {/* Cart items */}
          <Col lg={8}>
            <ListGroup variant='flush' className='cart-items-list'>
              {cartItems.map((item) => (
                <ListGroup.Item key={item._id} className='cart-item'>
                  <Row className='align-items-center g-2'>
                    <Col xs={3} sm={2}>
                      <Image
                        src={item.image}
                        alt={item.name}
                        fluid
                        rounded
                        className='cart-item-img'
                      />
                    </Col>
                    <Col xs={9} sm={4}>
                      <Link to={`/product/${item._id}`} className='cart-item-name'>
                        {item.name}
                      </Link>
                      <div className='text-muted small'>{item.category}</div>
                    </Col>
                    <Col xs={4} sm={2} className='cart-item-price'>
                      ${item.price}
                    </Col>
                    <Col xs={5} sm={2}>
                      <Form.Select
                        value={item.qty}
                        size='sm'
                        onChange={(e) => addToCartHandler(item, Number(e.target.value))}
                        aria-label={`Quantity for ${item.name}`}
                      >
                        {[...Array(Math.min(item.countInStock, 10)).keys()].map((x) => (
                          <option key={x + 1} value={x + 1}>{x + 1}</option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col xs={3} sm={1}>
                      <div className='cart-item-subtotal'>
                        ${(item.qty * item.price).toFixed(2)}
                      </div>
                    </Col>
                    <Col xs={12} sm={1} className='text-end'>
                      <Button
                        variant='outline-danger'
                        size='sm'
                        onClick={() => removeFromCartHandler(item._id)}
                        aria-label={`Remove ${item.name}`}
                        className='cart-remove-btn'
                      >
                        <FaTrash />
                      </Button>
                    </Col>
                  </Row>
                </ListGroup.Item>
              ))}
            </ListGroup>

            {/* Coupon code */}
            <div className='coupon-section'>
              <h5><FaTag className='me-2 text-primary' />Coupon Code</h5>
              {appliedCoupon ? (
                <div className='coupon-applied'>
                  <span>
                    ✅ <strong>{appliedCoupon.code}</strong> — {appliedCoupon.label} applied!
                  </span>
                  <Button variant='link' size='sm' onClick={removeCouponHandler} className='text-danger'>
                    Remove
                  </Button>
                </div>
              ) : (
                <>
                  <InputGroup className='coupon-input-group'>
                    <Form.Control
                      placeholder='Enter coupon code (e.g. SAVE10)'
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && applyCouponHandler()}
                      aria-label='Coupon code'
                    />
                    <Button variant='outline-primary' onClick={applyCouponHandler}>
                      Apply
                    </Button>
                  </InputGroup>
                  {couponError && (
                    <div className='text-danger small mt-1'>{couponError}</div>
                  )}
                  <small className='text-muted mt-1 d-block'>
                    Try: SAVE10, SAVE20, PROSHOP15, FREESHIP
                  </small>
                </>
              )}
            </div>
          </Col>

          {/* Order summary */}
          <Col lg={4}>
            <Card className='order-summary-card'>
              <Card.Header className='order-summary-header'>
                Order Summary
              </Card.Header>
              <Card.Body>
                <ListGroup variant='flush'>
                  <ListGroup.Item className='d-flex justify-content-between'>
                    <span>Subtotal ({totalQty} item{totalQty !== 1 ? 's' : ''})</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </ListGroup.Item>

                  {discount > 0 && (
                    <ListGroup.Item className='d-flex justify-content-between text-success'>
                      <span>Discount ({appliedCoupon.code})</span>
                      <span>−${discount.toFixed(2)}</span>
                    </ListGroup.Item>
                  )}

                  <ListGroup.Item className='d-flex justify-content-between'>
                    <span>
                      Shipping
                      {shipping === 0 && (
                        <Badge bg='success' className='ms-2' style={{ fontSize: '0.65rem' }}>FREE</Badge>
                      )}
                    </span>
                    <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                  </ListGroup.Item>

                  {shipping > 0 && (
                    <ListGroup.Item>
                      <small className='text-muted'>
                        <FaTruck className='me-1' />
                        Add ${(100 - subtotal + discount).toFixed(2)} more for free shipping
                      </small>
                    </ListGroup.Item>
                  )}

                  <ListGroup.Item className='d-flex justify-content-between fw-bold fs-5'>
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </ListGroup.Item>

                  <ListGroup.Item>
                    <Button
                      variant='warning'
                      size='lg'
                      className='w-100 fw-bold'
                      onClick={checkoutHandler}
                    >
                      <FaLock className='me-2' />
                      Proceed to Checkout
                      <FaArrowRight className='ms-2' />
                    </Button>
                  </ListGroup.Item>

                  <ListGroup.Item>
                    <Button variant='outline-secondary' size='sm' className='w-100' as={Link} to='/'>
                      ← Continue Shopping
                    </Button>
                  </ListGroup.Item>
                </ListGroup>

                <div className='cart-secure-badges mt-3'>
                  <small className='text-muted d-block text-center'>
                    <FaLock className='me-1' /> Secure 256-bit SSL encrypted checkout
                  </small>
                  <div className='text-center mt-2' style={{ fontSize: '1.4rem' }}>
                    💳 🅿️ 🔐
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </>
  );
};

export default CartScreen;
