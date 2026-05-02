import { Table, Button, Badge } from 'react-bootstrap';
import { FaTrash, FaEnvelope } from 'react-icons/fa';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import {
  useGetFeedbacksQuery,
  useUpdateFeedbackStatusMutation,
  useDeleteFeedbackMutation,
} from '../../slices/feedbackApiSlice';
import { toast } from 'react-toastify';
import Meta from '../../components/Meta';

const statusColors = { new: 'danger', read: 'warning', replied: 'success' };

const FeedbackListScreen = () => {
  const { data: feedbacks, isLoading, error, refetch } = useGetFeedbacksQuery();
  const [updateStatus] = useUpdateFeedbackStatusMutation();
  const [deleteFeedback] = useDeleteFeedbackMutation();

  const handleStatus = async (id, status) => {
    try {
      await updateStatus({ id, status }).unwrap();
      refetch();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this feedback?')) {
      try {
        await deleteFeedback(id).unwrap();
        refetch();
        toast.success('Feedback deleted');
      } catch {
        toast.error('Delete failed');
      }
    }
  };

  return (
    <>
      <Meta title='Feedback | Admin' />
      <h1>
        <FaEnvelope className='me-2' />
        Customer Feedback
      </h1>

      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant='danger'>{error?.data?.message || 'Error'}</Message>
      ) : (
        <Table striped bordered hover responsive className='table-sm'>
          <thead>
            <tr>
              <th>Date</th>
              <th>From</th>
              <th>Email</th>
              <th>Subject</th>
              <th>Message</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks?.map((fb) => (
              <tr key={fb._id}>
                <td>{fb.createdAt?.substring(0, 10)}</td>
                <td>{fb.name}</td>
                <td>{fb.email}</td>
                <td>{fb.subject}</td>
                <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {fb.message}
                </td>
                <td>
                  <Badge bg={statusColors[fb.status]}>{fb.status}</Badge>
                </td>
                <td>
                  <select
                    className='form-select form-select-sm d-inline-block me-1'
                    style={{ width: 'auto' }}
                    value={fb.status}
                    onChange={(e) => handleStatus(fb._id, e.target.value)}
                  >
                    <option value='new'>New</option>
                    <option value='read'>Read</option>
                    <option value='replied'>Replied</option>
                  </select>
                  <Button
                    variant='danger'
                    size='sm'
                    onClick={() => handleDelete(fb._id)}
                  >
                    <FaTrash style={{ color: 'white' }} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
};

export default FeedbackListScreen;
