import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEmployees, useEmployee } from './use-employees';
import { employeesApi } from '../lib/api/employees';

// Mock the API
vi.mock('../lib/api/employees', () => ({
  employeesApi: {
    getAll: vi.fn(),
    getById: vi.fn(),
  },
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useEmployees', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches employees successfully', async () => {
    const mockData = {
      data: [
        { id: '1', firstName: 'John', lastName: 'Doe' },
        { id: '2', firstName: 'Jane', lastName: 'Smith' },
      ],
      meta: { total: 2, page: 1, limit: 20, totalPages: 1 },
    };

    (employeesApi.getAll as any).mockResolvedValue(mockData);

    const { result } = renderHook(() => useEmployees(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockData);
    expect(employeesApi.getAll).toHaveBeenCalled();
  });
});

