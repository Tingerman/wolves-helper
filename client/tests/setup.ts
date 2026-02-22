import { vi } from 'vitest'
import { config } from '@vue/test-utils'

// 配置 Vue Test Utils
config.global.stubs = {
  Transition: false,
  'transition-group': false
}

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}

Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock
})

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }))
})

// Mock IntersectionObserver
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn()
  }))
})

// Mock ResizeObserver
Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn()
  }))
})

// Performance API mocks
Object.defineProperty(window, 'performance', {
  value: {
    now: vi.fn(() => Date.now())
  }
})

// Mock WebSocket for socket service tests
Object.defineProperty(window, 'WebSocket', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    send: vi.fn(),
    close: vi.fn()
  }))
})

// Mock Audio Context for audio tests
Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    createGain: vi.fn(() => ({
      connect: vi.fn(),
      disconnect: vi.fn()
    })),
    createOscillator: vi.fn(() => ({
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn()
    })),
    createAnalyser: vi.fn(() => ({
      connect: vi.fn(),
      disconnect: vi.fn()
    })),
    destination: {}
  }))
})

// Mock requestAnimationFrame for animation tests
vi.stubGlobal('requestAnimationFrame', vi.fn(callback => {
  const timestamp = performance.now()
  setTimeout(() => callback(timestamp), 0)
  return 1
}))

// Mock cancelAnimationFrame
vi.stubGlobal('cancelAnimationFrame', vi.fn())

// Mock console methods for cleaner test output
const originalConsole = { ...console }

beforeAll(() => {
  // Suppress expected console errors in tests
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    // Only log unexpected errors
    if (!args[0]?.includes?.(/* expected error patterns */)) {
      originalConsole.error(...args)
    }
  })
  
  vi.spyOn(console, 'warn').mockImplementation((...args) => {
    // Only log unexpected warnings
    if (!args[0]?.includes?.(/* expected warning patterns */)) {
      originalConsole.warn(...args)
    }
  })
})

afterAll(() => {
  vi.restoreAllMocks()
})

// Helper functions for testing
export const createMockPlayer = (overrides = {}) => ({
  seat: 1,
  nickname: 'Test Player',
  role: 1, // VILLAGER
  isAlive: true,
  isReady: false,
  ...overrides
})

export const createMockGameState = (overrides = {}) => ({
  isConnected: false,
  isConnecting: false,
  connectionError: null,
  currentPhase: 'lobby',
  players: new Map(),
  mySeat: 0,
  roomId: null,
  voteResults: new Map(),
  gameEndInfo: null,
  ...overrides
})

// Custom matchers for testing
expect.extend({
  toBeInRange(received: number, min: number, max: number) {
    const pass = received >= min && received <= max
    if (pass) {
      return {
        message: () => `expected ${received} not to be between ${min} and ${max}`,
        pass: true
      }
    } else {
      return {
        message: () => `expected ${received} to be between ${min} and ${max}`,
        pass: false
      }
    }
  },
  
  toBeValidRole(received: number) {
    const validRoles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] // RoleType enum values
    const pass = validRoles.includes(received)
    return {
      message: () => `expected ${received} to be a valid role`,
      pass
    }
  }
})

// Type definitions for custom matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeInRange(min: number, max: number): R
      toBeValidRole(): R
    }
  }
}