import { useState, useEffect } from 'react';
import { FaFont, FaUniversalAccess, FaAdjust } from 'react-icons/fa';

const AccessibilityBar = () => {
  const [fontSize, setFontSize] = useState(100);
  const [highContrast, setHighContrast] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('a11y-fontSize');
    const savedContrast = localStorage.getItem('a11y-highContrast');
    if (saved) {
      const size = Number(saved);
      setFontSize(size);
      document.documentElement.style.fontSize = `${size}%`;
    }
    if (savedContrast === 'true') {
      setHighContrast(true);
      document.body.classList.add('high-contrast');
    }
  }, []);

  const changeFontSize = (delta) => {
    const next = Math.min(140, Math.max(80, fontSize + delta));
    setFontSize(next);
    document.documentElement.style.fontSize = `${next}%`;
    localStorage.setItem('a11y-fontSize', next);
  };

  const resetFontSize = () => {
    setFontSize(100);
    document.documentElement.style.fontSize = '100%';
    localStorage.setItem('a11y-fontSize', 100);
  };

  const toggleContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    document.body.classList.toggle('high-contrast', next);
    localStorage.setItem('a11y-highContrast', next);
  };

  return (
    <div className='a11y-bar'>
      <button
        className='a11y-toggle-btn'
        onClick={() => setShow(!show)}
        aria-label='Accessibility options'
        title='Accessibility options'
      >
        <FaUniversalAccess />
      </button>

      {show && (
        <div className='a11y-panel' role='region' aria-label='Accessibility controls'>
          <span className='a11y-label'>
            <FaFont style={{ marginRight: 4 }} />
            Text Size
          </span>
          <button
            className='a11y-btn'
            onClick={() => changeFontSize(-10)}
            aria-label='Decrease text size'
            disabled={fontSize <= 80}
          >
            A−
          </button>
          <button
            className='a11y-btn'
            onClick={resetFontSize}
            aria-label='Reset text size'
          >
            A
          </button>
          <button
            className='a11y-btn'
            onClick={() => changeFontSize(10)}
            aria-label='Increase text size'
            disabled={fontSize >= 140}
          >
            A+
          </button>
          <span className='a11y-divider' />
          <button
            className={`a11y-btn ${highContrast ? 'a11y-btn--active' : ''}`}
            onClick={toggleContrast}
            aria-label='Toggle high contrast mode'
            aria-pressed={highContrast}
          >
            <FaAdjust style={{ marginRight: 4 }} />
            {highContrast ? 'Normal' : 'High Contrast'}
          </button>
        </div>
      )}
    </div>
  );
};

export default AccessibilityBar;
