"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function TopProgressBar() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hasInitialized, setHasInitialized] = useState(false);
  const pathname = usePathname();

  // Mark as initialized after first render
  useEffect(() => {
    setHasInitialized(true);
  }, []);

  // Only show progress bar on navigation, not initial load
  useEffect(() => {
    if (hasInitialized) {
      setIsLoading(true);
      setProgress(0);

      // Simulate progress
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + Math.random() * 10;
        });
      }, 50);

      // Complete after route change
      const timer = setTimeout(() => {
        setProgress(100);
        setTimeout(() => {
          setIsLoading(false);
          setProgress(0);
        }, 200);
      }, 600);

      return () => {
        clearInterval(interval);
        clearTimeout(timer);
      };
    }
  }, [pathname, hasInitialized]);

  if (!isLoading || !hasInitialized) return null;

  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[9998] h-[3px] bg-transparent">
      <div 
        className="h-full bg-gradient-accent transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
