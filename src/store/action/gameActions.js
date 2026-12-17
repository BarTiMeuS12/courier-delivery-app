import { createAction } from "@reduxjs/toolkit";

export const LEVEL_FINISHED = "game/LEVEL_FINISHED";
export const RESET_RECORDS = "game/RESET_RECORDS";

export const levelFinished = createAction(LEVEL_FINISHED);
export const resetRecords = createAction(RESET_RECORDS);