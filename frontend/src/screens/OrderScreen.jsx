import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Row, Col, ListGroup, Image, Card, Button, Badge,
} from 'react-bootstrap';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  FaMapMarkerAlt, FaCreditCard, FaBoxOpen, FaTruck, FaCheckCircle,
  FaPrint, FaRoute,
} from 'react-icons/fa';
import Message from '../components/Message';
import Loader from '../components/Loader';
import Meta from '../components/Meta';
import {
  useDeliverOrderMutation,
  useGetOrderDetailsQuery,
  useGetPaypalClientIdQuery,
  usePayOrderMutation,
  useUpdateOrderStatusMutation,
} from '../slices/ordersApiSlice';

const STATUS_STEPS = [
  { key: 'placed',   label: 'Placed',   icon: FaBoxOpen,      check: () => true },
  { key: 'paid',     label: 'Paid',     icon: FaCreditCard,   check: (o) => o.isPaid },
  { key: 'shipped',  label: 'Shipped',  icon: FaTruck,        check: (o) => o.isShipped },
  { key: 'delivered',label: 'Delivered',icon: FaCheckCircle,  check: (o) => o.isDelivered },
];

const MiniTimeline = ({ order }) => (
  <div className='order-mini-timeline'>
    {STATUS_STEPS.map((step, i) => {
      const Icon = step.icon;
      const done = step.check(order);
      return (
        <div key={step.key} className={`order-mini-step ${done ? 'done' : ''}`}>
          <div className='order-mini-icon'>
            <Icon />
          </div>
          <span className='order-mini-label'>{step.label}</span>
          {i < STATUS_STEPS.length - 1 && (
            <div className={`order-mini-line ${done ? 'done' : ''}`} />
          )}
        </div>
      );
    })}
  </div>
);

