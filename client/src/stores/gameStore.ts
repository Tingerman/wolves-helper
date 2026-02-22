import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import { io, Socket } from 'socket.io-client'
import router from '@/router'
import type { 
  GameState, 
  PlayerState, 
  ClientToServerEvents,
  ServerToClientEvents 
} from '@/types'
import { GamePhase, RoleType } from '@/types'
import { audioService } from '@/services/audioService'

interface AppState {
  // 连接状态
  isConnected: boolean
  isConnecting: boolean
  connectionError: string | null
  
  // 当前玩家信息
  playerId: string | null
  roomId: string | null
  seat: number | null
  
  // 游戏状态
  gameState: GameState | null
  currentPhase: GamePhase
  dayCount: number
  
  // 玩家列表
  players: Map<number, PlayerState>
  allPlayersReady: boolean
  
  // 夜晚行动状态
  currentActionRole: RoleType | null
  availableTargets: number[]
  actionTimeLimit: number
  
  // 投票状态
  currentVoteTarget: number | null
  voteResults: Map<number, number>
  
  // 游戏结束状态
  gameEndInfo: {
    winner: string
    reason: string
    statistics: any
  } | null
}

export const useGameStore = defineStore('game', () => {
  // Socket连接实例
  const socket = ref<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null)
  
  // 应用状态
  const state = reactive<AppState>({
    isConnected: false,
    isConnecting: false,
    connectionError: null,
    
    playerId: null,
    roomId: null,
    seat: null,
    
    gameState: null,
    currentPhase: GamePhase.LOBBY,
    dayCount: 0,
    
    players: new Map(),
    allPlayersReady: false,
    
    currentActionRole: null,
    availableTargets: [],
    actionTimeLimit: 0,
    
    currentVoteTarget: null,
    voteResults: new Map(),
    
    gameEndInfo: null
  })

  // 计算属性
  const computedState = {
    // 游戏是否进行中
    isGameStarted: computed(() => state.gameState?.isStarted || false),
    
    // 当前玩家状态
    currentPlayer: computed(() => 
      state.seat !== null ? state.players.get(state.seat) : null
    ),
    
    // 是否是房主
    isHost: computed(() => state.currentPlayer?.isHost || false),
    
    // 存活玩家列表
    alivePlayers: computed(() => 
      Array.from(state.players.values()).filter(p => p.isAlive)
    ),
    
    // 准备玩家数量
    readyPlayers: computed(() => 
      Array.from(state.players.values()).filter(p => p.isReady).length
    ),
    
    // 玩家总数
    totalPlayers: computed(() => state.players.size),
    
    // 存活狼人数量
    wolvesAlive: computed(() => 
      state.alivePlayers.filter(p => {
        const role = p.role
        return role === RoleType.WOLF || role === RoleType.WOLF_KING || 
               role === RoleType.WOLF_BEAUTY || role === RoleType.MECHANICAL_WOLF
      }).length
    ),
    
    // 存活神职数量
    godsAlive: computed(() => 
      state.alivePlayers.filter(p => {
        const role = p.role
        return role === RoleType.SEER || role === RoleType.WITCH || 
               role === RoleType.HUNTER || role === RoleType.GUARD ||
               role === RoleType.IDIOT || role === RoleType.PSYCHIC ||
               role === RoleType.KNIGHT || role === RoleType.DREAMWEAVER ||
               role === RoleType.DEMON_HUNTER
      }).length
    )
  }

  // Socket连接管理
  const connectSocket = (serverUrl: string = 'http://localhost:3001') => {
    if (state.isConnecting) return
    
    state.isConnecting = true
    state.connectionError = null
    
    socket.value = io(serverUrl, {
      transports: ['websocket']
    })
    
    // 连接事件
    socket.value.on('connect', () => {
      state.isConnected = true
      state.isConnecting = false
      console.log('Socket连接成功')
    })
    
    socket.value.on('disconnect', () => {
      state.isConnected = false
      state.isConnecting = false
      console.log('Socket连接断开')
    })
    
    socket.value.on('connect_error', (error) => {
      state.isConnecting = false
      state.connectionError = error.message
      console.error('Socket连接错误:', error)
    })
    
    // 设置事件监听器
    setupSocketListeners()
    
    // 初始化音频服务
    audioService.initialize().catch(console.error)
  }

  // 设置Socket事件监听器
  const setupSocketListeners = () => {
    if (!socket.value) return
    
    // 连接状态
    socket.value.on('connected', (data) => {
      if (data.success) {
        console.log('加入房间成功:', data.message)
        // 播放欢迎音效
        audioService.playSound('voice_welcome').catch(console.error)
        // 跳转到游戏房间
        if (state.roomId) {
          router.push(`/room/${state.roomId}`)
        }
      }
    })
    
    // 玩家状态更新
    socket.value.on('player_joined', (data) => {
      state.players.set(data.player.seat, data.player)
      updateAllPlayersReady()
      audioService.playSound('notification').catch(console.error)
    })
    
    socket.value.on('player_left', (data) => {
      state.players.delete(data.seat)
      updateAllPlayersReady()
      audioService.playSound('notification').catch(console.error)
    })
    
    socket.value.on('player_ready_changed', (data) => {
      const player = state.players.get(data.seat)
      if (player) {
        player.isReady = data.ready
        updateAllPlayersReady()
      }
    })
    
    // 游戏状态更新
    socket.value.on('game_state_update', (data) => {
      state.gameState = data.gameState
      state.currentPhase = data.gameState.phase
      state.dayCount = data.gameState.dayCount
      state.players = new Map(
        Array.isArray(data.gameState.players) 
          ? data.gameState.players.map(p => [p.seat, p])
          : Object.entries(data.gameState.players)
      )
    })
    
    socket.value.on('phase_change', (data) => {
      const oldPhase = state.currentPhase
      state.currentPhase = data.phase
      state.dayCount = data.dayCount
      
      // 播放阶段切换音效
      if (oldPhase !== data.phase) {
        audioService.playPhaseSound(data.phase).catch(console.error)
      }
    })
    
    socket.value.on('role_assigned', (data) => {
      const player = state.players.get(data.seat)
      if (player) {
        player.role = data.role
      }
    })
    
    // 夜晚阶段
    socket.value.on('wake_role', (data) => {
      state.currentActionRole = data.role
      state.availableTargets = data.availableTargets || []
      state.actionTimeLimit = data.timeLimit || 30
      
      // 播放角色行动语音
      audioService.playRoleActionSound(data.role, data.phase).catch(console.error)
    })
    
    socket.value.on('action_result', (data) => {
      // 播放行动结果音效
      if (data.success) {
        audioService.playSound('notification').catch(console.error)
      }
    })
    
    socket.value.on('night_settlement', (data) => {
      // 处理夜晚结算结果
      console.log('夜晚结算:', data)
      state.currentActionRole = null
      state.availableTargets = []
      audioService.playSound('notification').catch(console.error)
    })
    
    // 白天阶段
    socket.value.on('day_start', (data) => {
      state.dayCount = data.dayCount
      // 处理死亡信息
    })
    
    socket.value.on('vote_result', (data) => {
      state.voteResults = new Map(Object.entries(data.votes).map(([k, v]) => [Number(k), v]))
      // 处理放逐结果
      audioService.playSound('notification').catch(console.error)
    })
    
    // 游戏结束
    socket.value.on('game_end', (data) => {
      state.gameEndInfo = data
      state.currentPhase = GamePhase.GAME_END
      audioService.playSound('game_end').catch(console.error)
    })
    
    // 错误处理
    socket.value.on('error', (data) => {
      console.error('服务器错误:', data)
      audioService.playSound('notification').catch(console.error)
    })
  }

  // 更新所有玩家准备状态
  const updateAllPlayersReady = () => {
    const players = Array.from(state.players.values())
    state.allPlayersReady = players.length >= 9 && players.every(p => p.isReady)
  }

  // 房间管理操作
  const joinRoom = (roomId: string, nickname: string, seat?: number) => {
    if (!socket.value || !state.isConnected) {
      throw new Error('Socket未连接')
    }
    
    // 更新本地状态
    state.roomId = roomId
    state.playerId = null
    state.seat = null
    state.roomId = roomId
    
    socket.value.emit('join_room', { roomId, nickname, seat })
  }
  
  const leaveRoom = () => {
    if (!socket.value) return
    
    socket.value.emit('leave_room')
    resetGameState()
  }
  
  const setPlayerReady = (ready: boolean) => {
    if (!socket.value) return
    
    socket.value.emit('player_ready', { ready })
  }
  
  const startGame = (boardSetup: string) => {
    if (!socket.value) return
    
    socket.value.emit('start_game', { boardSetup })
  }

  // 游戏操作
  const submitNightAction = (actionType: string, target?: number, data?: any) => {
    if (!socket.value) return
    
    socket.value.emit('night_action', { actionType, target, data })
  }
  
  const submitVote = (target: number) => {
    if (!socket.value) return
    
    socket.value.emit('vote', { target })
    state.currentVoteTarget = target
  }

  // 重置游戏状态
  const resetGameState = () => {
    state.playerId = null
    state.roomId = null
    state.seat = null
    state.gameState = null
    state.currentPhase = GamePhase.LOBBY
    state.dayCount = 0
    state.players.clear()
    state.allPlayersReady = false
    state.currentActionRole = null
    state.availableTargets = []
    state.currentVoteTarget = null
    state.voteResults.clear()
    state.gameEndInfo = null
  }

  // 断开连接
  const disconnect = () => {
    if (socket.value) {
      socket.value.disconnect()
      socket.value = null
    }
    resetGameState()
    state.isConnected = false
    state.isConnecting = false
    
    // 停止所有音频
    audioService.stopBackgroundMusic().catch(console.error)
  }

  return {
    // 状态
    state,
    computedState,
    
    // 方法
    connectSocket,
    disconnect,
    joinRoom,
    leaveRoom,
    setPlayerReady,
    startGame,
    submitNightAction,
    submitVote
  }
})