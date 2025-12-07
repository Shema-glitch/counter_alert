'use client';

import {
  collection,
  onSnapshot,
  query,
  where,
  type CollectionReference,
  type DocumentData,
  type Query,
  type Unsubscribe,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

type Options = {
  where?: [string, '==', any];
};

const deDupe = (arr: any[]) => [...new Set(arr)];

export function useCollection<T>(
  ref: CollectionReference | Query | null,
  opts?: Options
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ref === null) {
      setLoading(false);
      return;
    }

    let unsubscribe: Unsubscribe | undefined = undefined;

    try {
      const q = opts?.where ? query(ref, where(...opts.where)) : ref;

      unsubscribe = onSnapshot(q, (snapshot) => {
        const newData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as T[];
        setData(newData);
        setLoading(false);
      });
    } catch (e: any) {
      setLoading(false);
      console.error(e);
    }
    return () => unsubscribe?.();
  }, [opts, ref]);

  return { data, loading };
}
