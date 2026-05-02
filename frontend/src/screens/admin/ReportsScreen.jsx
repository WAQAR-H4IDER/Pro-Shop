import { Row, Col, Card, Table, Badge } from 'react-bootstrap';
import { FaChartLine, FaBoxes, FaTrophy, FaCalendar } from 'react-icons/fa';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import { useGetReportsSummaryQuery } from '../../slices/reportsApiSlice';
import Meta from '../../components/Meta';

const MONTH_NAMES = [
  '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const ReportsScreen = () => {
  const { data, isLoading, error } = useGetReportsSummaryQuery();

  if (isLoading) return <Loader />;
  if (error)
    return (
      <Message variant='warning'>
        Reports unavailable — database may not be connected.
      </Message>
    );

  const maxRevenue = data?.monthlySales?.length
    ? Math.max(...data.monthlySales.map((m) => m.revenue))
    : 1;

  return (
    <>
      <Meta title='Reports | Admin' />
      <h1>
        <FaChartLine className='me-2' />
        Sales Reports
      </h1>
      <p className='text-muted mb-4'>Comprehensive overview of your store's performance.</p>

      <Row className='g-3 mb-4'>
        {[
          {
            label: 'Total Revenue',
            value: `$${data?.totalRevenue?.toFixed(2) ?? '0.00'}`,
            icon: '💰',
            color: 'success',
          },
          {
            label: 'Total Orders',
            value: data?.totalOrders ?? 0,
            icon: '🛒',
            color: 'primary',
          },
          {
            label: 'Paid Orders',
            value: data?.paidOrders ?? 0,
            icon: '✅',
            color: 'info',
          },
          {
            label: 'Delivered',
            value: data?.deliveredOrders ?? 0,
            icon: '📦',
            color: 'secondary',
          },
        ].map(({ label, value, icon, color }) => (
          <Col xs={6} xl={3} key={label}>
            <Card className={`text-center border-${color}`}>
              <Card.Body>
                <div style={{ fontSize: '2rem' }}>{icon}</div>
                <h5 className='mt-1 mb-0'>{value}</h5>
                <small className='text-muted'>{label}</small>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className='g-3 mb-4'>
        <Col md={7}>
          <Card>
            <Card.Header>
              <FaCalendar className='me-2' />
              Monthly Sales (Last 12 Months)
            </Card.Header>
            <Card.Body>
              {data?.monthlySales?.length > 0 ? (
                <>
                  <div className='monthly-chart'>
                    {[...data.monthlySales].reverse().map((m) => (
                      <div key={`${m._id.year}-${m._id.month}`} className='monthly-bar-wrap'>
                        <div className='monthly-bar-label'>
                          ${m.revenue.toFixed(0)}
                        </div>
                        <div
                          className='monthly-bar'
                          style={{ height: `${Math.max(4, (m.revenue / maxRevenue) * 160)}px` }}
                          title={`${MONTH_NAMES[m._id.month]} ${m._id.year}: $${m.revenue.toFixed(2)} (${m.orders} orders)`}
                        />
                        <div className='monthly-bar-month'>
                          {MONTH_NAMES[m._id.month]}
                        </div>
                      </div>
                    ))}
                  </div>
                  <Table size='sm' hover className='mt-3'>
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Year</th>
                        <th>Orders</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.monthlySales.map((m) => (
                        <tr key={`${m._id.year}-${m._id.month}`}>
                          <td>{MONTH_NAMES[m._id.month]}</td>
                          <td>{m._id.year}</td>
                          <td>{m.orders}</td>
                          <td>
                            <Badge bg='success'>${m.revenue.toFixed(2)}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
              ) : (
                <p className='text-muted text-center'>
                  No monthly data yet. Sales will appear here once paid orders come in.
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={5}>
          <Card>
            <Card.Header>
              <FaTrophy className='me-2' />
              Top 5 Products by Sales
            </Card.Header>
            <Card.Body>
              {data?.topProducts?.length > 0 ? (
                <Table size='sm' hover>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Product</th>
                      <th>Sold</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topProducts.map((p, i) => (
                      <tr key={p._id}>
                        <td>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </td>
                        <td style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.name}
                        </td>
                        <td>{p.totalSold}</td>
                        <td>${p.revenue?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className='text-muted text-center'>No product sales data yet.</p>
              )}
            </Card.Body>
          </Card>

          <Card className='mt-3'>
            <Card.Header>
              <FaBoxes className='me-2' />
              Inventory Status
            </Card.Header>
            <Card.Body>
              <div className='d-flex justify-content-between'>
                <span>Total Products</span>
                <Badge bg='primary'>{data?.totalProducts ?? 0}</Badge>
              </div>
              <div className='d-flex justify-content-between mt-2'>
                <span>Low Stock (&lt; 5 units)</span>
                <Badge bg={data?.lowStockProducts > 0 ? 'danger' : 'success'}>
                  {data?.lowStockProducts ?? 0}
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ReportsScreen;
