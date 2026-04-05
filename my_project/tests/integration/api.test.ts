/**
 * Integration tests for src/services/api.ts
 * Uses msw (mock service worker) for HTTP interception.
 */
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

import { apiService, ApiError } from '@/services/api';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const BASE = process.env.NEXT_PUBLIC_API_URL ?? '';

describe('apiService.get', () => {
  it('should return parsed JSON for a 200 response', async () => {
    server.use(
      http.get(`${BASE}/api/test`, () =>
        HttpResponse.json({ id: 1, name: 'Alice' })
      )
    );
    const result = await apiService.get<{ id: number; name: string }>('/api/test');
    expect(result.ok).toBe(true);
    expect(result.status).toBe(200);
    expect(result.data).toEqual({ id: 1, name: 'Alice' });
  });

  it('should throw ApiError with the correct status code on 404', async () => {
    server.use(
      http.get(`${BASE}/api/missing`, () =>
        HttpResponse.json({ message: 'Not found' }, { status: 404 })
      )
    );
    await expect(apiService.get('/api/missing')).rejects.toMatchObject({
      name: 'ApiError',
      statusCode: 404,
      message: 'Not found',
    });
  });

  it('should throw ApiError on 500 with fallback message', async () => {
    server.use(
      http.get(`${BASE}/api/broken`, () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(apiService.get('/api/broken')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('apiService.post', () => {
  it('should send a JSON body and return the created resource', async () => {
    server.use(
      http.post(`${BASE}/api/users`, async ({ request }) => {
        const body = await request.json() as { name: string };
        return HttpResponse.json({ id: 42, name: body.name }, { status: 201 });
      })
    );
    const result = await apiService.post<{ id: number; name: string }>('/api/users', {
      name: 'Bob',
    });
    expect(result.status).toBe(201);
    expect(result.data).toEqual({ id: 42, name: 'Bob' });
  });

  it('should throw ApiError with validation details on 422', async () => {
    server.use(
      http.post(`${BASE}/api/users`, () =>
        HttpResponse.json(
          { message: 'Validation failed', details: { name: ['Required'] } },
          { status: 422 }
        )
      )
    );
    await expect(apiService.post('/api/users', {})).rejects.toMatchObject({
      statusCode: 422,
      message: 'Validation failed',
    });
  });
});

describe('apiService.delete', () => {
  it('should succeed on 204 no-content response', async () => {
    server.use(
      http.delete(`${BASE}/api/users/1`, () => new HttpResponse(null, { status: 204 }))
    );
    // 204 returns null body — should not throw
    const result = await apiService.delete('/api/users/1');
    expect(result.status).toBe(204);
  });
});
