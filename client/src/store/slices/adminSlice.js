import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const fetchDashboard = createAsyncThunk('admin/dashboard', async (_, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/admin/dashboard');
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load dashboard');
  }
});

export const fetchAdminCars = createAsyncThunk('admin/cars', async (params, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/admin/cars', { params });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch cars');
  }
});

export const addCar = createAsyncThunk('admin/addCar', async (formData, { rejectWithValue }) => {
  try {
    const { data } = await API.post('/admin/cars', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data.data.car;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add car');
  }
});

export const updateCar = createAsyncThunk('admin/updateCar', async ({ id, formData }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/cars/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data.data.car;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update car');
  }
});

export const deleteCar = createAsyncThunk('admin/deleteCar', async (id, { rejectWithValue }) => {
  try {
    await API.delete(`/admin/cars/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete car');
  }
});

export const fetchAdminBookings = createAsyncThunk('admin/bookings', async (params, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/admin/bookings', { params });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch bookings');
  }
});

export const updateBookingStatus = createAsyncThunk('admin/updateBooking', async ({ id, bookingStatus }, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/bookings/${id}`, { bookingStatus });
    return data.data.booking;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update booking');
  }
});

export const fetchAdminUsers = createAsyncThunk('admin/users', async (params, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/admin/users', { params });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch users');
  }
});

export const toggleBlockUser = createAsyncThunk('admin/toggleBlock', async (id, { rejectWithValue }) => {
  try {
    const { data } = await API.put(`/admin/users/${id}/block`);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to toggle user block');
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    dashboard: null,
    cars: [],
    bookings: [],
    users: [],
    carsPagination: null,
    bookingsPagination: null,
    usersPagination: null,
    loading: false,
    error: null
  },
  reducers: {
    clearAdminError(state) { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      // Dashboard
      .addCase(fetchDashboard.pending, (state) => { state.loading = true; })
      .addCase(fetchDashboard.fulfilled, (state, action) => { state.loading = false; state.dashboard = action.payload; })
      .addCase(fetchDashboard.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      // Cars
      .addCase(fetchAdminCars.pending, (state) => { state.loading = true; })
      .addCase(fetchAdminCars.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload.cars;
        state.carsPagination = action.payload.pagination;
      })
      .addCase(fetchAdminCars.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(addCar.fulfilled, (state, action) => { state.cars.unshift(action.payload); })
      .addCase(updateCar.fulfilled, (state, action) => {
        state.cars = state.cars.map((c) => c._id === action.payload._id ? action.payload : c);
      })
      .addCase(deleteCar.fulfilled, (state, action) => {
        state.cars = state.cars.filter((c) => c._id !== action.payload);
      })
      // Bookings
      .addCase(fetchAdminBookings.pending, (state) => { state.loading = true; })
      .addCase(fetchAdminBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload.bookings;
        state.bookingsPagination = action.payload.pagination;
      })
      .addCase(fetchAdminBookings.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(updateBookingStatus.fulfilled, (state, action) => {
        state.bookings = state.bookings.map((b) => b._id === action.payload._id ? action.payload : b);
      })
      // Users
      .addCase(fetchAdminUsers.pending, (state) => { state.loading = true; })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
        state.usersPagination = action.payload.pagination;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(toggleBlockUser.fulfilled, (state, action) => {
        state.users = state.users.map((u) => u._id === action.payload._id ? action.payload : u);
      });
  }
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
