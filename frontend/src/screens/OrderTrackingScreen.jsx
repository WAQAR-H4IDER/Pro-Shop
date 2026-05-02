import { useParams, Link } from 'react-router-dom';
import { Row, Col, Card, Badge, ListGroup, Button, ProgressBar } from 'react-bootstrap';
import {
  FaCheckCircle, FaCircle, FaBoxOpen, FaCreditCard, FaCog,
  FaTruck, FaMapMarkerAlt, FaHome, FaArrowLeft, FaClipboardList,
  FaShippingFast,
} from 'react-icons/fa';
import { useGetOrderDetailsQuery } from '../slices/ordersApiSlice';
import Loader from '../components/Loader';
import Message from '../components/Message';
import Meta from '../components/Meta';

const STAGES = [
  {
    key: 'placed',
    label: 'Order Placed',
    icon: FaBoxOpen,
    color: '#6366f1',
    description: 'We received your order',
  },
  {
    key: 'paid',
    label: 'Payment Confirmed',
    icon: FaCreditCard,
    color: '#0ea5e9',
    description: 'Payment verified successfully',
  },
  {
    key: 'confirmed',
    label: 'Processing',
    icon: FaCog,
    color: '#f59e0b',
    description: 'Preparing your items',
  },
  {
    key: 'shipped',
    label: 'Shipped',
    icon: FaTruck,
    color: '#10b981',
    description: 'On the way to you',
  },
  {
    key: 'outForDelivery',
    label: 'Out for Delivery',
    icon: FaShippingFast,
    color: '#f97316',
    description: 'Arriving today',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    icon: FaHome,
    color: '#22c55e',
    description: 'Successfully delivered',
  },
];

const getActiveStage = (order) => {
  if (order.isDelivered) return 5;
  if (order.isOutForDelivery) return 4;
  if (order.isShipped) return 3;
  if (order.isConfirmed || order.isPaid) return 2;
  if (order.isPaid) return 1;
  return 0;
};

const getStageCompleted = (order, key) => {
  switch (key) {
    case 'placed': return true;
    case 'paid': return order.isPaid;
    case 'confirmed': return order.isConfirmed || order.isPaid;
    case 'shipped': return order.isShipped;
    case 'outForDelivery': return order.isOutForDelivery;
    case 'delivered': return order.isDelivered;
    default: return false;
  }
};

const getStageDate = (order, key) => {
  switch (key) {
    case 'placed': return order.createdAt;
    case 'paid': return order.paidAt;
    case 'confirmed': return order.confirmedAt || order.paidAt;
    case 'shipped': return order.shippedAt;
    case 'outForDelivery': return order.outForDeliveryAt;
    case 'delivered': return order.deliveredAt;
    default: return null;
  }
};

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

const StatusBadge = ({ order }) => {
  if (order.isDelivered) return <Badge bg='success' className='fs-6 px-3 py-2'>Delivered ✓</Badge>;
  if (order.isOutForDelivery) return <Badge bg='warning' text='dark' className='fs-6 px-3 py-2'>Out for Delivery 🚚</Badge>;
  if (order.isShipped) return <Badge bg='info' className='fs-6 px-3 py-2'>Shipped 📦</Badge>;
  if (order.isConfirmed) return <Badge bg='primary' className='fs-6 px-3 py-2'>Processing ⚙️</Badge>;
  if (order.isPaid) return <Badge bg='secondary' className='fs-6 px-3 py-2'>Payment Confirmed ✓</Badge>;
  return <Badge bg='danger' className='fs-6 px-3 py-2'>Awaiting Payment</Badge>;
};

