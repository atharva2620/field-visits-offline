import {
  resetFakeApiConfig,
  setFakeApiConfig,
  syncVisitToFakeEndpoint,
} from '../fakeApi';

describe('fakeApi', () => {
  afterEach(() => {
    resetFakeApiConfig();
  });

  it('fails immediately when forceOffline is enabled', async () => {
    setFakeApiConfig({ forceOffline: true, latencyMs: 0 });

    const result = await syncVisitToFakeEndpoint({
      id: 'v1',
      shopName: 'A',
      outcome: 'successful',
      note: '',
      photoUri: null,
      createdAt: '2026-03-18T10:00:00.000Z',
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.retryable).toBe(true);
      expect(result.error).toMatch(/offline/i);
    }
  });

  it('succeeds when failure rate is zero', async () => {
    setFakeApiConfig({ forceOffline: false, failureRate: 0, latencyMs: 0 });

    const result = await syncVisitToFakeEndpoint({
      id: 'v2',
      shopName: 'B',
      outcome: 'closed',
      note: 'shutters down',
      photoUri: 'file://shop.jpg',
      createdAt: '2026-03-18T10:00:00.000Z',
    });

    expect(result).toEqual({ ok: true, serverId: 'srv_v2' });
  });
});
