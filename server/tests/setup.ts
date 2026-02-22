import { vi } from 'vitest'

// Mock WebSocket for socket tests
const mockWebSocket = {
  send: vi.fn(),
  close: vi.fn(),
  on: vi.fn(),
  off: vi.fn()
}

vi.stubGlobal('WebSocket', vi.fn(() => mockWebSocket))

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

// Mock performance API
Object.defineProperty(global, 'performance', {
  value: {
    now: vi.fn(() => Date.now())
  }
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

export const createMockSocket = (overrides = {}) => ({
  id: 'test-socket-id',
  join: vi.fn(),
  leave: vi.fn(),
  emit: vi.fn(),
  to: vi.fn(() => ({
    emit: vi.fn()
  })),
  broadcast: {
    to: vi.fn(() => ({
      emit: vi.fn()
    }))
  },
  ...overrides
})

export const createMockRoom = (overrides = {}) => ({
  id: 'test-room',
  players: new Map(),
  gameEngine: null,
  isGameStarted: false,
  ...overrides
})

// Custom matchers for testing
expect.extend({
  toBeValidSeatNumber(received: number) {
    const pass = received >= 1 && received <= 16
    return {
      message: () => `expected ${received} to be a valid seat number (1-16)`,
      pass
    }
  },
  
  toBeValidRole(received: number) {
    const validRoles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] // RoleType enum values
    const pass = validRoles.includes(received)
    return {
      message: () => `expected ${received} to be a valid role`,
      pass
    }
  },
  
  toBeGamePhase(received: string) {
    const validPhases = ['lobby', 'night', 'daystart', 'voting', 'gameend']
    const pass = validPhases.includes(received)
    return {
      message: () => `expected ${received} to be a valid game phase`,
      pass
    }
  }
})

// Type definitions for custom matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidSeatNumber(): R
      toBeValidRole(): R
      toBeGamePhase(): R
    }
  }
}

// Mock timers for timeout tests
export const setupTimerMocks = () => {
  vi.useFakeTimers()
  
  return {
    advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms),
    runAllTimers: () => vi.runAllTimers(),
    clearAllTimers: () => vi.clearAllTimers()
  }
}