const OrderTrackingScreen = () => {
  const { id: orderId } = useParams();
  const { data: order, isLoading, error } = useGetOrderDetailsQuery(orderId);

  if (isLoading) return <Loader />;
  if (error) return <Message variant='danger'>{error?.data?.message || 'Order not found'}</Message>;

  const activeStage = getActiveStage(order);
  const progress = Math.round((activeStage / (STAGES.length - 1)) * 100);

  return (
    <>
      <Meta title={`Track Order #${orderId.slice(-8).toUpperCase()} | ProShop`} />

      <div className='tracking-header'>
        <Button variant='outline-secondary' size='sm' as={Link} to={`/order/${orderId}`}>
          <FaArrowLeft className='me-1' /> Order Details
        </Button>
        <Button variant='outline-secondary' size='sm' as={Link} to='/profile'>
          <FaClipboardList className='me-1' /> My Orders
        </Button>
      </div>

      <div className='tracking-hero'>
        <div className='tracking-hero-left'>
          <h1 className='tracking-title'>
            <FaMapMarkerAlt className='me-2 text-danger' />
            Order Tracking
          </h1>
          <p className='tracking-order-id'>
            Order #{orderId.slice(-10).toUpperCase()}
          </p>
          <StatusBadge order={order} />
        </div>
        <div className='tracking-hero-right'>
          {order.trackingNumber && (
            <div className='tracking-number-box'>
              <div className='tracking-number-label'>Tracking Number</div>
              <div className='tracking-number-value'>{order.trackingNumber}</div>
              <div className='tracking-carrier'>{order.carrier || 'ProShop Express'}</div>
            </div>
          )}
          {order.estimatedDelivery && !order.isDelivered && (
            <div className='tracking-eta-box'>
              <div className='tracking-eta-label'>Estimated Delivery</div>
              <div className='tracking-eta-value'>
                {new Date(order.estimatedDelivery).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            </div>
          )}
          {order.isDelivered && (
            <div className='tracking-delivered-box'>
              <div className='tracking-delivered-icon'>✅</div>
              <div className='tracking-delivered-label'>Delivered on</div>
              <div className='tracking-delivered-date'>
                {new Date(order.deliveredAt).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className='tracking-progress-wrap'>
        <div className='d-flex justify-content-between mb-1'>
          <small className='text-muted'>Order Placed</small>
          <small className='text-muted fw-bold'>{progress}% complete</small>
          <small className='text-muted'>Delivered</small>
        </div>
        <ProgressBar
          now={progress}
          variant={order.isDelivered ? 'success' : 'primary'}
          style={{ height: '10px', borderRadius: '8px' }}
          aria-label={`Order ${progress}% complete`}
        />
      </div>

      {/* Timeline */}
      <div className='tracking-timeline'>
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const completed = getStageCompleted(order, stage.key);
          const isActive = idx === activeStage;
          const stageDate = getStageDate(order, stage.key);

          return (
            <div
              key={stage.key}
              className={`tracking-step ${completed ? 'tracking-step--done' : ''} ${isActive ? 'tracking-step--active' : ''}`}
              aria-current={isActive ? 'step' : undefined}
            >
              {/* Connector line */}
              {idx < STAGES.length - 1 && (
                <div className={`tracking-connector ${completed ? 'tracking-connector--done' : ''}`} />
              )}

              {/* Icon circle */}
              <div
                className='tracking-icon-wrap'
                style={{ borderColor: completed || isActive ? stage.color : '#dee2e6' }}
              >
                {completed ? (
                  <FaCheckCircle style={{ color: stage.color }} className='tracking-icon tracking-icon--check' />
                ) : isActive ? (
                  <Icon style={{ color: stage.color }} className='tracking-icon tracking-icon--pulse' />
                ) : (
                  <FaCircle className='tracking-icon tracking-icon--pending' />
                )}
              </div>

              {/* Label */}
              <div className='tracking-step-info'>
                <div
                  className={`tracking-step-label ${completed ? 'tracking-step-label--done' : ''} ${isActive ? 'tracking-step-label--active' : ''}`}
                >
                  {stage.label}
                </div>
                <div className='tracking-step-desc'>{stage.description}</div>
                {completed && stageDate && (
                  <div className='tracking-step-date'>{fmtDate(stageDate)}</div>
                )}
                {isActive && !completed && (
                  <div className='tracking-step-in-progress'>In progress…</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Row className='g-4 mt-2'>
        {/* History log */}
        <Col md={6}>
          <Card className='tracking-history-card'>
            <Card.Header className='tracking-card-header'>
              📋 Status History
            </Card.Header>
            <ListGroup variant='flush'>
              {order.statusHistory && order.statusHistory.length > 0 ? (
                [...order.statusHistory].reverse().map((entry, i) => (
                  <ListGroup.Item key={i} className='tracking-history-item'>
                    <div className='tracking-history-status'>
                      <FaCheckCircle className='text-success me-2' />
                      <strong>{entry.status}</strong>
                    </div>
                    {entry.message && (
                      <div className='tracking-history-message'>{entry.message}</div>
                    )}
                    <div className='tracking-history-meta'>
                      {entry.location && (
                        <span>
                          <FaMapMarkerAlt className='me-1 text-muted' />
                          {entry.location}
                        </span>
                      )}
                      <span className='ms-2 text-muted'>{fmtDate(entry.timestamp)}</span>
                    </div>
                  </ListGroup.Item>
                ))
              ) : (
                <ListGroup.Item className='text-muted text-center py-4'>
                  No history entries yet
                </ListGroup.Item>
              )}
            </ListGroup>
          </Card>
        </Col>

        {/* Order summary */}
        <Col md={6}>
          <Card className='tracking-history-card'>
            <Card.Header className='tracking-card-header'>
              📦 Order Summary
            </Card.Header>
            <ListGroup variant='flush'>
              {order.orderItems.map((item, i) => (
                <ListGroup.Item key={i} className='tracking-order-item'>
                  <img src={item.image} alt={item.name} className='tracking-item-img' />
                  <div className='tracking-item-info'>
                    <Link to={`/product/${item.product}`} className='tracking-item-name'>
                      {item.name}
                    </Link>
                    <small className='text-muted'>Qty: {item.qty}</small>
                  </div>
                  <div className='tracking-item-price'>
                    ${(item.qty * item.price).toFixed(2)}
                  </div>
                </ListGroup.Item>
              ))}
              <ListGroup.Item className='d-flex justify-content-between fw-bold'>
                <span>Total</span>
                <span>${order.totalPrice}</span>
              </ListGroup.Item>
            </ListGroup>
          </Card>

          <Card className='tracking-history-card mt-3'>
            <Card.Header className='tracking-card-header'>🏠 Delivery Address</Card.Header>
            <Card.Body>
              <p className='mb-1'><strong>{order.user?.name}</strong></p>
              <p className='mb-1'>{order.shippingAddress.address}</p>
              <p className='mb-0'>
                {order.shippingAddress.city}, {order.shippingAddress.postalCode},{' '}
                {order.shippingAddress.country}
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default OrderTrackingScreen;
