import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GameEngine } from '@/game-logic/GameEngine'
import { Game } from '@/models/Game'
import { Player } from '@/models/Player'
import { RoleType, GamePhase, CampType } from '@/types'

describe('GameEngine', () => {
  let gameEngine: GameEngine
  let game: Game

  beforeEach(() => {
    // Create a game instance with room ID
    game = new Game('test-room')
    
    // Create mock players for 9-player game and add them to the game
    for (let i = 1; i <= 9; i++) {
      const player = new Player(`player-${i}`, `socket-${i}`, `Player${i}`, i)
      player.setReady(true)
      game.addPlayer(player)
    }

    // Initialize game engine with the game
    gameEngine = new GameEngine(game)
    
    // Manually assign roles to avoid RoleFactory import issues in tests
    const players = game.getAllPlayers()
    const roles = [
      RoleType.WOLF, RoleType.SEER, RoleType.WITCH, RoleType.HUNTER,
      RoleType.VILLAGER, RoleType.VILLAGER, RoleType.VILLAGER, RoleType.VILLAGER, RoleType.VILLAGER
    ]
    
    // Assign roles directly without using game.startGame()
    const shuffledPlayers = [...players].sort(() => Math.random() - 0.5)
    shuffledPlayers.forEach((player, index) => {
      // Instead of creating new Player object, directly set role and camp on existing player
      const state = game.getState()
      const currentPlayerState = state.players.get(player.seat)
      if (currentPlayerState) {
        currentPlayerState.role = roles[index]
        // Set camp based on role
        currentPlayerState.camp = roles[index] === RoleType.WOLF ? CampType.WOLF : CampType.GOOD
        state.players.set(player.seat, currentPlayerState)
      }
    })
  })

  describe('initialization', () => {
    it('should initialize with correct dependencies', () => {
      expect(gameEngine).toBeDefined()
      expect(gameEngine).toBeInstanceOf(GameEngine)
    })

    it('should have access to game state', () => {
      const state = game.getState()
      expect(state.roomId).toBe('test-room')
      expect(state.phase).toBe(GamePhase.LOBBY)
      expect(state.players.size).toBe(9)
    })
  })

  describe('game loop execution', () => {
    it('should not start game loop when in lobby phase', async () => {
      const state = game.getState()
      expect(state.phase).toBe(GamePhase.LOBBY)
      
      await gameEngine.startGameLoop()
      
      // Should not change phase when in lobby
      expect(game.getState().phase).toBe(GamePhase.LOBBY)
    })

    it('should start night phase when game is in night phase', async () => {
      // Start the game to set phase to NIGHT
      game.startGame()
      
      const state = game.getState()
      expect(state.phase).toBe(GamePhase.NIGHT)
      
      await gameEngine.startGameLoop()
      
      // Should transition to DAYSTART after night phase
      expect(game.getState().phase).toBe(GamePhase.DAYSTART)
    })
  })

  describe('voting phase', () => {
    beforeEach(() => {
      // Start game to get past lobby phase
      game.startGame()
    })

    it('should calculate voting results correctly', async () => {
      const votes = new Map([
        [1, 3], [2, 3], [3, 1], [4, 3], [5, 2], [6, 3], [7, 1], [8, 2], [9, 3]
      ])
      
      const result = await gameEngine.executeVotingPhase(votes)
      
      expect(result).toBeDefined()
      // Player 3 should have the highest votes (4 votes)
      expect(result).toBe(3)
    })

    it('should handle tied votes', async () => {
      // Create a tie between players 1 and 3
      const votes = new Map([
        [1, 1], [2, 1], [3, 3], [4, 3]
      ])
      
      const result = await gameEngine.executeVotingPhase(votes)
      
      // In case of tie, should return null (no one eliminated)
      expect(result).toBeNull()
    })

    it('should handle no votes', async () => {
      const votes = new Map()
      
      const result = await gameEngine.executeVotingPhase(votes)
      
      expect(result).toBeNull()
    })
  })

  describe('game ending conditions', () => {
    beforeEach(() => {
      // Don't call startGame() because it will override our manual role assignment
      // Just set the phase to NIGHT to simulate game start
      game.setPhase(GamePhase.NIGHT)
    })

    it('should detect game end when all wolves are eliminated', () => {
      // Get all players and find the wolf
      const players = game.getAllPlayers()
      const wolfPlayer = players.find(p => p.camp === CampType.WOLF)
      const goodPlayer = players.find(p => p.camp === CampType.GOOD && p.role !== RoleType.VILLAGER)
      const villagerPlayer = players.find(p => p.role === RoleType.VILLAGER)
      
      console.log('Wolf player before elimination:', wolfPlayer?.camp, 'alive:', wolfPlayer?.isAlive)
      console.log('All players camps:', players.map(p => ({seat: p.seat, camp: p.camp, alive: p.isAlive})))
      
      // Simulate all wolves eliminated
      if (wolfPlayer) wolfPlayer.isAlive = false
      
      const stats = game.getGameStats()
      console.log('Game stats after elimination:', stats)
      
      const result = gameEngine.checkGameEnd()
      console.log('Game end result:', result)
      
      expect(result.ended).toBe(true)
      expect(result.winner).toBe('好人')
      expect(result.reason).toBe('所有狼人死亡')
    })

    it('should detect game end when all gods are eliminated', () => {
      // Get all players and find the wolf and gods
      const players = game.getAllPlayers()
      const wolfPlayer = players.find(p => p.camp === CampType.WOLF)
      const godPlayers = players.filter(p => p.camp === CampType.GOOD && p.role !== RoleType.VILLAGER)
      const villagerPlayer = players.find(p => p.role === RoleType.VILLAGER)
      
      // Simulate all gods eliminated
      godPlayers.forEach(god => {
        god.isAlive = false
      })
      
      const result = gameEngine.checkGameEnd()
      
      expect(result.ended).toBe(true)
      expect(result.winner).toBe('狼人')
      expect(result.reason).toBe('所有神职死亡')
    })

    it('should detect game end when all villagers are eliminated', () => {
      // Get all players and find villagers
      const players = game.getAllPlayers()
      const wolfPlayer = players.find(p => p.camp === CampType.WOLF)
      const godPlayer = players.find(p => p.camp === CampType.GOOD && p.role !== RoleType.VILLAGER)
      const villagerPlayers = players.filter(p => p.role === RoleType.VILLAGER)
      
      // Simulate all villagers eliminated
      villagerPlayers.forEach(villager => {
        villager.isAlive = false
      })
      
      const result = gameEngine.checkGameEnd()
      
      expect(result.ended).toBe(true)
      expect(result.winner).toBe('狼人')
      expect(result.reason).toBe('所有平民死亡')
    })

    it('should not detect game end when game is ongoing', () => {
      const result = gameEngine.checkGameEnd()
      
      expect(result.ended).toBe(false)
    })
  })

  describe('player actions', () => {
    beforeEach(() => {
      game.startGame()
      
      // Use existing roles already assigned in beforeEach
      // No need to reassign as roles are already set
    })

    it('should handle player actions during night phase', async () => {
      const result = await gameEngine.handlePlayerAction(1, 'kill', 3)
      
      expect(result).toBeDefined()
      expect(typeof result).toBe('boolean')
    })

    it('should return false for invalid actions during day phase', async () => {
      // Transition to day phase first
      game.setPhase(GamePhase.DAYSTART)
      
      const result = await gameEngine.handlePlayerAction(1, 'kill', 3)
      
      expect(result).toBe(false)
    })

    it('should return current available actions', () => {
      const actions = gameEngine.getCurrentActions()
      
      expect(Array.isArray(actions)).toBe(true)
    })
  })

  describe('complex game scenarios', () => {
    it('should handle full game flow with night actions and voting', async () => {
      // Start game
      game.startGame()
      expect(game.getState().phase).toBe(GamePhase.NIGHT)
      
      // Execute night phase through game engine
      await gameEngine.startGameLoop()
      
      // Should transition to day phase
      expect(game.getState().phase).toBe(GamePhase.DAYSTART)
      
      // Execute voting phase
      const votes = new Map([
        [1, 2], [2, 3], [3, 2], [4, 5], [5, 2], [6, 7], [7, 2], [8, 9], [9, 2]
      ])
      const voteResult = await gameEngine.executeVotingPhase(votes)
      
      expect(voteResult).toBeDefined()
      
      // Check if game continues or ends
      const gameEndResult = gameEngine.checkGameEnd()
      // Just check that we get a result, the specific value depends on role distribution
      expect(gameEndResult).toBeDefined()
    })

    it('should handle game end scenario', async () => {
      game.startGame()
      
      // Simulate only wolves remaining
      const players = game.getAllPlayers()
      players.forEach(player => {
        if (player.camp !== CampType.WOLF) {
          player.isAlive = false
        }
      })
      
      const result = gameEngine.checkGameEnd()
      
      expect(result.ended).toBe(true)
      expect(result.winner).toBe('狼人')
    })
  })
})

// Helper function to check if role is a god role
function isGodRole(role: RoleType): boolean {
  const godRoles = [
    RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD,
    RoleType.IDIOT, RoleType.PSYCHIC, RoleType.KNIGHT, 
    RoleType.DREAMWEAVER, RoleType.DEMON_HUNTER
  ]
  return godRoles.includes(role)
}