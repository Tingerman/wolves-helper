import { Game } from '../models/Game.js'
import { GameState } from '../types/index.js'

export class RoomManager {
  private games: Map<string, Game> = new Map()
  
  // 创建新房间
  createRoom(roomId: string, maxPlayers: number = 12): Game {
    const game = new Game(roomId, maxPlayers)
    this.games.set(roomId, game)
    return game
  }
  
  // 获取房间
  getRoom(roomId: string): Game | undefined {
    return this.games.get(roomId)
  }
  
  // 房间是否存在
  roomExists(roomId: string): boolean {
    return this.games.has(roomId)
  }
  
  // 获取或创建房间
  getOrCreateRoom(roomId: string): Game {
    let game = this.getRoom(roomId)
    if (!game) {
      game = this.createRoom(roomId)
    }
    return game
  }
  
  // 删除房间
  deleteRoom(roomId: string): boolean {
    return this.games.delete(roomId)
  }
  
  // 获取所有房间信息（用于监控）
  getAllRooms(): Array<{ roomId: string; gameState: GameState }> {
    const rooms: Array<{ roomId: string; gameState: GameState }> = []
    this.games.forEach((game, roomId) => {
      rooms.push({
        roomId,
        gameState: game.getState()
      })
    })
    return rooms
  }
  
  // 清理空房间（定时任务）
  cleanupEmptyRooms(): number {
    let cleaned = 0
    this.games.forEach((game, roomId) => {
      const state = game.getState()
      if (state.players.size === 0) {
        this.games.delete(roomId)
        cleaned++
      }
    })
    return cleaned
  }
}