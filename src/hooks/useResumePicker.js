import { createContext, useContext } from "react";

/**
 * The picker's shared context — created once here so both the provider and
 * its triggers can reach it without a circular import.
 */
export const ResumePickerContext = createContext({ openResume: () => {} });

/**
 * Opens the resume role picker. Safe to call even outside the provider
 * (the default context is a no-op), so triggers never crash in tests.
 */
export default function useResumePicker() {
  return useContext(ResumePickerContext);
}