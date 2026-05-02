import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Form, Button, Row, Col, ProgressBar, InputGroup } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import ReCAPTCHA from 'react-google-recaptcha';
import Loader from '../components/Loader';
import FormContainer from '../components/FormContainer';
import { useRegisterMutation } from '../slices/usersApiSlice';
import { setCredentials } from '../slices/authSlice';
import { toast } from 'react-toastify';
import { FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Meta from '../components/Meta';

const RECAPTCHA_SITE_KEY = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

const getPasswordStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
};

const PasswordRule = ({ met, text }) => (
  <div className={`pwd-rule ${met ? 'pwd-rule--met' : ''}`}>
    {met ? (
      <FaCheckCircle className='text-success me-1' size={11} />
    ) : (
      <FaTimesCircle className='text-muted me-1' size={11} />
    )}
    <small>{text}</small>
  </div>
);

const RegisterScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState(null);

  const recaptchaRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [register, { isLoading }] = useRegisterMutation();
  const { userInfo } = useSelector((state) => state.auth);

  const { search } = useLocation();
  const sp = new URLSearchParams(search);
  const redirect = sp.get('redirect') || '/';

  useEffect(() => {
    if (userInfo) navigate(redirect);
  }, [navigate, redirect, userInfo]);

  const nameError =
    name.length > 0
      ? name.length < 2
        ? 'Name too short (min 2 chars)'
        : name.length > 50
        ? 'Name too long (max 50 chars)'
        : /[^a-zA-Z\s\-']/.test(name)
        ? 'Name can only contain letters, spaces, hyphens, and apostrophes'
        : ''
      : '';

  const pwdStrength = getPasswordStrength(password);
  const pwdStrengthLabel = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][pwdStrength];
  const pwdStrengthVariant = ['', 'danger', 'danger', 'warning', 'info', 'success', 'success'][pwdStrength];

  const pwdRules = {
    minLen: password.length >= 8,
    maxLen: password.length <= 20,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const isPwdValid = pwdRules.minLen && pwdRules.maxLen && pwdRules.hasUpper && pwdRules.hasLower && pwdRules.hasNumber;

  const submitHandler = async (e) => {
    e.preventDefault();

    if (nameError) {
      toast.error(nameError);
      return;
    }
    if (!isPwdValid) {
      toast.error('Password does not meet requirements');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!recaptchaToken) {
      toast.error('Please complete the reCAPTCHA verification');
      return;
    }

    try {
      const res = await register({ name, email, password }).unwrap();
      dispatch(setCredentials({ ...res }));
      navigate(redirect);
    } catch (err) {
      toast.error(err?.data?.message || err.error);
      recaptchaRef.current?.reset();
      setRecaptchaToken(null);
    }
  };

  return (
    <>
      <Meta title='Create Account | ProShop' />
      <FormContainer>
        <h1 className='mb-1'>Create Account</h1>
        <p className='text-muted mb-4'>Join ProShop and start shopping today</p>

        <Form onSubmit={submitHandler} noValidate>
          <Form.Group className='mb-3' controlId='name'>
            <Form.Label>
              Full Name <span className='text-danger'>*</span>
            </Form.Label>
            <Form.Control
              type='text'
              placeholder='Enter your full name'
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              maxLength={50}
              required
              isInvalid={!!nameError}
              isValid={name.length >= 2 && !nameError}
              aria-describedby='nameRules'
            />
            <Form.Text id='nameRules' className='text-muted'>
              2–50 characters, letters only
            </Form.Text>
            {nameError && (
              <Form.Control.Feedback type='invalid'>{nameError}</Form.Control.Feedback>
            )}
          </Form.Group>

          <Form.Group className='mb-3' controlId='email'>
            <Form.Label>
              Email Address <span className='text-danger'>*</span>
            </Form.Label>
            <Form.Control
              type='email'
              placeholder='your@email.com'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className='mb-2' controlId='password'>
            <Form.Label>
              Password <span className='text-danger'>*</span>
              <small className='ms-2 text-muted'>(8–20 characters)</small>
            </Form.Label>
            <InputGroup>
              <Form.Control
                type={showPwd ? 'text' : 'password'}
                placeholder='Create a strong password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                maxLength={20}
                required
                aria-describedby='pwdRules'
              />
              <Button
                variant='outline-secondary'
                onClick={() => setShowPwd(!showPwd)}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
                type='button'
              >
                {showPwd ? <FaEyeSlash /> : <FaEye />}
              </Button>
            </InputGroup>

            {password.length > 0 && (
              <div className='mt-2'>
                <ProgressBar
                  now={(pwdStrength / 6) * 100}
                  variant={pwdStrengthVariant}
                  style={{ height: '6px' }}
                  aria-label={`Password strength: ${pwdStrengthLabel}`}
                />
                <small className={`text-${pwdStrengthVariant} fw-semibold`}>
                  {pwdStrengthLabel}
                </small>
              </div>
            )}

            <div id='pwdRules' className='pwd-rules-grid mt-2'>
              <PasswordRule met={pwdRules.minLen} text='At least 8 characters' />
              <PasswordRule met={pwdRules.maxLen} text='Max 20 characters' />
              <PasswordRule met={pwdRules.hasUpper} text='One uppercase letter' />
              <PasswordRule met={pwdRules.hasLower} text='One lowercase letter' />
              <PasswordRule met={pwdRules.hasNumber} text='One number' />
              <PasswordRule met={pwdRules.hasSpecial} text='Special character (bonus)' />
            </div>
          </Form.Group>

          <Form.Group className='mb-4' controlId='confirmPassword'>
            <Form.Label>
              Confirm Password <span className='text-danger'>*</span>
            </Form.Label>
            <InputGroup>
              <Form.Control
                type={showConfirmPwd ? 'text' : 'password'}
                placeholder='Repeat your password'
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                isInvalid={confirmPassword.length > 0 && password !== confirmPassword}
                isValid={confirmPassword.length > 0 && password === confirmPassword}
              />
              <Button
                variant='outline-secondary'
                onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                aria-label={showConfirmPwd ? 'Hide password' : 'Show password'}
                type='button'
              >
                {showConfirmPwd ? <FaEyeSlash /> : <FaEye />}
              </Button>
              <Form.Control.Feedback type='invalid'>
                Passwords don't match
              </Form.Control.Feedback>
              <Form.Control.Feedback type='valid'>
                Passwords match!
              </Form.Control.Feedback>
            </InputGroup>
          </Form.Group>

          <div className='mb-4 d-flex justify-content-center'>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={(token) => setRecaptchaToken(token)}
              onExpired={() => setRecaptchaToken(null)}
            />
          </div>

          <Button
            disabled={isLoading}
            type='submit'
            variant='primary'
            size='lg'
            className='w-100'
          >
            Create Account
          </Button>

          {isLoading && <Loader />}
        </Form>

        <Row className='py-3'>
          <Col className='text-center'>
            Already have an account?{' '}
            <Link to={redirect ? `/login?redirect=${redirect}` : '/login'}>
              Sign In
            </Link>
          </Col>
        </Row>
      </FormContainer>
    </>
  );
};

export default RegisterScreen;
