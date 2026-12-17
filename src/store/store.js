import { combineReducers, configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/auth";
import ordersReducer from "./slices/orders";
import gameReducer, { GAME_STORAGE_KEY } from "./slices/game";

const rootReducer = combineReducers({
    auth: authReducer,
    orders: ordersReducer,
    game: gameReducer
});

const store = configureStore({
    reducer: rootReducer,
    devTools: true
});

let lastGameState = store.getState().game;
store.subscribe(() => {
    const gameState = store.getState().game;
    if (gameState === lastGameState) return;
    lastGameState = gameState;

    try {
        localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(gameState));
    } catch {
    }
});

export default store;