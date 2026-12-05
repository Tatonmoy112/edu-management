"use client";
import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { Command, SchoolState } from "@/types/domain";
import { seed } from "@/lib/seed";
import { applyCommand } from "@/lib/commands";
import { migrateBranding } from "@/lib/branding";
const slice = createSlice({
  name: "school",
  initialState: seed(),
  reducers: {
    execute(state, action: PayloadAction<Command>) {
      applyCommand(state, action.payload);
    },
    restore(_state, action: PayloadAction<SchoolState>) {
      return migrateBranding(action.payload);
    },
    reset() {
      return seed();
    },
  },
});
export const store = configureStore({ reducer: slice.reducer });
export const { execute, restore, reset } = slice.actions;
export const useSchool = () => useSelector((state: SchoolState) => state);
export const useSchoolDispatch = () => useDispatch<typeof store.dispatch>();
export async function command(cmd: Command) {
  if (cmd.type !== "context")
    await new Promise((resolve) => setTimeout(resolve, 80));
  store.dispatch(execute(cmd));
}
