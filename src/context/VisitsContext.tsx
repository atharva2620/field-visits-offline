import NetInfo from '@react-native-community/netinfo';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getTodaysVisits } from '../storage/visitSelectors';
import { loadVisits, saveVisits } from '../storage/visitStorage';
import {
  getFakeApiConfig,
  setFakeApiConfig,
  type FakeApiConfig,
} from '../sync/fakeApi';
import { countUnsynced, syncPendingVisits } from '../sync/syncEngine';
import type { CreateVisitInput, Visit } from '../types/visit';

type VisitsContextValue = {
  visits: Visit[];
  todaysVisits: Visit[];
  loading: boolean;
  error: string | null;
  isOnline: boolean;
  isSyncing: boolean;
  unsyncedCount: number;
  apiConfig: FakeApiConfig;
  refresh: () => Promise<void>;
  addVisit: (input: CreateVisitInput) => Promise<Visit>;
  syncNow: () => Promise<void>;
  setForceOffline: (value: boolean) => void;
  setFailureRate: (value: number) => void;
};

const VisitsContext = createContext<VisitsContextValue | null>(null);

function createId(): string {
  return `visit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function VisitsProvider({ children }: { children: React.ReactNode }) {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [apiConfig, setApiConfigState] = useState(getFakeApiConfig());
  const syncLock = useRef(false);
  const visitsRef = useRef<Visit[]>([]);

  useEffect(() => {
    visitsRef.current = visits;
  }, [visits]);

  const persist = useCallback(async (next: Visit[]) => {
    visitsRef.current = next;
    setVisits(next);
    await saveVisits(next);
  }, []);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const stored = await loadVisits();
      visitsRef.current = stored;
      setVisits(stored);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load visits');
    } finally {
      setLoading(false);
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (syncLock.current) {
      return;
    }

    const config = getFakeApiConfig();
    if (config.forceOffline) {
      return;
    }

    syncLock.current = true;
    setIsSyncing(true);

    try {
      const current = visitsRef.current;
      const next = await syncPendingVisits(current);
      await persist(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      syncLock.current = false;
      setIsSyncing(false);
    }
  }, [persist]);

  const addVisit = useCallback(
    async (input: CreateVisitInput) => {
      const visit: Visit = {
        id: createId(),
        shopName: input.shopName.trim(),
        outcome: input.outcome,
        note: input.note.trim(),
        photoUri: input.photoUri,
        createdAt: new Date().toISOString(),
        syncStatus: 'pending',
        syncAttempts: 0,
        lastSyncError: null,
        syncedAt: null,
      };

      const next = [visit, ...visitsRef.current];
      await persist(next);

      // Kick sync without blocking the form submit.
      void syncNow();
      return visit;
    },
    [persist, syncNow],
  );

  const setForceOffline = useCallback((value: boolean) => {
    const next = setFakeApiConfig({ forceOffline: value });
    setApiConfigState(next);
    if (!value) {
      void syncNow();
    }
  }, [syncNow]);

  const setFailureRate = useCallback((value: number) => {
    const next = setFakeApiConfig({ failureRate: value });
    setApiConfigState(next);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(online);
      if (online && !getFakeApiConfig().forceOffline) {
        void syncNow();
      }
    });

    return unsubscribe;
  }, [syncNow]);

  // Periodic retry while there is backlog (field networks flap often).
  useEffect(() => {
    const timer = setInterval(() => {
      if (
        !syncLock.current &&
        !getFakeApiConfig().forceOffline &&
        countUnsynced(visitsRef.current) > 0
      ) {
        void syncNow();
      }
    }, 8000);

    return () => clearInterval(timer);
  }, [syncNow]);

  const todaysVisits = useMemo(() => getTodaysVisits(visits), [visits]);
  const unsyncedCount = useMemo(() => countUnsynced(visits), [visits]);

  const value = useMemo<VisitsContextValue>(
    () => ({
      visits,
      todaysVisits,
      loading,
      error,
      isOnline,
      isSyncing,
      unsyncedCount,
      apiConfig,
      refresh,
      addVisit,
      syncNow,
      setForceOffline,
      setFailureRate,
    }),
    [
      visits,
      todaysVisits,
      loading,
      error,
      isOnline,
      isSyncing,
      unsyncedCount,
      apiConfig,
      refresh,
      addVisit,
      syncNow,
      setForceOffline,
      setFailureRate,
    ],
  );

  return (
    <VisitsContext.Provider value={value}>{children}</VisitsContext.Provider>
  );
}

export function useVisits(): VisitsContextValue {
  const ctx = useContext(VisitsContext);
  if (!ctx) {
    throw new Error('useVisits must be used within VisitsProvider');
  }
  return ctx;
}
