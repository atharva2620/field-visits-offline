import type { Visit } from '../../types/visit';
import { getTodaysVisits, isSameLocalDay } from '../visitSelectors';

function makeVisit(createdAt: string, id: string): Visit {
  return {
    id,
    shopName: 'Shop',
    outcome: 'successful',
    note: '',
    photoUris: ['/tmp/shop.jpg'],
    photoUri: '/tmp/shop.jpg',
    createdAt,
    syncStatus: 'pending',
    syncAttempts: 0,
    lastSyncError: null,
    syncedAt: null,
  };
}

describe('visitSelectors', () => {
  it('detects same local day', () => {
    const now = new Date('2026-03-18T15:30:00');
    expect(isSameLocalDay('2026-03-18T08:00:00', now)).toBe(true);
    expect(isSameLocalDay('2026-03-17T23:00:00', now)).toBe(false);
  });

  it('returns only today visits newest first and keeps photo paths', () => {
    const now = new Date('2026-03-18T18:00:00');
    const visits = [
      makeVisit('2026-03-17T10:00:00', 'old'),
      makeVisit('2026-03-18T09:00:00', 'morning'),
      makeVisit('2026-03-18T12:00:00', 'noon'),
    ];

    const todays = getTodaysVisits(visits, now);
    expect(todays.map((v) => v.id)).toEqual(['noon', 'morning']);
    expect(todays[0].photoUri).toBe('/tmp/shop.jpg');
  });
});
