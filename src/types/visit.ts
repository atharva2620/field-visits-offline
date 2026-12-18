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
  photoUri: string | null;
}

export const OUTCOME_LABELS: Record<VisitOutcome, string> = {
  successful: 'Successful',
  no_contact: 'No contact',
  closed: 'Shop closed',
  follow_up: 'Needs follow-up',
};

export const SYNC_LABELS: Record<SyncStatus, string> = {
  pending: 'Pending sync',
  syncing: 'Syncing…',
  synced: 'Synced',
  failed: 'Sync failed',
};
