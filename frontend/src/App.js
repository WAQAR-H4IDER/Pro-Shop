import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Container } from 'react-bootstrap';
import { Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { logout } from './slices/authSlice';
import ScrollButtons from './components/ScrollButtons';
import Chatbot from './components/Chatbot';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const expirationTime = localStorage.getItem('expirationTime');
    if (expirationTime) {
      const currentTime = new Date().getTime();
      if (currentTime > expirationTime) {
        dispatch(logout());
      }
    }
  }, [dispatch]);

  return (
    <>
      <ToastContainer position='top-right' autoClose={3000} />
      <Header />
      <main className='py-3' id='main-content'>
        <Container fluid='lg'>
          <Outlet />
        </Container>
      </main>
      <Footer />
      <ScrollButtons />
      <Chatbot />
    </>
  );
};

export default App;
