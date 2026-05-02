import { useState } from 'react';
import { Table, Button, Row, Col, Form, Modal, Badge } from 'react-bootstrap';
import { FaEdit, FaPlus, FaTrash, FaTag } from 'react-icons/fa';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import {
  useGetAllCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '../../slices/categoriesApiSlice';
import { toast } from 'react-toastify';
import Meta from '../../components/Meta';

const CategoryListScreen = () => {
  const { data: categories, isLoading, error, refetch } = useGetAllCategoriesQuery();
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: updating }] = useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: deleting }] = useDeleteCategoryMutation();

  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [current, setCurrent] = useState({ name: '', description: '', isActive: true });

  const openCreate = () => {
    setEditMode(false);
    setCurrent({ name: '', description: '', isActive: true });
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditMode(true);
    setCurrent({ ...cat });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!current.name.trim()) {
      toast.error('Category name is required');
      return;
    }
    try {
      if (editMode) {
        await updateCategory(current).unwrap();
        toast.success('Category updated');
      } else {
        await createCategory(current).unwrap();
        toast.success('Category created');
      }
      setShowModal(false);
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete category "${name}"? This cannot be undone.`)) {
      try {
        await deleteCategory(id).unwrap();
        toast.success('Category deleted');
        refetch();
      } catch (err) {
        toast.error(err?.data?.message || 'Delete failed');
      }
    }
  };

  return (
    <>
      <Meta title='Category Management | Admin' />
      <Row className='align-items-center mb-3'>
        <Col>
          <h1>
            <FaTag className='me-2' />
            Categories
          </h1>
        </Col>
        <Col className='text-end'>
          <Button onClick={openCreate} variant='primary'>
            <FaPlus className='me-2' />
            New Category
          </Button>
        </Col>
      </Row>

      {(creating || updating || deleting) && <Loader />}

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>{error?.data?.message || 'Error loading categories'}</Message>
      ) : (
        <Table striped bordered hover responsive className='table-sm'>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories?.map((cat) => (
              <tr key={cat._id}>
                <td style={{ fontSize: '0.75rem' }}>{cat._id}</td>
                <td>
                  <strong>{cat.name}</strong>
                </td>
                <td>{cat.description || '—'}</td>
                <td>
                  <Badge bg={cat.isActive ? 'success' : 'secondary'}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td>{cat.createdAt?.substring(0, 10)}</td>
                <td>
                  <Button
                    variant='light'
                    size='sm'
                    className='me-2'
                    onClick={() => openEdit(cat)}
                  >
                    <FaEdit />
                  </Button>
                  <Button
                    variant='danger'
                    size='sm'
                    onClick={() => handleDelete(cat._id, cat.name)}
                  >
                    <FaTrash style={{ color: 'white' }} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editMode ? 'Edit Category' : 'New Category'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className='mb-3' controlId='catName'>
              <Form.Label>
                Name <span className='text-danger'>*</span>
              </Form.Label>
              <Form.Control
                type='text'
                placeholder='e.g. Electronics'
                value={current.name}
                onChange={(e) => setCurrent({ ...current, name: e.target.value })}
                maxLength={60}
              />
            </Form.Group>
            <Form.Group className='mb-3' controlId='catDesc'>
              <Form.Label>Description</Form.Label>
              <Form.Control
                as='textarea'
                rows={3}
                placeholder='Optional description...'
                value={current.description}
                onChange={(e) =>
                  setCurrent({ ...current, description: e.target.value })
                }
              />
            </Form.Group>
            <Form.Check
              type='switch'
              id='catActive'
              label='Active (visible to users)'
              checked={current.isActive}
              onChange={(e) =>
                setCurrent({ ...current, isActive: e.target.checked })
              }
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant='secondary' onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant='primary' onClick={handleSave}>
            {editMode ? 'Update' : 'Create'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default CategoryListScreen;
