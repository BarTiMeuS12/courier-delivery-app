import { createAction, createAsyncThunk } from "@reduxjs/toolkit";

export const TAKE_ORDER = "orders/TAKE_ORDER";
export const HAND_OFF_ORDER = "orders/HAND_OFF_ORDER";
export const REMOVE_ORDER = "orders/REMOVE_ORDER";
export const REMOVE_ORDERS = "orders/REMOVE_ORDERS";
export const FETCH_ORDERS = "orders/FETCH_ORDERS";
export const ADD_ORDER = "orders/ADD_ORDER";
export const takeOrder = createAction(TAKE_ORDER);
export const handOffOrder = createAction(HAND_OFF_ORDER);
export const removeOrder = createAction(REMOVE_ORDER);
export const removeOrders = createAction(REMOVE_ORDERS);
export const addOrder = createAction(ADD_ORDER);

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const fetchOrders = createAsyncThunk(
    FETCH_ORDERS,
    async (_, { rejectWithValue }) => {
        try {
            await delay(800);

            const response = await fetch("/orders.json");

            if (!response.ok) {
                throw new Error(`сервер ответил ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            return rejectWithValue(`Не удалось загрузить заказы: ${error.message}`);
        }
    },
    {
        condition: (_, { getState }) => getState().orders.status !== "loading"
    }
);