export type VisitOutcome =
  | 'successful'
  | 'no_contact'
  | 'closed'
  | 'follow_up';

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export interface Visit {
  id: string;
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  /** All shop-front photos (newest capture order). */
  photoUris: string[];
  /** First photo — kept for sync payload / older readers. */
  photoUri: string | null;
  createdAt: string;
  syncStatus: SyncStatus;
  syncAttempts: number;
  lastSyncError: string | null;
  syncedAt: string | null;
}

export interface CreateVisitInput {
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  photoUris: string[];
}

export const OUTCOME_LABELS: Record<VisitOutcome, string> = {
  successful: 'Successful',
  no_contact: 'No contact',
  closed: 'Shop closed',
  follow_up: 'Needs follow-up',
};

export const SYNC_LABELS: Record<SyncStatus, string> = {
  pending: 'Pending',
  syncing: 'Syncing',
  synced: 'Synced',
  failed: 'Failed',
};

export const MAX_VISIT_PHOTOS = 5;

type LegacyVisit = Partial<Visit> & {
  photoUri?: string | null;
  photoUris?: string[];
};

/** Normalize stored / legacy visits into the current shape. */
export function normalizeVisit(raw: LegacyVisit): Visit {
  const fromList = Array.isArray(raw.photoUris)
    ? raw.photoUris.filter((uri): uri is string => Boolean(uri))
    : [];
  const photoUris =
    fromList.length > 0
      ? fromList
      : raw.photoUri
        ? [raw.photoUri]
        : [];

  return {
    id: String(raw.id ?? ''),
    shopName: String(raw.shopName ?? ''),
    outcome: (raw.outcome as VisitOutcome) ?? 'successful',
    note: String(raw.note ?? ''),
    photoUris,
    photoUri: photoUris[0] ?? null,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    syncStatus: (raw.syncStatus as SyncStatus) ?? 'pending',
    syncAttempts: Number(raw.syncAttempts ?? 0),
    lastSyncError: raw.lastSyncError ?? null,
    syncedAt: raw.syncedAt ?? null,
  };
}

export function getVisitPhotos(visit: Pick<Visit, 'photoUris' | 'photoUri'>): string[] {
  if (visit.photoUris?.length) {
    return visit.photoUris;
  }
  return visit.photoUri ? [visit.photoUri] : [];
}
