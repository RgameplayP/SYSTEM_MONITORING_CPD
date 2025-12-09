// src/test/setup.js
import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Mock global de window.location
const mockWindowLocation = {
  hostname: 'localhost',
  protocol: 'http:',
  href: 'http://localhost:5173'
}

// Configurar window global
global.window = Object.create(window)
Object.defineProperty(window, 'location', {
  value: mockWindowLocation,
  writable: true
})

// Mock de localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

// Limpiar después de cada prueba
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  localStorageMock.getItem.mockClear()
  localStorageMock.setItem.mockClear()
  localStorageMock.removeItem.mockClear()
  localStorageMock.clear.mockClear()
})