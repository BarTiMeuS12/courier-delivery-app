import { createSlice } from "@reduxjs/toolkit";
import { takeOrder, handOffOrder, removeOrder, removeOrders, addOrder, fetchOrders } from "../action/ordersActions";

const setCourier = (state, action) => {
    const { id, courier } = action.payload;
    const order = state.list.find((o) => o.id === id);

    if (order) {
        order.courier = courier;
    }
};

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
                state.error = action.payload ?? action.error.message;
            })

            .addCase(takeOrder, setCourier)
            .addCase(handOffOrder, setCourier)
            .addCase(removeOrder, (state, action) => {
                state.list = state.list.filter((o) => o.id !== action.payload);
            })
            .addCase(removeOrders, (state, action) => {
                const ids = action.payload;
                state.list = state.list.filter((o) => !ids.includes(o.id));
            })
            .addCase(addOrder, (state, action) => {
                const nextId = state.list.reduce((max, o) => Math.max(max, o.id), 0) + 1;
                state.list.push({ ...action.payload, id: nextId, courier: null });
            });
    }
});

export default ordersSlice.reducer;