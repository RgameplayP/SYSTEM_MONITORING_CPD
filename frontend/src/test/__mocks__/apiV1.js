// src/test/__mocks__/apiV1.js
import { vi } from 'vitest'

// Exportar el mock que será usado por todos los tests
const mockApiV1 = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  interceptors: {
    response: {
      use: vi.fn()
    }
  }
}

export default mockApiV1