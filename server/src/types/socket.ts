import { PlayerState, GameState, RoleType, GamePhase } from './index.js'

// Socket.io 客户端到服务器的事件
export interface ClientToServerEvents {
  // 房间相关
  'join_room': (data: { roomId: string; nickname: string; seat?: number }) => void
  'leave_room': () => void
  'player_ready': (data: { ready: boolean }) => void
  'start_game': (data: { boardSetup: string }) => void
  
  // 游戏行动
  'night_action': (data: { 
    actionType: string; 
    target?: number; 
    data?: any 
  }) => void
  'vote': (data: { target: number }) => void
  'speech_end': () => void
  
  // 管理操作
  'kick_player': (data: { seat: number }) => void
  'change_seat': (data: { fromSeat: number; toSeat: number }) => void
  
  // 重连
  'reconnect': (data: { roomId: string; playerId: string }) => void
}

// Socket.io 服务器到客户端的事件
export interface ServerToClientEvents {
  // 连接状态
  'connected': (data: { success: boolean; message: string }) => void
  'player_joined': (data: { player: PlayerState }) => void
  'player_left': (data: { seat: number }) => void
  'player_ready_changed': (data: { seat: number; ready: boolean }) => void
  
  // 游戏状态更新
  'game_state_update': (data: { gameState: GameState }) => void
  'phase_change': (data: { phase: GamePhase; dayCount: number }) => void
  'role_assigned': (data: { seat: number; role: RoleType }) => void
  
  // 夜晚阶段
  'wake_role': (data: { 
    role: RoleType; 
    phase: string; 
    availableTargets?: number[];
    timeLimit?: number 
  }) => void
  'action_result': (data: { 
    success: boolean; 
    message: string;
    nextAction?: string 
  }) => void
  'night_settlement': (data: { 
    deaths: number[];
    actions: { role: RoleType; action: string; target?: number }[]
  }) => void
  
  // 白天阶段
  'day_start': (data: { dayCount: number; deaths: number[] }) => void
  'speech_start': (data: { speaker: number; timeLimit: number }) => void
  'vote_result': (data: { exiled: number | null; votes: Record<number, number> }) => void
  
  // 游戏结束
  'game_end': (data: { 
    winner: string;
    reason: string;
    statistics: any 
  }) => void
  
  // 错误处理
  'error': (data: { code: string; message: string }) => void
}

// Socket.io 房间内广播事件
export interface InterServerEvents {
  'ping': () => void
}

// Socket 数据接口
export interface SocketData {
  playerId: string
  roomId: string
  seat: number
}

// 客户端事件数据接口
export interface JoinRoomData {
  roomId: string
  nickname: string
  seat?: number
}

export interface StartGameData {
  boardSetup: string
}

export interface NightActionData {
  actionType: string
  target?: number
  data?: any
}

export interface VoteData {
  target: number
}

// 服务器响应接口
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// WebSocket 消息格式
export interface WsMessage<T = any> {
  type: string
  data: T
  timestamp: number
}