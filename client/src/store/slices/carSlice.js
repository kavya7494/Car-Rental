import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const fetchCars = createAsyncThunk('cars/fetchCars', async (params, { rejectWithValue }) => {
  try {
    const { data } = await API.get('/cars', { params });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch cars');
  }
});

export const fetchCarById = createAsyncThunk('cars/fetchCarById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await API.get(`/cars/${id}`);
    return data.data.car;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch car');
  }
});

export const checkAvailability = createAsyncThunk('cars/checkAvailability', async ({ id, pickupDate, dropDate }, { rejectWithValue }) => {
  try {
    const { data } = await API.post(`/cars/${id}/check-availability`, { pickupDate, dropDate });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Availability check failed');
  }
});

const carSlice = createSlice({
  name: 'cars',
  initialState: {
    cars: [],
    selectedCar: null,
    availability: null,
    pagination: null,
    loading: false,
    error: null
  },
  reducers: {
    clearSelectedCar(state) { state.selectedCar = null; state.availability = null; },
    clearAvailability(state) { state.availability = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCars.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCars.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload.cars;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCars.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchCarById.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCarById.fulfilled, (state, action) => { state.loading = false; state.selectedCar = action.payload; })
      .addCase(fetchCarById.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(checkAvailability.pending, (state) => { state.availability = null; })
      .addCase(checkAvailability.fulfilled, (state, action) => { state.availability = action.payload; })
      .addCase(checkAvailability.rejected, (state, action) => { state.error = action.payload; });
  }
});

export const { clearSelectedCar, clearAvailability } = carSlice.actions;
export default carSlice.reducer;
