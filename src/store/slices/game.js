import { createSlice } from "@reduxjs/toolkit";
import { levelFinished, resetRecords } from "../action/gameActions";

export const GAME_STORAGE_KEY = "courier-game";

const EMPTY_STATE = {
    bestTimes: {},
    unlockedLevel: 1
};

function loadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(GAME_STORAGE_KEY));
        return saved ? { ...EMPTY_STATE, ...saved } : EMPTY_STATE;
    } catch {
        return EMPTY_STATE;
    }
}

const gameSlice = createSlice({
    name: "game",

    initialState: loadState(),

    reducers: {},

    extraReducers: (builder) => {
        builder
            .addCase(levelFinished, (state, action) => {
                const { level, time } = action.payload;
                const best = state.bestTimes[level];

                if (best === undefined || time < best) {
                    state.bestTimes[level] = time;
                }
                state.unlockedLevel = Math.max(state.unlockedLevel, level + 1);
            })
            .addCase(resetRecords, () => EMPTY_STATE);
    }
});

export default gameSlice.reducer;