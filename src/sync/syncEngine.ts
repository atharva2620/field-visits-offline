import { getVisitPhotos, type Visit } from '../types/visit';
import {
  syncVisitToFakeEndpoint,
  type SyncPayload,
  type SyncResult,
} from './fakeApi';

export type SyncTransport = (payload: SyncPayload) => Promise<SyncResult>;

export type SyncEngineOptions = {
  transport?: SyncTransport;
  now?: () => Date;
};

function toPayload(visit: Visit): SyncPayload {
  const photos = getVisitPhotos(visit);
  return {
    id: visit.id,
    shopName: visit.shopName,
    outcome: visit.outcome,
    note: visit.note,
    photoUri: photos[0] ?? null,
    createdAt: visit.createdAt,
  };
}

export function needsSync(visit: Visit): boolean {
  return visit.syncStatus === 'pending' || visit.syncStatus === 'failed';
}

export function markSyncing(visit: Visit): Visit {
  return {
    ...visit,
    syncStatus: 'syncing',
  };
}

export function applySyncResult(
  visit: Visit,
  result: SyncResult,
  now = new Date(),
): Visit {
  if (result.ok) {
    return {
      ...visit,
      syncStatus: 'synced',
      syncAttempts: visit.syncAttempts + 1,
      lastSyncError: null,
      syncedAt: now.toISOString(),
    };
  }

  return {
    ...visit,
    syncStatus: 'failed',
    syncAttempts: visit.syncAttempts + 1,
    lastSyncError: result.error,
    syncedAt: null,
  };
}

/**
 * Attempts to sync every visit that is pending or failed.
 * Processes sequentially so reviewers can watch status transitions.
 */
export async function syncPendingVisits(
  visits: Visit[],
  options: SyncEngineOptions = {},
): Promise<Visit[]> {
  const transport = options.transport ?? syncVisitToFakeEndpoint;
  const now = options.now ?? (() => new Date());

  const next = [...visits];

  for (let i = 0; i < next.length; i += 1) {
    const visit = next[i];
    if (!needsSync(visit)) {
      continue;
    }

    next[i] = markSyncing(visit);
    const result = await transport(toPayload(visit));
    next[i] = applySyncResult(next[i], result, now());
  }

  return next;
}

export function countUnsynced(visits: Visit[]): number {
  return visits.filter(needsSync).length;
}
