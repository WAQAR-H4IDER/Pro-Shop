import { FEEDBACK_URL } from '../constants';
import { apiSlice } from './apiSlice';

export const feedbackApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    submitFeedback: builder.mutation({
      query: (data) => ({
        url: FEEDBACK_URL,
        method: 'POST',
        body: data,
      }),
    }),
    getFeedbacks: builder.query({
      query: () => FEEDBACK_URL,
      keepUnusedDataFor: 5,
      providesTags: ['Feedbacks'],
    }),
    updateFeedbackStatus: builder.mutation({
      query: (data) => ({
        url: `${FEEDBACK_URL}/${data.id}`,
        method: 'PUT',
        body: { status: data.status },
      }),
      invalidatesTags: ['Feedbacks'],
    }),
    deleteFeedback: builder.mutation({
      query: (id) => ({
        url: `${FEEDBACK_URL}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Feedbacks'],
    }),
  }),
});

export const {
  useSubmitFeedbackMutation,
  useGetFeedbacksQuery,
  useUpdateFeedbackStatusMutation,
  useDeleteFeedbackMutation,
} = feedbackApiSlice;
