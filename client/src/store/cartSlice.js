import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchCart = createAsyncThunk(
    'cart/fetch',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/cart/');
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data);
        }
    }
);

export const addToCart = createAsyncThunk(
    'cart/add',
    async (item, { rejectWithValue }) => {
        try {
            const response = await api.post('/cart/', item);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data);
        }
    }
);

export const updateCartItem = createAsyncThunk(
    'cart/update',
    async ({ id, quantity }, { rejectWithValue }) => {
        try {
            const response = await api.patch(`/cart/${id}/`, { quantity });
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data);
        }
    }
);

export const removeFromCart = createAsyncThunk(
    'cart/remove',
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/cart/${id}/`);
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data);
        }
    }
);

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        items: [],
        loading: false,
        error: null,
    },
    reducers: {
        clearCart: (state) => {
            state.items = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCart.pending, (state) => { state.loading = true; })
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.results || action.payload;
            })
            .addCase(fetchCart.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                const existingIndex = state.items.findIndex(i => i.id === action.payload.id);
                if (existingIndex >= 0) {
                    state.items[existingIndex] = action.payload;
                } else {
                    state.items.push(action.payload);
                }
            })
            .addCase(updateCartItem.fulfilled, (state, action) => {
                const index = state.items.findIndex(i => i.id === action.payload.id);
                if (index >= 0) state.items[index] = action.payload;
            })
            .addCase(removeFromCart.fulfilled, (state, action) => {
                state.items = state.items.filter(i => i.id !== action.payload);
            });
    },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
