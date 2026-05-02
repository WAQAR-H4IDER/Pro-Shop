import { Row, Col, Card, Table, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaShoppingBag,
  FaUsers,
  FaDollarSign,
  FaTruck,
  FaExclamationTriangle,
  FaChartBar,
  FaList,
} from 'react-icons/fa';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import { useGetReportsSummaryQuery } from '../../slices/reportsApiSlice';
import Meta from '../../components/Meta';

const StatCard = ({ icon: Icon, title, value, color, link, sub }) => (
  <Card className='dashboard-stat-card h-100'>
    <Card.Body className='d-flex align-items-center gap-3'>
      <div className={`stat-icon-wrap stat-icon-wrap--${color}`}>
        <Icon />
      </div>
      <div>
        <div className='stat-title'>{title}</div>
        <div className='stat-value'>{value ?? '—'}</div>
        {sub && <div className='stat-sub'>{sub}</div>}
      </div>
      {link && (
        <Link to={link} className='stat-link ms-auto' aria-label={`View ${title}`}>
          →
        </Link>
      )}
    </Card.Body>
  </Card>
);

const DashboardScreen = () => {
  const { data, isLoading, error } = useGetReportsSummaryQuery();

  return (
    <>
      <Meta title='Admin Dashboard | ProShop' />
      <div className='dashboard-header'>
        <h1>
          <FaChartBar className='me-2' />
          Admin Dashboard
        </h1>
        <p className='text-muted'>Welcome back! Here's your store overview.</p>
      </div>

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='warning'>
          Dashboard stats unavailable — database may not be connected.
        </Message>
      ) : (
        <>
          <Row className='g-3 mb-4'>
            <Col xs={12} sm={6} xl={3}>
              <StatCard
                icon={FaDollarSign}
                title='Total Revenue'
                value={`$${data?.totalRevenue?.toFixed(2) ?? '0.00'}`}
                color='green'
                sub='From paid orders'
              />
            </Col>
            <Col xs={12} sm={6} xl={3}>
              <StatCard
                icon={FaShoppingBag}
                title='Total Orders'
                value={data?.totalOrders ?? 0}
                color='blue'
                link='/admin/orderlist'
                sub={`${data?.paidOrders ?? 0} paid`}
              />
            </Col>
            <Col xs={12} sm={6} xl={3}>
              <StatCard
                icon={FaTruck}
                title='Delivered'
                value={data?.deliveredOrders ?? 0}
                color='purple'
                link='/admin/orderlist'
                sub='Orders delivered'
              />
            </Col>
            <Col xs={12} sm={6} xl={3}>
              <StatCard
                icon={FaUsers}
                title='Total Products'
                value={data?.totalProducts ?? 0}
                color='orange'
                link='/admin/productlist'
                sub={
                  data?.lowStockProducts > 0
                    ? `⚠️ ${data.lowStockProducts} low stock`
                    : 'All stocked'
                }
              />
            </Col>
          </Row>

          <Row className='g-3 mb-4'>
            <Col md={4}>
              <Card className='dashboard-quick-card h-100'>
                <Card.Header>
                  <FaList className='me-2' />
                  Quick Links
                </Card.Header>
                <Card.Body>
                  <div className='d-flex flex-column gap-2'>
                    {[
                      { to: '/admin/productlist', label: '📦 Manage Products', badge: data?.totalProducts },
                      { to: '/admin/orderlist', label: '🛒 Manage Orders', badge: data?.totalOrders },
                      { to: '/admin/userlist', label: '👥 Manage Users' },
                      { to: '/admin/categorylist', label: '🏷️ Manage Categories' },
                      { to: '/admin/reports', label: '📊 View Reports' },
                      { to: '/admin/feedbacks', label: '📬 View Feedback' },
                    ].map(({ to, label, badge }) => (
                      <Link key={to} to={to} className='dashboard-quick-link'>
                        {label}
                        {badge !== undefined && (
                          <Badge bg='secondary' className='ms-auto'>
                            {badge}
                          </Badge>
                        )}
                      </Link>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>

            <Col md={8}>
              <Card className='dashboard-quick-card h-100'>
                <Card.Header>
                  <FaChartBar className='me-2' />
                  Top Selling Products
                </Card.Header>
                <Card.Body style={{ overflowX: 'auto' }}>
                  {data?.topProducts?.length > 0 ? (
                    <Table size='sm' hover className='mb-0'>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Product</th>
                          <th>Units Sold</th>
                          <th>Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.topProducts.map((p, i) => (
                          <tr key={p._id}>
                            <td>{i + 1}</td>
                            <td>{p.name}</td>
                            <td>{p.totalSold}</td>
                            <td>${p.revenue?.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <p className='text-muted text-center mt-3'>
                      No sales data yet. Products will appear here once orders are placed.
                    </p>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {data?.lowStockProducts > 0 && (
            <Row>
              <Col>
                <Card className='border-warning'>
                  <Card.Body className='d-flex align-items-center gap-3'>
                    <FaExclamationTriangle className='text-warning' size={24} />
                    <div>
                      <strong>Low Stock Alert</strong>
                      <p className='mb-0 text-muted'>
                        {data.lowStockProducts} product
                        {data.lowStockProducts !== 1 ? 's are' : ' is'} running
                        low on stock (less than 5 units).{' '}
                        <Link to='/admin/productlist'>Review inventory →</Link>
                      </p>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </>
      )}
    </>
  );
};

export default DashboardScreen;
