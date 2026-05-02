import { Table, Button, Badge } from 'react-bootstrap';
import { FaTimes, FaRoute, FaEye } from 'react-icons/fa';
import Message from '../../components/Message';
import Loader from '../../components/Loader';
import { useGetOrdersQuery } from '../../slices/ordersApiSlice';
import { Link } from 'react-router-dom';
import Meta from '../../components/Meta';

const getStatusBadge = (order) => {
  if (order.isDelivered) return <Badge bg='success'>Delivered</Badge>;
  if (order.isOutForDelivery) return <Badge bg='warning' text='dark'>Out for Delivery</Badge>;
  if (order.isShipped) return <Badge bg='info'>Shipped</Badge>;
  if (order.isPaid) return <Badge bg='primary'>Processing</Badge>;
  return <Badge bg='danger'>Unpaid</Badge>;
};

const OrderListScreen = () => {
  const { data: orders, isLoading, error } = useGetOrdersQuery();

  return (
    <>
      <Meta title='Orders | Admin' />
      <div className='d-flex justify-content-between align-items-center mb-3'>
        <h1>📦 Orders</h1>
        <span className='text-muted'>{orders?.length || 0} total orders</span>
      </div>

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>{error?.data?.message || error.error}</Message>
      ) : (
        <Table striped bordered hover responsive className='table-sm align-middle'>
          <thead className='table-dark'>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Paid</th>
              <th>Tracking #</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>
                  <code style={{ fontSize: '0.75rem' }}>
                    {order._id.slice(-10).toUpperCase()}
                  </code>
                </td>
                <td>{order.user?.name || '—'}</td>
                <td>{order.createdAt.substring(0, 10)}</td>
                <td><strong>${order.totalPrice}</strong></td>
                <td>{getStatusBadge(order)}</td>
                <td>
                  {order.isPaid ? (
                    <span className='text-success'>
                      ✓ {order.paidAt.substring(0, 10)}
                    </span>
                  ) : (
                    <FaTimes className='text-danger' />
                  )}
                </td>
                <td>
                  {order.trackingNumber ? (
                    <code style={{ fontSize: '0.75rem' }}>{order.trackingNumber}</code>
                  ) : (
                    <span className='text-muted'>—</span>
                  )}
                </td>
                <td>
                  <div className='d-flex gap-1'>
                    <Button
                      as={Link}
                      to={`/order/${order._id}`}
                      variant='light'
                      size='sm'
                      title='View Order'
                    >
                      <FaEye />
                    </Button>
                    <Button
                      as={Link}
                      to={`/order/${order._id}/track`}
                      variant='outline-primary'
                      size='sm'
                      title='Track Order'
                    >
                      <FaRoute />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
};

export default OrderListScreen;
