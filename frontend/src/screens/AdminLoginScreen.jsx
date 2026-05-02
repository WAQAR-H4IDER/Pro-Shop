import { useState, useEffect } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useLoginMutation } from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { toast } from 'react-toastify';
import { FaUserShield, FaLock, FaEnvelope } from 'react-icons/fa';
import Loader from '../components/Loader';
import Meta from '../components/Meta';

const AdminLoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [login, { isLoading }] = useLoginMutation();
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (userInfo && userInfo.isAdmin) {
      navigate('/admin/dashboard');
    } else if (userInfo && !userInfo.isAdmin) {
      navigate('/');
    }
  }, [navigate, userInfo]);

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      const res = await login({ email, password }).unwrap();
      if (!res.isAdmin) {
        toast.error('Access denied. Admin credentials required.');
        return;
      }
      dispatch(setCredentials({ ...res }));
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <>
      <Meta title='Admin Login | ProShop' />
      <div className='admin-login-page'>
        <div className='admin-login-card'>
          <div className='admin-login-header'>
            <FaUserShield className='admin-login-icon' />
            <h2>Admin Portal</h2>
            <p>Restricted Access — Authorized Personnel Only</p>
          </div>

          <Alert variant='warning' className='text-center py-2'>
            🔒 This page is for administrators only.
          </Alert>

          <Form onSubmit={submitHandler}>
            <Form.Group className='mb-3' controlId='adminEmail'>
              <Form.Label>
                <FaEnvelope className='me-2' />
                Admin Email
              </Form.Label>
              <Form.Control
                type='email'
                placeholder='admin@proshop.com'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete='email'
              />
            </Form.Group>

            <Form.Group className='mb-4' controlId='adminPassword'>
              <Form.Label>
                <FaLock className='me-2' />
                Password
              </Form.Label>
              <Form.Control
                type='password'
                placeholder='Enter admin password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete='current-password'
              />
            </Form.Group>

            {isLoading && <Loader />}

            <Button
              type='submit'
              variant='dark'
              size='lg'
              className='w-100 admin-login-btn'
              disabled={isLoading}
            >
              <FaUserShield className='me-2' />
              Sign In as Admin
            </Button>
          </Form>

          <div className='admin-login-footer'>
            <a href='/login'>← Back to Customer Login</a>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminLoginScreen;
