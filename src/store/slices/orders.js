import { createSlice } from "@reduxjs/toolkit";
import { assignCourier, removeOrders, addOrder, fetchOrders } from "../action/ordersActions";

const ordersSlice = createSlice({
    name: "orders",

    initialState: {
        list: [],
        status: "idle",
        error: null
    },

    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(fetchOrders.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.list = action.payload;
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message;
            })
            .addCase(assignCourier, (state, action) => {
                const order = state.list.find((o) => o.id === action.payload.id);
                if (order) order.courier = action.payload.courier;
            })
            .addCase(removeOrders, (state, action) => {
                state.list = state.list.filter((o) => !action.payload.includes(o.id));
            })
            .addCase(addOrder, (state, action) => {
                const id = Math.max(0, ...state.list.map((o) => o.id)) + 1;
                state.list.push({ ...action.payload, id, courier: null });
            });
    }
});

export default ordersSlice.reducer;
