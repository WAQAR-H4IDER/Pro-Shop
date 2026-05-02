import { useState, useEffect } from 'react';

const ScrollButtons = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 200) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);

    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollUp = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollDown = () => {
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    visible && (
      <div style={styles.container}>
        <button style={styles.btn} onClick={scrollUp}>⬆</button>
        <button style={styles.btn} onClick={scrollDown}>⬇</button>
      </div>
    )
  );
};

const styles = {
  container: {
    position: 'fixed',
    right: '20px',
    bottom: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    zIndex: 1000,
  },
  btn: {
    padding: '10px 12px',
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
    background: '#000',
    color: '#fff',
    fontSize: '16px',
  },
};

export default ScrollButtons;