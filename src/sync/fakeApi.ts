import type { Visit } from '../types/visit';

export type FakeApiConfig = {
  /** Probability of failure for each request (0–1). */
  failureRate: number;
  /** Artificial latency in ms. */
  latencyMs: number;
  /** When true, every request fails immediately (simulates offline). */
  forceOffline: boolean;
};

export type SyncPayload = Pick<
  Visit,
  'id' | 'shopName' | 'outcome' | 'note' | 'photoUri' | 'createdAt'
>;

export type SyncResult =
  | { ok: true; serverId: string }
  | { ok: false; error: string; retryable: boolean };

const DEFAULT_CONFIG: FakeApiConfig = {
  failureRate: 0.35,
  latencyMs: 700,
  forceOffline: false,
};

let config: FakeApiConfig = { ...DEFAULT_CONFIG };

export function getFakeApiConfig(): FakeApiConfig {
  return { ...config };
}

export function setFakeApiConfig(partial: Partial<FakeApiConfig>): FakeApiConfig {
  config = { ...config, ...partial };
  return getFakeApiConfig();
}

export function resetFakeApiConfig(): FakeApiConfig {
  config = { ...DEFAULT_CONFIG };
  return getFakeApiConfig();
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Local stub that pretends to POST a visit to a remote backend.
 * Failure rate and offline mode are controllable so reviewers can demo retry.
 */
export async function syncVisitToFakeEndpoint(
  payload: SyncPayload,
): Promise<SyncResult> {
  const { failureRate, latencyMs, forceOffline } = config;

  if (forceOffline) {
    return {
      ok: false,
      error: 'No network (forced offline)',
      retryable: true,
    };
  }

  await wait(latencyMs);

  if (Math.random() < failureRate) {
    return {
      ok: false,
      error: 'Upstream timeout from fake endpoint',
      retryable: true,
    };
  }

  return {
    ok: true,
    serverId: `srv_${payload.id}`,
  };
}
