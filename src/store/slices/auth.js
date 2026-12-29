import { createSlice } from "@reduxjs/toolkit";
import { setUser, logoutUser } from "../action/authActions";

const authSlice = createSlice({
    name: "auth",

    initialState: { user: null },

    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(setUser, (state, action) => {
                state.user = action.payload;
            })
            .addCase(logoutUser, (state) => {
                state.user = null;
            });
    }
});

export default authSlice.reducer;
