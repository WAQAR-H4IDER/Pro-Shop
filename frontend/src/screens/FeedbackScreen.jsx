import { useState } from 'react';
import { Form, Button, Row, Col, ProgressBar } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { FaEnvelope, FaPaperPlane } from 'react-icons/fa';
import { useSubmitFeedbackMutation } from '../slices/feedbackApiSlice';
import Loader from '../components/Loader';
import Meta from '../components/Meta';

const MAX_WORDS = 250;

const countWords = (text) =>
  text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

const FeedbackScreen = () => {
  const { userInfo } = useSelector((state) => state.auth);

  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [submitFeedback, { isLoading }] = useSubmitFeedbackMutation();

  const wordCount = message.trim() ? countWords(message) : 0;
  const wordProgress = Math.min(100, (wordCount / MAX_WORDS) * 100);
  const overLimit = wordCount > MAX_WORDS;

  const nameError =
    name.length > 0 && (name.length < 2 || name.length > 50)
      ? 'Name must be 2–50 characters'
      : '';

  const submitHandler = async (e) => {
    e.preventDefault();

    if (overLimit) {
      toast.error(`Message cannot exceed ${MAX_WORDS} words`);
      return;
    }
    if (nameError) {
      toast.error(nameError);
      return;
    }

    try {
      await submitFeedback({ name, email, subject, message }).unwrap();
      setSubmitted(true);
      toast.success('Message sent! We will get back to you soon.');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to send message');
    }
  };

  if (submitted) {
    return (
      <div className='feedback-success'>
        <div className='feedback-success-icon'>✅</div>
        <h2>Message Received!</h2>
        <p>
          Thank you, <strong>{name}</strong>! We've received your message and
          will respond within 1–2 business days.
        </p>
        <Button variant='primary' onClick={() => setSubmitted(false)}>
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <>
      <Meta title='Contact & Feedback | ProShop' />
      <div className='feedback-page'>
        <div className='feedback-hero'>
          <FaEnvelope className='feedback-hero-icon' />
          <h1>Contact & Feedback</h1>
          <p>
            We'd love to hear from you. Send us a message and we'll respond as
            soon as possible.
          </p>
        </div>

        <Row className='justify-content-center mt-4'>
          <Col md={8} lg={6}>
            <div className='feedback-card'>
              <Form onSubmit={submitHandler} noValidate>
                <Row>
                  <Col md={6}>
                    <Form.Group className='mb-3' controlId='fbName'>
                      <Form.Label>
                        Your Name <span className='text-danger'>*</span>
                      </Form.Label>
                      <Form.Control
                        type='text'
                        placeholder='Enter your name (2–50 chars)'
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        minLength={2}
                        maxLength={50}
                        required
                        isInvalid={!!nameError}
                        aria-describedby='nameHelp'
                      />
                      {nameError && (
                        <Form.Control.Feedback type='invalid'>
                          {nameError}
                        </Form.Control.Feedback>
                      )}
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className='mb-3' controlId='fbEmail'>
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
                  </Col>
                </Row>

                <Form.Group className='mb-3' controlId='fbSubject'>
                  <Form.Label>
                    Subject <span className='text-danger'>*</span>
                  </Form.Label>
                  <Form.Select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  >
                    <option value=''>-- Select a subject --</option>
                    <option value='Order Issue'>Order Issue</option>
                    <option value='Product Question'>Product Question</option>
                    <option value='Returns & Refunds'>Returns & Refunds</option>
                    <option value='Shipping Inquiry'>Shipping Inquiry</option>
                    <option value='Technical Support'>Technical Support</option>
                    <option value='General Feedback'>General Feedback</option>
                    <option value='Other'>Other</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className='mb-3' controlId='fbMessage'>
                  <Form.Label>
                    Message <span className='text-danger'>*</span>
                    <span className='ms-2 text-muted small'>
                      (max {MAX_WORDS} words)
                    </span>
                  </Form.Label>
                  <Form.Control
                    as='textarea'
                    rows={6}
                    placeholder='Write your message here...'
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    isInvalid={overLimit}
                    aria-describedby='wordCountHelp'
                  />
                  <div className='d-flex justify-content-between align-items-center mt-1'>
                    <small
                      id='wordCountHelp'
                      className={overLimit ? 'text-danger' : 'text-muted'}
                    >
                      {wordCount} / {MAX_WORDS} words
                    </small>
                  </div>
                  <ProgressBar
                    now={wordProgress}
                    variant={
                      wordProgress > 90
                        ? 'danger'
                        : wordProgress > 70
                        ? 'warning'
                        : 'success'
                    }
                    style={{ height: '4px', marginTop: '4px' }}
                    aria-label={`${wordCount} of ${MAX_WORDS} words used`}
                  />
                </Form.Group>

                {isLoading && <Loader />}

                <Button
                  type='submit'
                  variant='primary'
                  size='lg'
                  className='w-100'
                  disabled={isLoading || overLimit || !message || !subject}
                >
                  <FaPaperPlane className='me-2' />
                  Send Message
                </Button>
              </Form>
            </div>
          </Col>

          <Col md={4} lg={3} className='mt-4 mt-md-0'>
            <div className='feedback-info-card'>
              <h5>📍 Find Us</h5>
              <p>123 Commerce St<br />New York, NY 10001</p>
              <hr />
              <h5>📞 Call Us</h5>
              <p>1-800-PROSHOP<br />Mon–Fri, 9am–6pm EST</p>
              <hr />
              <h5>📧 Email</h5>
              <p>support@proshop.com</p>
              <hr />
              <h5>⏱ Response Time</h5>
              <p>Within 24–48 business hours</p>
            </div>
          </Col>
        </Row>
      </div>
    </>
  );
};

export default FeedbackScreen;
