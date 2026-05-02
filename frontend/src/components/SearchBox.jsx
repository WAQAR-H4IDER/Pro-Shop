import React, { useState } from 'react';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';
import { useGetProductCategoriesQuery } from '../slices/productsApiSlice';

const SearchBox = () => {
  const navigate = useNavigate();
  const { keyword: urlKeyword } = useParams();
  const location = useLocation();
  const sp = new URLSearchParams(location.search);

  const [keyword, setKeyword] = useState(urlKeyword || sp.get('keyword') || '');
  const [category, setCategory] = useState(sp.get('category') || '');

  const { data: categories } = useGetProductCategoriesQuery();

  const submitHandler = (e) => {
    e.preventDefault();
    const q = keyword.trim();
    const c = category;
    if (q && c) {
      navigate(`/search/${encodeURIComponent(q)}?category=${encodeURIComponent(c)}`);
    } else if (q) {
      navigate(`/search/${encodeURIComponent(q)}`);
    } else if (c) {
      navigate(`/?category=${encodeURIComponent(c)}`);
    } else {
      navigate('/');
    }
    setKeyword('');
    setCategory('');
  };

  return (
    <Form onSubmit={submitHandler} className='d-flex align-items-center gap-1 search-form'>
      <Form.Select
        size='sm'
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        aria-label='Filter by category'
        style={{ maxWidth: 130, fontSize: '0.82rem', borderRadius: '8px' }}
      >
        <option value=''>All Categories</option>
        {categories?.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </Form.Select>
      <InputGroup size='sm'>
        <Form.Control
          type='text'
          name='q'
          onChange={(e) => setKeyword(e.target.value)}
          value={keyword}
          placeholder='Search products...'
          aria-label='Search products'
          style={{ borderRadius: '8px 0 0 8px', minWidth: 140 }}
        />
        <Button
          type='submit'
          variant='warning'
          aria-label='Submit search'
          style={{ borderRadius: '0 8px 8px 0' }}
        >
          <FaSearch />
        </Button>
      </InputGroup>
    </Form>
  );
};

export default SearchBox;
