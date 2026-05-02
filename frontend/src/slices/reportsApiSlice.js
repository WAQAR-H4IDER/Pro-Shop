import { REPORTS_URL } from '../constants';
import { apiSlice } from './apiSlice';

export const reportsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getReportsSummary: builder.query({
      query: () => `${REPORTS_URL}/summary`,
      keepUnusedDataFor: 10,
    }),
  }),
});

export const { useGetReportsSummaryQuery } = reportsApiSlice;
