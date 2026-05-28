import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../api/BaseQuery';

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery,
  tagTypes: [
    'AccountInfo',
    'VolunteerProfile',
    'OrganizerProfile',
  ],
  endpoints: () => ({})
});

export default baseApi;
