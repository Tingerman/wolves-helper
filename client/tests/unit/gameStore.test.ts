import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '@/stores/gameStore'
import { RoleType, GamePhase } from '@/types'

// Mock socket service
vi.mock('@/services/socketService', () => ({
  socketService: {
    connect: vi.fn(),
    disconnect: vi.fn(),
    joinRoom: vi.fn(),
    leaveRoom: vi.fn(),
    sendMessage: vi.fn(),
    on: vi.fn(),
    off: vi.fn()
  }
}))

// Mock audio service
vi.mock('@/services/audioService', () => ({
  audioService: {
    playPhaseSound: vi.fn(),
    playRoleActionSound: vi.fn(),
    setMuted: vi.fn(),
    setMasterVolume: vi.fn()
  }
}))

describe('gameStore', () => {
  beforeEach(() => {
    // 创建一个新的 pinia 实例并设置为活动实例
    setActivePinia(createPinia())
    
    // 重置所有mock
    vi.clearAllMocks()
  })

  describe('state management', () => {
    it('should initialize with correct default values', () => {
      const store = useGameStore()
      
      expect(store.state.isConnected).toBe(false)
      expect(store.state.isConnecting).toBe(false)
      expect(store.state.connectionError).toBeNull()
      expect(store.state.currentPhase).toBe('lobby')
      expect(store.state.players.size).toBe(0)
      expect(store.state.mySeat).toBe(0)
      expect(store.state.roomId).toBeNull()
    })
  })

  describe('socket connection', () => {
    it('should handle socket connection', async () => {
      const store = useGameStore()
      
      await store.connectSocket('ws://localhost:3000')
      
      expect(store.state.isConnecting).toBe(false)
      expect(store.state.isConnected).toBe(true)
    })

    it('should handle connection error', async () => {
      const store = useGameStore()
      const socketService = await import('@/services/socketService')
      
      // Mock connection error
      socketService.socketService.connect.mockRejectedValue(new Error('Connection failed'))
      
      await expect(store.connectSocket('ws://localhost:3000')).rejects.toThrow('Connection failed')
      expect(store.state.connectionError).toBe('Connection failed')
    })
  })

  describe('room management', () => {
    it('should join room successfully', async () => {
      const store = useGameStore()
      const socketService = await import('@/services/socketService')
      
      // Mock successful join
      socketService.socketService.joinRoom.mockResolvedValue({ roomId: 'test-room' })
      
      await store.joinRoom('test-room', 'Test Player')
      
      expect(store.state.roomId).toBe('test-room')
      expect(store.state.players.size).toBeGreaterThan(0)
    })

    it('should leave room', async () => {
      const store = useGameStore()
      const socketService = await import('@/services/socketService')
      
      // Setup initial state
      store.state.roomId = 'test-room'
      
      await store.leaveRoom()
      
      expect(socketService.socketService.leaveRoom).toHaveBeenCalled()
      expect(store.state.roomId).toBeNull()
    })
  })

  describe('game phase management', () => {
    it('should handle phase transitions', () => {
      const store = useGameStore()
      const audioService = await import('@/services/audioService')
      
      store.setCurrentPhase(GamePhase.NIGHT)
      
      expect(store.state.currentPhase).toBe('night')
      expect(audioService.audioService.playPhaseSound).toHaveBeenCalledWith(GamePhase.NIGHT)
    })

    it('should handle game end with winner', () => {
      const store = useGameStore()
      
      const endInfo = {
        winner: 'good',
        reason: '所有狼人被放逐',
        statistics: {
          goodVotes: 3,
          evilVotes: 1,
          totalRounds: 3
        }
      }
      
      store.setGameEndInfo(endInfo)
      
      expect(store.state.gameEndInfo).toEqual(endInfo)
    })
  })

  describe('player management', () => {
    it('should add and update players', () => {
      const store = useGameStore()
      
      const player = {
        seat: 1,
        nickname: 'Test Player',
        role: RoleType.VILLAGER,
        isAlive: true,
        isReady: false
      }
      
      store.updatePlayer(player)
      
      expect(store.state.players.get(1)).toEqual(player)
    })

    it('should handle player ready state', () => {
      const store = useGameStore()
      
      const player = {
        seat: 1,
        nickname: 'Test Player',
        role: RoleType.VILLAGER,
        isAlive: true,
        isReady: false
      }
      
      store.updatePlayer(player)
      store.setPlayerReady(1, true)
      
      expect(store.state.players.get(1)?.isReady).toBe(true)
    })
  })

  describe('night actions', () => {
    it('should handle night action submission', () => {
      const store = useGameStore()
      const socketService = await import('@/services/socketService')
      
      store.submitNightAction('kill', 2)
      
      expect(socketService.socketService.sendMessage).toHaveBeenCalledWith('nightAction', {
        action: 'kill',
        target: 2
      })
    })

    it('should validate night actions', () => {
      const store = useGameStore()
      
      // Setup players
      store.updatePlayer({
        seat: 1,
        nickname: 'Player 1',
        role: RoleType.WOLF,
        isAlive: true,
        isReady: false
      })
      
      store.updatePlayer({
        seat: 2,
        nickname: 'Player 2',
        role: RoleType.VILLAGER,
        isAlive: true,
        isReady: false
      })
      
      store.state.mySeat = 1
      
      const isValid = store.canSubmitNightAction('kill', 2)
      expect(isValid).toBe(true)
    })
  })

  describe('voting system', () => {
    it('should submit vote', () => {
      const store = useGameStore()
      const socketService = await import('@/services/socketService')
      
      store.submitVote(3)
      
      expect(socketService.socketService.sendMessage).toHaveBeenCalledWith('vote', {
        targetSeat: 3
      })
    })

    it('should count votes correctly', () => {
      const store = useGameStore()
      
      // Setup vote results
      const voteResults = new Map([
        [1, 3],
        [2, 2],
        [3, 1]
      ])
      
      store.setVoteResults(voteResults)
      
      expect(store.state.voteResults).toEqual(voteResults)
    })
  })

  describe('disconnection handling', () => {
    it('should clean up on disconnect', async () => {
      const store = useGameStore()
      const socketService = await import('@/services/socketService')
      
      // Setup some state
      store.state.roomId = 'test-room'
      store.state.mySeat = 1
      
      await store.disconnect()
      
      expect(socketService.socketService.disconnect).toHaveBeenCalled()
      expect(store.state.roomId).toBeNull()
      expect(store.state.mySeat).toBe(0)
    })
  })
})

// 性能测试
describe('gameStore performance', () => {
  it('should handle large number of players efficiently', () => {
    const store = useGameStore()
    
    const startTime = performance.now()
    
    // Add 16 players
    for (let i = 1; i <= 16; i++) {
      store.updatePlayer({
        seat: i,
        nickname: `Player ${i}`,
        role: RoleType.VILLAGER,
        isAlive: true,
        isReady: false
      })
    }
    
    const endTime = performance.now()
    const duration = endTime - startTime
    
    expect(duration).toBeLessThan(100) // Should complete in under 100ms
    expect(store.state.players.size).toBe(16)
  })

  it('should handle rapid state updates', () => {
    const store = useGameStore()
    
    const startTime = performance.now()
    
    // Rapid state updates
    for (let i = 0; i < 1000; i++) {
      store.setCurrentPhase(i % 2 === 0 ? GamePhase.DAYSTART : GamePhase.NIGHT)
    }
    
    const endTime = performance.now()
    const duration = endTime - startTime
    
    expect(duration).toBeLessThan(500) // Should complete in under 500ms
  })
})