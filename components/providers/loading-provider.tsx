"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

/**
 * Lightweight loading context for one-off "busy" states.
 *
 * The site previously rendered a full-screen splash for a fixed 1.5s on first
 * load and 800ms on every route change. That delay was artificial — it made
 * every page feel slow and pushed back the largest contentful paint — so it
 * has been removed. Navigation feedback now comes from TopProgressBar, and
 * each page renders its own skeleton or empty state while data arrives.
 */
interface LoadingContextType {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

const LoadingContext = createContext<LoadingContextType>({
  isLoading: false,
  setLoading: () => {},
});

export const useLoading = () => useContext(LoadingContext);

export default function LoadingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const setLoading = useCallback((loading: boolean) => setIsLoading(loading), []);
  const value = useMemo(() => ({ isLoading, setLoading }), [isLoading, setLoading]);

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
}
