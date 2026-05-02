import { Navbar, Nav, Container, NavDropdown, Badge } from 'react-bootstrap';
import { FaShoppingCart, FaUser, FaStore, FaHeart } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { useLogoutMutation, useGetWishlistQuery } from '../slices/usersApiSlice';
import { logout } from '../slices/authSlice';
import SearchBox from './SearchBox';
import logo from '../assets/logo.png';
import { resetCart } from '../slices/cartSlice';
import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import AccessibilityBar from './AccessibilityBar';

const Header = () => {
  const { cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [logoutApiCall] = useLogoutMutation();
  const { darkMode, toggleTheme } = useContext(ThemeContext);

  const { data: wishlist } = useGetWishlistQuery(undefined, {
    skip: !userInfo,
  });

  const logoutHandler = async () => {
    try {
      await logoutApiCall().unwrap();
      dispatch(logout());
      dispatch(resetCart());
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <a href='#main-content' className='skip-link'>
        Skip to main content
      </a>
      <header>
        <div className='top-bar'>
          <Container className='d-flex justify-content-between align-items-center'>
            <span className='top-bar-text'>
              🚚 Free shipping on orders over $100 | 📞 1-800-PROSHOP
            </span>
            <div className='d-flex align-items-center gap-3'>
              <AccessibilityBar />
              <Link to='/feedback' className='top-bar-link'>
                Contact Us
              </Link>
              <Link to='/admin/login' className='top-bar-link top-bar-link--admin'>
                <FaStore className='me-1' />
                Admin
              </Link>
            </div>
          </Container>
        </div>

        <Navbar
          bg={darkMode ? 'dark' : 'primary'}
          variant='dark'
          expand='lg'
          collapseOnSelect
          className='main-navbar'
        >
          <Container>
            <Navbar.Brand as={Link} to='/' className='navbar-brand-custom'>
              <img src={logo} alt='ProShop logo' className='navbar-logo' />
              <span>ProShop</span>
            </Navbar.Brand>

            <Navbar.Toggle
              aria-controls='main-navbar-nav'
              aria-label='Toggle navigation'
            />

            <Navbar.Collapse id='main-navbar-nav'>
              <Nav className='ms-auto align-items-lg-center gap-1'>
                <div className='d-lg-flex align-items-center'>
                  <SearchBox />
                </div>

                {userInfo && (
                  <Nav.Link
                    as={Link}
                    to='/wishlist'
                    className='nav-wishlist-link'
                    aria-label={`Wishlist with ${wishlist?.length ?? 0} items`}
                    title='My Wishlist'
                  >
                    <FaHeart />
                    {wishlist?.length > 0 && (
                      <Badge
                        pill
                        bg='danger'
                        style={{ marginLeft: '4px', fontSize: '0.65rem' }}
                      >
                        {wishlist.length}
                      </Badge>
                    )}
                    <span className='ms-1 d-lg-none'>Wishlist</span>
                  </Nav.Link>
                )}

                <Nav.Link
                  as={Link}
                  to='/cart'
                  className='nav-cart-link'
                  aria-label={`Cart with ${cartItems.reduce((a, c) => a + c.qty, 0)} items`}
                >
                  <FaShoppingCart />
                  <span className='ms-1 d-lg-none'>Cart</span>
                  {cartItems.length > 0 && (
                    <Badge
                      pill
                      bg='warning'
                      text='dark'
                      style={{ marginLeft: '4px' }}
                    >
                      {cartItems.reduce((a, c) => a + c.qty, 0)}
                    </Badge>
                  )}
                </Nav.Link>

                <Nav.Link
                  onClick={toggleTheme}
                  aria-label={
                    darkMode ? 'Switch to light mode' : 'Switch to dark mode'
                  }
                  title={darkMode ? 'Light mode' : 'Dark mode'}
                >
                  {darkMode ? '☀️' : '🌙'}
                </Nav.Link>

                {userInfo ? (
                  <NavDropdown
                    title={
                      <span>
                        <FaUser className='me-1' />
                        {userInfo.name}
                      </span>
                    }
                    id='username-dropdown'
                    align='end'
                  >
                    <NavDropdown.Item as={Link} to='/profile'>
                      My Profile
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to='/wishlist'>
                      <FaHeart className='text-danger me-2' />
                      My Wishlist
                      {wishlist?.length > 0 && (
                        <Badge bg='danger' className='ms-2'>
                          {wishlist.length}
                        </Badge>
                      )}
                    </NavDropdown.Item>
                    <NavDropdown.Divider />
                    <NavDropdown.Item onClick={logoutHandler}>
                      Sign Out
                    </NavDropdown.Item>
                  </NavDropdown>
                ) : (
                  <Nav.Link as={Link} to='/login'>
                    <FaUser className='me-1' />
                    Sign In
                  </Nav.Link>
                )}

                {userInfo && userInfo.isAdmin && (
                  <NavDropdown title='Admin' id='admin-dropdown' align='end'>
                    <NavDropdown.Item as={Link} to='/admin/dashboard'>
                      📊 Dashboard
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to='/admin/productlist'>
                      📦 Products
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to='/admin/categorylist'>
                      🏷️ Categories
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to='/admin/orderlist'>
                      🛒 Orders
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to='/admin/userlist'>
                      👥 Users
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to='/admin/reports'>
                      📈 Reports
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to='/admin/feedbacks'>
                      📬 Feedback
                    </NavDropdown.Item>
                  </NavDropdown>
                )}
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>
      </header>
    </>
  );
};

export default Header;
