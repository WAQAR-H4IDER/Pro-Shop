import { useState, useRef, useEffect } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaRobot } from 'react-icons/fa';

const FAQ_RESPONSES = {
  greeting: {
    patterns: ['hello', 'hi', 'hey', 'good morning', 'good evening', 'howdy'],
    response: "Hello! Welcome to ProShop! 👋 I'm here to help you with orders, products, shipping, and more. What can I assist you with today?",
  },
  shipping: {
    patterns: ['shipping', 'delivery', 'deliver', 'ship', 'how long', 'arrive', 'arrival'],
    response: "📦 We offer standard shipping (5-7 business days) and express shipping (2-3 business days). Free shipping on orders over $100! You can track your order from your profile page.",
  },
  return: {
    patterns: ['return', 'refund', 'exchange', 'send back', 'money back'],
    response: "↩️ We have a 30-day hassle-free return policy. Items must be unused and in original packaging. Contact us via the Feedback page to initiate a return.",
  },
  payment: {
    patterns: ['payment', 'pay', 'paypal', 'credit card', 'debit', 'checkout'],
    response: "💳 We accept PayPal and major credit/debit cards. All transactions are secured with SSL encryption. Your payment info is never stored on our servers.",
  },
  account: {
    patterns: ['account', 'register', 'sign up', 'login', 'sign in', 'profile', 'password'],
    response: "👤 You can create a free account by clicking 'Sign Up'. Once registered, you can track orders, save your shipping address, and manage your profile.",
  },
  products: {
    patterns: ['product', 'item', 'stock', 'available', 'buy', 'purchase', 'find'],
    response: "🛍️ Browse our wide range of products using the search bar or category filters. Click any product for detailed info, reviews, and to add it to your cart!",
  },
  cart: {
    patterns: ['cart', 'basket', 'bag', 'checkout', 'order'],
    response: "🛒 Add items to your cart by clicking 'Add to Cart' on any product. View your cart anytime by clicking the cart icon in the top navigation.",
  },
  contact: {
    patterns: ['contact', 'support', 'help', 'feedback', 'message', 'email', 'reach'],
    response: "📬 You can reach us through our Feedback page (found in the footer). We respond within 24 hours on business days. You can also call us at 1-800-PROSHOP.",
  },
  discount: {
    patterns: ['discount', 'coupon', 'promo', 'deal', 'sale', 'offer', 'code'],
    response: "🎁 We regularly run promotions! Subscribe to our newsletter or follow us on social media to be the first to know about deals and discounts.",
  },
  hours: {
    patterns: ['hours', 'open', 'working hours', 'business hours', 'available time'],
    response: "🕒 Our store and customer support are available Monday–Friday 9am–6pm EST. Our website is open 24/7 for shopping!",
  },
  track: {
    patterns: ['track', 'tracking', 'where is my order', 'order status', 'when will'],
    response: "📍 You can track your order by going to your Profile > Order History. You'll also receive email updates with tracking information once your order ships.",
  },
  thanks: {
    patterns: ['thank', 'thanks', 'appreciate', 'helpful', 'great', 'awesome'],
    response: "You're welcome! 😊 Is there anything else I can help you with? Feel free to ask!",
  },
  bye: {
    patterns: ['bye', 'goodbye', 'see you', 'later', 'quit', 'exit'],
    response: "Goodbye! 👋 Thank you for visiting ProShop. Happy shopping!",
  },
};

const DEFAULT_RESPONSE =
  "I'm not sure about that. You can try asking about: shipping, returns, payments, products, account, or contact us. Or visit our Feedback page for direct support! 😊";

const getBotResponse = (input) => {
  const lower = input.toLowerCase().trim();
  for (const key in FAQ_RESPONSES) {
    const { patterns, response } = FAQ_RESPONSES[key];
    if (patterns.some((p) => lower.includes(p))) {
      return response;
    }
  }
  return DEFAULT_RESPONSE;
};

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: "Hi there! 👋 I'm ProShop's virtual assistant. Ask me about shipping, returns, payments, products, or anything else!",
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { from: 'user', text }]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const reply = getBotResponse(text);
      setMessages((prev) => [...prev, { from: 'bot', text: reply }]);
      setTyping(false);
    }, 900);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <>
      <button
        className='chatbot-toggle'
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close chat' : 'Open chat'}
        title='Chat with us'
      >
        {open ? <FaTimes /> : <FaComments />}
        {!open && <span className='chatbot-badge'>?</span>}
      </button>

      {open && (
        <div className='chatbot-window' role='dialog' aria-label='Customer support chat'>
          <div className='chatbot-header'>
            <FaRobot style={{ marginRight: 8 }} />
            ProShop Support
            <button
              className='chatbot-close-btn'
              onClick={() => setOpen(false)}
              aria-label='Close chat'
            >
              <FaTimes />
            </button>
          </div>

          <div className='chatbot-messages' aria-live='polite'>
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`chatbot-msg chatbot-msg--${msg.from}`}
              >
                {msg.text}
              </div>
            ))}
            {typing && (
              <div className='chatbot-msg chatbot-msg--bot chatbot-typing'>
                <span></span><span></span><span></span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className='chatbot-suggestions'>
            {['Shipping', 'Returns', 'Payment', 'Track Order'].map((s) => (
              <button
                key={s}
                className='chatbot-chip'
                onClick={() => {
                  setInput(s);
                  setMessages((prev) => [...prev, { from: 'user', text: s }]);
                  setTyping(true);
                  setTimeout(() => {
                    setMessages((prev) => [
                      ...prev,
                      { from: 'bot', text: getBotResponse(s) },
                    ]);
                    setTyping(false);
                  }, 700);
                }}
              >
                {s}
              </button>
            ))}
          </div>

          <div className='chatbot-input-row'>
            <input
              type='text'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder='Type your message...'
              className='chatbot-input'
              aria-label='Chat message input'
            />
            <button
              className='chatbot-send-btn'
              onClick={sendMessage}
              aria-label='Send message'
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