const OrderScreen = () => {
  const { id: orderId } = useParams();
  const { data: order, refetch, isLoading, error } = useGetOrderDetailsQuery(orderId);
  const [payOrder, { isLoading: loadingPay }] = usePayOrderMutation();
  const [deliverOrder, { isLoading: loadingDeliver }] = useDeliverOrderMutation();
  const [updateStatus, { isLoading: loadingStatus }] = useUpdateOrderStatusMutation();
  const { userInfo } = useSelector((state) => state.auth);
  const [{ isPending }, paypalDispatch] = usePayPalScriptReducer();
  const { data: paypal, isLoading: loadingPayPal, error: errorPayPal } = useGetPaypalClientIdQuery();

  useEffect(() => {
    if (!errorPayPal && !loadingPayPal && paypal?.clientId) {
      const loadPaypalScript = async () => {
        paypalDispatch({
          type: 'resetOptions',
          value: { 'client-id': paypal.clientId, currency: 'USD' },
        });
        paypalDispatch({ type: 'setLoadingStatus', value: 'pending' });
      };
      if (order && !order.isPaid && !window.paypal) {
        loadPaypalScript();
      }
    }
  }, [errorPayPal, loadingPayPal, order, paypal, paypalDispatch]);

  const onApprove = (data, actions) =>
    actions.order.capture().then(async (details) => {
      try {
        await payOrder({ orderId, details });
        refetch();
        toast.success('Payment successful!');
      } catch (err) {
        toast.error(err?.data?.message || err.error);
      }
    });

  const onError = (err) => toast.error(err.message);

  const createOrder = (data, actions) =>
    actions.order
      .create({ purchase_units: [{ amount: { value: order.totalPrice } }] })
      .then((id) => id);

  const deliverHandler = async () => {
    try {
      await deliverOrder(orderId);
      refetch();
      toast.success('Order marked as delivered');
    } catch (err) {
      toast.error(err?.data?.message || 'Error updating order');
    }
  };

  const statusHandler = async (status) => {
    try {
      await updateStatus({ orderId, status }).unwrap();
      refetch();
      const labels = {
        confirmed: 'Order confirmed',
        shipped: 'Order marked as shipped',
        out_for_delivery: 'Order is out for delivery',
        delivered: 'Order marked as delivered',
      };
      toast.success(labels[status] || 'Status updated');
    } catch (err) {
      toast.error(err?.data?.message || 'Error updating status');
    }
  };

  if (isLoading) return <Loader />;
  if (error) return <Message variant='danger'>{error?.data?.message || error.error}</Message>;

  const currentStatus = order.isDelivered
    ? 'Delivered'
    : order.isOutForDelivery
    ? 'Out for Delivery'
    : order.isShipped
    ? 'Shipped'
    : order.isPaid
    ? 'Processing'
    : 'Awaiting Payment';

  return (
    <>
      <Meta title={`Order ${orderId.slice(-8).toUpperCase()} | ProShop`} />

      {/* Header */}
      <div className='order-screen-header'>
        <div>
          <h1 className='order-screen-title'>
            Order #{orderId.slice(-10).toUpperCase()}
          </h1>
          <p className='text-muted mb-0'>
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className='d-flex gap-2 flex-wrap'>
          <Button
            as={Link}
            to={`/order/${orderId}/track`}
            variant='primary'
            size='sm'
            className='d-flex align-items-center gap-2'
          >
            <FaRoute /> Track Order
          </Button>
          <Button
            variant='outline-secondary'
            size='sm'
            onClick={() => window.print()}
            className='d-flex align-items-center gap-2'
          >
            <FaPrint /> Print
          </Button>
        </div>
      </div>

      {/* Mini timeline */}
      <MiniTimeline order={order} />

      {/* Status banner */}
      <div className={`order-status-banner order-status-banner--${order.isDelivered ? 'success' : order.isShipped ? 'info' : order.isPaid ? 'primary' : 'warning'}`}>
        <strong>Status:</strong> {currentStatus}
        {order.trackingNumber && (
          <span className='ms-3'>
            | <strong>Tracking:</strong> {order.trackingNumber}
          </span>
        )}
        {order.estimatedDelivery && !order.isDelivered && (
          <span className='ms-3'>
            | <strong>Est. Delivery:</strong>{' '}
            {new Date(order.estimatedDelivery).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>

      <Row className='g-4'>
        <Col md={8}>
          <ListGroup variant='flush' className='order-detail-list'>

            {/* Shipping */}
            <ListGroup.Item className='order-detail-section'>
              <h4><FaMapMarkerAlt className='me-2 text-danger' />Shipping</h4>
              <p className='mb-1'><strong>{order.user.name}</strong></p>
              <p className='mb-1'>
                <a href={`mailto:${order.user.email}`} className='text-primary'>{order.user.email}</a>
              </p>
              <p className='mb-2'>
                {order.shippingAddress.address}, {order.shippingAddress.city}{' '}
                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              </p>
              {order.isDelivered ? (
                <Badge bg='success' className='p-2'>
                  ✓ Delivered on {new Date(order.deliveredAt).toLocaleDateString()}
                </Badge>
              ) : (
                <Badge bg='warning' text='dark' className='p-2'>Pending Delivery</Badge>
              )}
            </ListGroup.Item>

            {/* Payment */}
            <ListGroup.Item className='order-detail-section'>
              <h4><FaCreditCard className='me-2 text-primary' />Payment</h4>
              <p className='mb-2'>Method: <strong>{order.paymentMethod}</strong></p>
              {order.isPaid ? (
                <Badge bg='success' className='p-2'>
                  ✓ Paid on {new Date(order.paidAt).toLocaleDateString()}
                </Badge>
              ) : (
                <Badge bg='danger' className='p-2'>Not Paid</Badge>
              )}
            </ListGroup.Item>

            {/* Order items */}
            <ListGroup.Item className='order-detail-section'>
              <h4><FaBoxOpen className='me-2 text-warning' />Order Items</h4>
              {order.orderItems.length === 0 ? (
                <Message>Order is empty</Message>
              ) : (
                <ListGroup variant='flush'>
                  {order.orderItems.map((item, index) => (
                    <ListGroup.Item key={index} className='order-item-row'>
                      <Row className='align-items-center'>
                        <Col md={1} xs={2}>
                          <Image src={item.image} alt={item.name} fluid rounded className='order-item-img' />
                        </Col>
                        <Col xs={6}>
                          <Link to={`/product/${item.product}`} className='order-item-link'>
                            {item.name}
                          </Link>
                        </Col>
                        <Col md={4} xs={4} className='text-end'>
                          {item.qty} × ${item.price} ={' '}
                          <strong>${(item.qty * item.price).toFixed(2)}</strong>
                        </Col>
                      </Row>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </ListGroup.Item>

          </ListGroup>
        </Col>

        <Col md={4}>
          {/* Order summary */}
          <Card className='order-summary-card mb-3'>
            <Card.Header className='fw-bold'>Order Summary</Card.Header>
            <ListGroup variant='flush'>
              {[
                { label: 'Items', value: `$${order.itemsPrice}` },
                { label: 'Shipping', value: `$${order.shippingPrice}` },
                { label: 'Tax', value: `$${order.taxPrice}` },
              ].map(({ label, value }) => (
                <ListGroup.Item key={label} className='d-flex justify-content-between'>
                  <span>{label}</span><span>{value}</span>
                </ListGroup.Item>
              ))}
              <ListGroup.Item className='d-flex justify-content-between fw-bold fs-5'>
                <span>Total</span><span>${order.totalPrice}</span>
              </ListGroup.Item>

              {/* PayPal */}
              {!order.isPaid && (
                <ListGroup.Item>
                  {loadingPay && <Loader />}
                  {isPending ? <Loader /> : (
                    <PayPalButtons createOrder={createOrder} onApprove={onApprove} onError={onError} />
                  )}
                </ListGroup.Item>
              )}

              {/* Track order link */}
              <ListGroup.Item>
                <Button
                  as={Link}
                  to={`/order/${orderId}/track`}
                  variant='outline-primary'
                  className='w-100 d-flex align-items-center justify-content-center gap-2'
                >
                  <FaRoute /> Full Tracking View
                </Button>
              </ListGroup.Item>
            </ListGroup>
          </Card>

          {/* Admin status controls */}
          {userInfo?.isAdmin && (
            <Card className='order-admin-card'>
              <Card.Header className='fw-bold'>🛠️ Admin Controls</Card.Header>
              <Card.Body className='d-flex flex-column gap-2'>
                {(loadingDeliver || loadingStatus) && <Loader />}

                {order.isPaid && !order.isConfirmed && (
                  <Button
                    variant='outline-primary'
                    size='sm'
                    onClick={() => statusHandler('confirmed')}
                    disabled={loadingStatus}
                  >
                    ✓ Mark as Confirmed
                  </Button>
                )}
                {order.isPaid && !order.isShipped && (
                  <Button
                    variant='outline-info'
                    size='sm'
                    onClick={() => statusHandler('shipped')}
                    disabled={loadingStatus}
                  >
                    📦 Mark as Shipped
                  </Button>
                )}
                {order.isShipped && !order.isOutForDelivery && (
                  <Button
                    variant='outline-warning'
                    size='sm'
                    onClick={() => statusHandler('out_for_delivery')}
                    disabled={loadingStatus}
                  >
                    🚚 Mark Out for Delivery
                  </Button>
                )}
                {order.isPaid && !order.isDelivered && (
                  <Button
                    variant='success'
                    size='sm'
                    onClick={deliverHandler}
                    disabled={loadingDeliver}
                  >
                    ✓ Mark as Delivered
                  </Button>
                )}
                {order.isDelivered && (
                  <div className='text-center text-success fw-semibold'>
                    <FaCheckCircle className='me-1' /> Order Complete
                  </div>
                )}
                {!order.isPaid && (
                  <small className='text-muted text-center'>
                    Awaiting customer payment
                  </small>
                )}
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </>
  );
};

export default OrderScreen;
