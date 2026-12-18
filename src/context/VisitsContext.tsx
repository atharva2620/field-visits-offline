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
import { loadAgentName } from '../storage/agentStorage';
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
  agentName: string;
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
  updateVisit: (id: string, input: CreateVisitInput) => Promise<Visit>;
  deleteVisit: (id: string) => Promise<void>;
  getVisitById: (id: string) => Visit | undefined;
  syncNow: () => Promise<void>;
  setForceOffline: (value: boolean) => void;
  setFailureRate: (value: number) => void;
};

const VisitsContext = createContext<VisitsContextValue | null>(null);

function createId(): string {
  return `visit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function VisitsProvider({ children }: { children: React.ReactNode }) {
  const [agentName, setAgentName] = useState('Atharva');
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
      const [stored, name] = await Promise.all([loadVisits(), loadAgentName()]);
      visitsRef.current = stored;
      setVisits(stored);
      setAgentName(name);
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
      // Always re-read from storage so sync never overwrites a just-saved visit.
      const latest = await loadVisits();
      const merged =
        latest.length >= visitsRef.current.length ? latest : visitsRef.current;
      const next = await syncPendingVisits(merged);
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
      const photoUris = input.photoUris.filter(Boolean);
      const visit: Visit = {
        id: createId(),
        shopName: input.shopName.trim(),
        outcome: input.outcome,
        note: input.note.trim(),
        photoUris,
        photoUri: photoUris[0] ?? null,
        createdAt: new Date().toISOString(),
        syncStatus: 'pending',
        syncAttempts: 0,
        lastSyncError: null,
        syncedAt: null,
      };

      // Persist first and wait — refresh must still see this visit.
      const next = [visit, ...visitsRef.current];
      await persist(next);

      void syncNow();
      return visit;
    },
    [persist, syncNow],
  );

  const updateVisit = useCallback(
    async (id: string, input: CreateVisitInput) => {
      const existing = visitsRef.current.find((v) => v.id === id);
      if (!existing) {
        throw new Error('Visit not found');
      }

      const photoUris = input.photoUris.filter(Boolean);
      const updated: Visit = {
        ...existing,
        shopName: input.shopName.trim(),
        outcome: input.outcome,
        note: input.note.trim(),
        photoUris,
        photoUri: photoUris[0] ?? null,
        // Edited content must be re-uploaded.
        syncStatus: 'pending',
        lastSyncError: null,
        syncedAt: null,
      };

      const next = visitsRef.current.map((v) => (v.id === id ? updated : v));
      await persist(next);
      void syncNow();
      return updated;
    },
    [persist, syncNow],
  );

  const deleteVisit = useCallback(
    async (id: string) => {
      const next = visitsRef.current.filter((v) => v.id !== id);
      await persist(next);
    },
    [persist],
  );

  const getVisitById = useCallback(
    (id: string) => visits.find((v) => v.id === id),
    [visits],
  );

  const setForceOffline = useCallback(
    (value: boolean) => {
      const next = setFakeApiConfig({ forceOffline: value });
      setApiConfigState(next);
      if (!value) {
        void syncNow();
      }
    },
    [syncNow],
  );

  const setFailureRate = useCallback((value: number) => {
    const next = setFakeApiConfig({ failureRate: value });
    setApiConfigState(next);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = Boolean(
        state.isConnected && state.isInternetReachable !== false,
      );
      setIsOnline(online);
      if (online && !getFakeApiConfig().forceOffline) {
        void syncNow();
      }
    });

    return unsubscribe;
  }, [syncNow]);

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
      agentName,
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
      updateVisit,
      deleteVisit,
      getVisitById,
      syncNow,
      setForceOffline,
      setFailureRate,
    }),
    [
      agentName,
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
      updateVisit,
      deleteVisit,
      getVisitById,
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
