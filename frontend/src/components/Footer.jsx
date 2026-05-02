import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaYoutube,
  FaShieldAlt,
  FaTruck,
  FaHeadset,
  FaStore,
} from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='site-footer' role='contentinfo'>
      <div className='footer-features'>
        <Container>
          <Row className='g-3'>
            {[
              { icon: <FaTruck />, title: 'Free Shipping', desc: 'On orders over $100' },
              { icon: <FaHeadset />, title: '24/7 Support', desc: '1-800-PROSHOP' },
              { icon: <FaShieldAlt />, title: 'Secure Payment', desc: 'SSL encrypted checkout' },
              { icon: <FaStore />, title: 'Easy Returns', desc: '30-day hassle-free returns' },
            ].map(({ icon, title, desc }) => (
              <Col xs={6} md={3} key={title}>
                <div className='footer-feature-item'>
                  <div className='footer-feature-icon'>{icon}</div>
                  <div>
                    <div className='footer-feature-title'>{title}</div>
                    <div className='footer-feature-desc'>{desc}</div>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </div>

      <div className='footer-main'>
        <Container>
          <Row className='g-4'>
            <Col md={4}>
              <h5 className='footer-brand'>🛍️ ProShop</h5>
              <p className='footer-about'>
                Your one-stop destination for premium electronics, gadgets, and
                accessories. Quality products, unbeatable prices.
              </p>
              <div className='footer-social'>
                <a href='https://facebook.com' target='_blank' rel='noreferrer' aria-label='Facebook'>
                  <FaFacebook />
                </a>
                <a href='https://twitter.com' target='_blank' rel='noreferrer' aria-label='Twitter'>
                  <FaTwitter />
                </a>
                <a href='https://instagram.com' target='_blank' rel='noreferrer' aria-label='Instagram'>
                  <FaInstagram />
                </a>
                <a href='https://youtube.com' target='_blank' rel='noreferrer' aria-label='YouTube'>
                  <FaYoutube />
                </a>
              </div>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Shop</h6>
              <ul className='footer-links'>
                <li><Link to='/'>All Products</Link></li>
                <li><Link to='/search?category=Electronics'>Electronics</Link></li>
                <li><Link to='/search?category=Accessories'>Accessories</Link></li>
                <li><Link to='/search?category=Computers'>Computers</Link></li>
              </ul>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Account</h6>
              <ul className='footer-links'>
                <li><Link to='/login'>Sign In</Link></li>
                <li><Link to='/register'>Register</Link></li>
                <li><Link to='/profile'>My Profile</Link></li>
                <li><Link to='/cart'>My Cart</Link></li>
              </ul>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Help</h6>
              <ul className='footer-links'>
                <li><Link to='/feedback'>Contact Us</Link></li>
                <li><Link to='/feedback'>Returns</Link></li>
                <li><Link to='/feedback'>FAQs</Link></li>
                <li><Link to='/feedback'>Shipping Info</Link></li>
              </ul>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Company</h6>
              <ul className='footer-links'>
                <li><Link to='/'>About Us</Link></li>
                <li><Link to='/'>Careers</Link></li>
                <li><Link to='/'>Privacy Policy</Link></li>
                <li><Link to='/admin/login' className='footer-admin-link'>Admin Login</Link></li>
              </ul>
            </Col>
          </Row>
        </Container>
      </div>

      <div className='footer-bottom'>
        <Container>
          <Row className='align-items-center'>
            <Col md={6} className='text-center text-md-start'>
              <p className='mb-0'>
                &copy; {currentYear} ProShop. All rights reserved.
              </p>
            </Col>
            <Col md={6} className='text-center text-md-end'>
              <span className='footer-payment-icons'>
                💳 Visa &nbsp; 💳 Mastercard &nbsp; 🅿️ PayPal
              </span>
            </Col>
          </Row>
        </Container>
      </div>
    </footer>
  );
};

export default Footer;
