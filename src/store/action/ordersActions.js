import { createAction, createAsyncThunk } from "@reduxjs/toolkit";

export const ASSIGN_COURIER = "orders/ASSIGN_COURIER";
export const REMOVE_ORDERS = "orders/REMOVE_ORDERS";
export const ADD_ORDER = "orders/ADD_ORDER";
export const FETCH_ORDERS = "orders/FETCH_ORDERS";

export const assignCourier = createAction(ASSIGN_COURIER);
export const removeOrders = createAction(REMOVE_ORDERS);
export const addOrder = createAction(ADD_ORDER);

export const fetchOrders = createAsyncThunk(
    FETCH_ORDERS,
    async () => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        const response = await fetch("/orders.json");
        if (!response.ok) throw new Error(`Сервер ответил ${response.status}`);
        return response.json();
    },
    { condition: (_, { getState }) => getState().orders.status !== "loading" }
);
