import type { Visit } from '../../types/visit';
import type { SyncResult } from '../fakeApi';
import {
  applySyncResult,
  markSyncing,
  needsSync,
  syncPendingVisits,
  type SyncTransport,
} from '../syncEngine';

function makeVisit(overrides: Partial<Visit> = {}): Visit {
  return {
    id: 'visit_1',
    shopName: 'Test Kirana',
    outcome: 'successful',
    note: 'Restocked',
    photoUris: [],
    photoUri: null,
    createdAt: '2026-03-18T10:00:00.000Z',
    syncStatus: 'pending',
    syncAttempts: 0,
    lastSyncError: null,
    syncedAt: null,
    ...overrides,
  };
}

describe('syncEngine', () => {
  it('marks pending and failed visits as needing sync', () => {
    expect(needsSync(makeVisit({ syncStatus: 'pending' }))).toBe(true);
    expect(needsSync(makeVisit({ syncStatus: 'failed' }))).toBe(true);
    expect(needsSync(makeVisit({ syncStatus: 'synced' }))).toBe(false);
    expect(needsSync(makeVisit({ syncStatus: 'syncing' }))).toBe(false);
  });

  it('applies a successful sync result', () => {
    const visit = markSyncing(makeVisit());
    const next = applySyncResult(
      visit,
      { ok: true, serverId: 'srv_1' },
      new Date('2026-03-18T11:00:00.000Z'),
    );

    expect(next.syncStatus).toBe('synced');
    expect(next.syncAttempts).toBe(1);
    expect(next.lastSyncError).toBeNull();
    expect(next.syncedAt).toBe('2026-03-18T11:00:00.000Z');
  });

  it('applies a failed sync result and keeps the visit for retry', () => {
    const visit = markSyncing(makeVisit({ syncAttempts: 2 }));
    const next = applySyncResult(visit, {
      ok: false,
      error: 'timeout',
      retryable: true,
    });

    expect(next.syncStatus).toBe('failed');
    expect(next.syncAttempts).toBe(3);
    expect(next.lastSyncError).toBe('timeout');
    expect(needsSync(next)).toBe(true);
  });

  it('syncs pending visits and retries failed ones via the transport', async () => {
    const calls: string[] = [];
    const transport: SyncTransport = async (payload) => {
      calls.push(payload.id);
      if (payload.id === 'visit_fail_once') {
        if (calls.filter((id) => id === 'visit_fail_once').length === 1) {
          return {
            ok: false,
            error: 'flaky network',
            retryable: true,
          } satisfies SyncResult;
        }
      }
      return { ok: true, serverId: `srv_${payload.id}` };
    };

    const firstPass = await syncPendingVisits(
      [
        makeVisit({ id: 'visit_ok' }),
        makeVisit({ id: 'visit_fail_once' }),
        makeVisit({ id: 'visit_already', syncStatus: 'synced', syncAttempts: 1 }),
      ],
      { transport },
    );

    expect(calls).toEqual(['visit_ok', 'visit_fail_once']);
    expect(firstPass.find((v) => v.id === 'visit_ok')?.syncStatus).toBe('synced');
    expect(firstPass.find((v) => v.id === 'visit_fail_once')?.syncStatus).toBe(
      'failed',
    );
    expect(firstPass.find((v) => v.id === 'visit_already')?.syncStatus).toBe(
      'synced',
    );

    const secondPass = await syncPendingVisits(firstPass, { transport });
    expect(calls).toEqual(['visit_ok', 'visit_fail_once', 'visit_fail_once']);
    expect(secondPass.find((v) => v.id === 'visit_fail_once')?.syncStatus).toBe(
      'synced',
    );
  });
});
