"use client";
import { store, command } from "@/store/store";
import { scoped } from "./selectors";
import { Command, Value } from "@/types/domain";
/** The interface boundary for replacing local collections with real APIs later. */
export const mockSchoolService = {
  async query(collection: string, filters: Record<string, Value> = {}) {
    return scoped(store.getState(), collection).filter((row) =>
      Object.entries(filters).every(([key, value]) => row[key] === value),
    );
  },
  async execute(input: Command) {
    await command(input);
  },
};
