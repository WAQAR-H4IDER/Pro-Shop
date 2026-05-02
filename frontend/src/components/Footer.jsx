import { useState } from 'react';
import { Container, Row, Col, Form, Button, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  FaFacebook, FaTwitter, FaInstagram, FaYoutube,
  FaShieldAlt, FaTruck, FaHeadset, FaStore, FaEnvelope,
} from 'react-icons/fa';
import { toast } from 'react-toastify';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const subscribeHandler = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    setEmail('');
    toast.success('You\'re subscribed! 🎉 Check your inbox for your 10% discount code.');
  };

  return (
    <footer className='site-footer' role='contentinfo'>
      {/* Trust bar */}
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

      {/* Newsletter */}
      <div className='footer-newsletter'>
        <Container>
          <Row className='align-items-center g-3'>
            <Col md={6}>
              <h4 className='newsletter-title'>
                <FaEnvelope className='me-2' />
                Get 10% Off Your First Order
              </h4>
              <p className='newsletter-sub mb-0'>
                Subscribe to our newsletter for exclusive deals and new arrivals.
              </p>
            </Col>
            <Col md={6}>
              {subscribed ? (
                <div className='newsletter-success'>
                  ✅ You're subscribed! Your discount code is <strong>WELCOME10</strong>
                </div>
              ) : (
                <Form onSubmit={subscribeHandler}>
                  <InputGroup className='newsletter-input-group'>
                    <Form.Control
                      type='email'
                      placeholder='Enter your email address'
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-label='Email for newsletter'
                    />
                    <Button type='submit' variant='warning' className='fw-bold'>
                      Subscribe
                    </Button>
                  </InputGroup>
                </Form>
              )}
            </Col>
          </Row>
        </Container>
      </div>

      {/* Main footer */}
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
                <a href='https://facebook.com' target='_blank' rel='noreferrer' aria-label='Facebook'><FaFacebook /></a>
                <a href='https://twitter.com' target='_blank' rel='noreferrer' aria-label='Twitter'><FaTwitter /></a>
                <a href='https://instagram.com' target='_blank' rel='noreferrer' aria-label='Instagram'><FaInstagram /></a>
                <a href='https://youtube.com' target='_blank' rel='noreferrer' aria-label='YouTube'><FaYoutube /></a>
              </div>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Shop</h6>
              <ul className='footer-links'>
                <li><Link to='/'>All Products</Link></li>
                <li><Link to='/?category=Electronics'>Electronics</Link></li>
                <li><Link to='/?category=Computers'>Computers</Link></li>
                <li><Link to='/?category=Gaming'>Gaming</Link></li>
                <li><Link to='/?category=Accessories'>Accessories</Link></li>
                <li><Link to='/?category=Cameras'>Cameras</Link></li>
              </ul>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Account</h6>
              <ul className='footer-links'>
                <li><Link to='/login'>Sign In</Link></li>
                <li><Link to='/register'>Register</Link></li>
                <li><Link to='/profile'>My Profile</Link></li>
                <li><Link to='/wishlist'>My Wishlist ❤️</Link></li>
                <li><Link to='/cart'>My Cart 🛒</Link></li>
                <li><Link to='/compare'>Compare 🔍</Link></li>
              </ul>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Help</h6>
              <ul className='footer-links'>
                <li><Link to='/feedback'>Contact Us</Link></li>
                <li><Link to='/feedback'>Returns</Link></li>
                <li><Link to='/feedback'>FAQs</Link></li>
                <li><Link to='/feedback'>Shipping Info</Link></li>
                <li><Link to='/feedback'>Track Order</Link></li>
              </ul>
            </Col>

            <Col md={2} xs={6}>
              <h6 className='footer-heading'>Company</h6>
              <ul className='footer-links'>
                <li><Link to='/'>About Us</Link></li>
                <li><Link to='/'>Careers</Link></li>
                <li><Link to='/'>Privacy Policy</Link></li>
                <li><Link to='/'>Terms of Service</Link></li>
                <li><Link to='/admin/login' className='footer-admin-link'>Admin Login</Link></li>
              </ul>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Bottom bar */}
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
                💳 Visa &nbsp;💳 Mastercard &nbsp;🅿️ PayPal &nbsp;🍎 Apple Pay
              </span>
            </Col>
          </Row>
        </Container>
      </div>
    </footer>
  );
};

export default Footer;
