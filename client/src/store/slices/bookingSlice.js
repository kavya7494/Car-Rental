import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const createBooking = createAsyncThunk('bookings/create', async (bookingData, { rejectWithValue }) => {
  try {
    const { data } = await API.post('/bookings', bookingData);
    return data.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Booking failed');
  }
});

export const fetchMyBookings = createAsyncThunk('bookings/fetchMy', async (params, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/bookings/my', { params });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch bookings');
  }
});

export const fetchBookingById = createAsyncThunk('bookings/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await API.get(`/bookings/${id}`);
    return data.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch booking');
  }
});

export const cancelBooking = createAsyncThunk('bookings/cancel', async ({ id, reason }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/bookings/${id}/cancel`, { reason });
    return data.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Cancellation failed');
  }
});

export const createPaymentOrder = createAsyncThunk('bookings/createOrder', async (bookingId, { rejectWithValue }) => {
  try {
    const { data } = await API.post('/payments/create-order', { bookingId });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Payment order failed');
  }
});

export const verifyPayment = createAsyncThunk('bookings/verifyPayment', async (paymentData, { rejectWithValue }) => {
  try {
    const { data } = await API.post('/payments/verify', paymentData);
    return data.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Payment verification failed');
  }
});

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: {
    bookings: [],
    selectedBooking: null,
    pagination: null,
    loading: false,
    paymentLoading: false,
    error: null
  },
  reducers: {
    clearBookingError(state) { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBooking.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createBooking.fulfilled, (state, action) => { state.loading = false; state.selectedBooking = action.payload; })
      .addCase(createBooking.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchMyBookings.pending, (state) => { state.loading = true; })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload.bookings;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchBookingById.pending, (state) => { state.loading = true; })
      .addCase(fetchBookingById.fulfilled, (state, action) => { state.loading = false; state.selectedBooking = action.payload; })
      .addCase(fetchBookingById.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.selectedBooking = action.payload;
        state.bookings = state.bookings.map((b) => b._id === action.payload._id ? action.payload : b);
      })
      .addCase(createPaymentOrder.pending, (state) => { state.paymentLoading = true; })
      .addCase(createPaymentOrder.fulfilled, (state) => { state.paymentLoading = false; })
      .addCase(createPaymentOrder.rejected, (state, action) => { state.paymentLoading = false; state.error = action.payload; })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.paymentLoading = false;
        state.selectedBooking = action.payload;
      });
  }
});

export const { clearBookingError } = bookingSlice.actions;
export default bookingSlice.reducer;
