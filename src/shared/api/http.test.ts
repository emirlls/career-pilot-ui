import type { InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, http } from './http';

vi.mock('@/shared/auth/tokenManager', () => ({
  tokenManager: { getValidAccessToken: async () => null, hasRefreshToken: () => false },
}));

describe('api', () => {
  const defaultAdapter = http.defaults.adapter;
  afterEach(() => {
    http.defaults.adapter = defaultAdapter;
  });

  const captureRequest = () => {
    const sent: InternalAxiosRequestConfig[] = [];
    http.defaults.adapter = async (config) => {
      sent.push(config);
      return { data: new Blob(), status: 200, statusText: 'OK', headers: {}, config };
    };
    return sent;
  };

  it('asks for the file itself when it downloads one, not for JSON about it', async () => {
    const sent = captureRequest();

    await api.download('/api/career-pilot/resume-documents/1/file');

    expect(sent[0].headers.get('Accept')).toBe('*/*');
    expect(sent[0].responseType).toBe('blob');
  });

  it('keeps asking for JSON on other requests', async () => {
    const sent = captureRequest();

    await api.get('/api/career-pilot/resume-documents');

    expect(sent[0].headers.get('Accept')).toBe('application/json');
  });
});
