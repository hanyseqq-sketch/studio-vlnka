import type { Service, Stylist } from "./types";

// API call function - in production this would fetch from the Express API
export const api = async <T>(endpoint: string): Promise<T> => {
  // Mock implementation - would use fetch or axios in production
  if (endpoint === "/api/services") {
    return [] as T;
  }
  if (endpoint === "/api/stylists") {
    return [] as T;
  }
  return {} as T;
};

export type { Service, Stylist };
