import { beforeEach, describe, expect, it, vi } from 'vitest';
import { API_ENDPOINT, apiClient } from '@/lib/api';
import { createApiService } from '@/lib/api-factory';

vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  };
});

interface TestItem {
  id: number;
  name: string;
}

interface TestPayload {
  name: string;
}

describe('createApiService', () => {
  const service = createApiService<TestItem, TestPayload>(API_ENDPOINT.PROJECTS);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls GET ${endpoint}/${id} in getDetail and returns data.data', async () => {
    const mockItem: TestItem = { id: 42, name: 'Portfolio API' };
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: { success: true, message: 'OK', data: mockItem },
    });

    const result = await service.getDetail(42);

    expect(apiClient.get).toHaveBeenCalledWith('/projects/42');
    expect(result).toEqual(mockItem);
  });

  it('calls GET ${endpoint} in getAll and returns data.data', async () => {
    const mockItems: TestItem[] = [{ id: 1, name: 'Project 1' }];
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: { success: true, message: 'OK', data: mockItems },
    });

    const result = await service.getAll();

    expect(apiClient.get).toHaveBeenCalledWith('/projects');
    expect(result).toEqual(mockItems);
  });

  it('calls POST, PATCH, and DELETE with expected endpoints', async () => {
    const created: TestItem = { id: 7, name: 'New' };
    vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { data: created } });
    vi.mocked(apiClient.patch).mockResolvedValueOnce({ data: { data: { id: 7, name: 'Updated' } } });
    vi.mocked(apiClient.delete).mockResolvedValueOnce({ data: { data: { id: 7 } } });

    expect(await service.store({ name: 'New' })).toEqual(created);
    expect(apiClient.post).toHaveBeenCalledWith('/projects', { name: 'New' });

    expect(await service.update(7, { name: 'Updated' })).toEqual({ id: 7, name: 'Updated' });
    expect(apiClient.patch).toHaveBeenCalledWith('/projects/7', { name: 'Updated' });

    expect(await service.destroy(7)).toEqual({ id: 7 });
    expect(apiClient.delete).toHaveBeenCalledWith('/projects/7');
  });
});
