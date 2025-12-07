'use client';
import { useMemo } from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from '.';

export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const context = useMemo(() => {
    return initializeFirebase();
  }, []);

  return <FirebaseProvider {...context}>{children}</FirebaseProvider>;
}
