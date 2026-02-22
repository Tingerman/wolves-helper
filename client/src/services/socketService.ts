import { io, Socket } from 'socket.io-client'
import type { 
  ClientToServerEvents, 
  ServerToClientEvents 
} from '@/types'

class SocketService {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null
  private isConnecting: boolean = false
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectInterval: number = 3000

  // 连接状态监听器
  private connectionListeners: Array<(connected: boolean) => void> = []
  private errorListeners: Array<(error: string) => void> = []
  private gameEventListeners: Map<string, Array<Function>> = new Map()

  // 连接服务器
  connect(serverUrl: string = 'http://localhost:3001'): Promise<boolean> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve(true)
        return
      }

      if (this.isConnecting) {
        reject(new Error('正在连接中...'))
        return
      }

      this.isConnecting = true
      this.reconnectAttempts = 0

      try {
        this.socket = io(serverUrl, {
          transports: ['websocket', 'polling'],
          timeout: 10000,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectInterval
        })

        this.setupEventListeners()

        // 等待连接建立或超时
        const timeout = setTimeout(() => {
          if (!this.socket?.connected) {
            this.isConnecting = false
            reject(new Error('连接超时'))
          }
        }, 10000)

        this.socket.once('connect', () => {
          clearTimeout(timeout)
          this.isConnecting = false
          this.reconnectAttempts = 0
          this.notifyConnectionListeners(true)
          resolve(true)
        })

        this.socket.once('connect_error', (error) => {
          clearTimeout(timeout)
          this.isConnecting = false
          this.handleConnectionError(error)
          reject(error)
        })

      } catch (error) {
        this.isConnecting = false
        reject(error)
      }
    })
  }

  // 断开连接
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
    this.isConnecting = false
    this.notifyConnectionListeners(false)
  }

  // 设置事件监听器
  private setupEventListeners(): void {
    if (!this.socket) return

    // 连接状态事件
    this.socket.on('disconnect', (reason) => {
      console.log('Socket断开连接:', reason)
      this.notifyConnectionListeners(false)
    })

    this.socket.on('reconnect', (attempt) => {
      console.log(`Socket重连成功，尝试次数: ${attempt}`)
      this.reconnectAttempts = 0
      this.notifyConnectionListeners(true)
    })

    this.socket.on('reconnect_attempt', (attempt) => {
      console.log(`Socket重连尝试: ${attempt}`)
      this.reconnectAttempts = attempt
    })

    this.socket.on('reconnect_error', (error) => {
      console.error('Socket重连错误:', error)
      this.notifyErrorListeners(`重连失败: ${error.message}`)
    })

    this.socket.on('reconnect_failed', () => {
      console.error('Socket重连失败')
      this.notifyErrorListeners('连接服务器失败，请检查网络连接')
    })

    // 游戏事件代理
    const gameEvents: (keyof ServerToClientEvents)[] = [
      'connected', 'player_joined', 'player_left', 'player_ready_changed',
      'game_state_update', 'phase_change', 'role_assigned', 'wake_role',
      'action_result', 'night_settlement', 'day_start', 'speech_start',
      'vote_result', 'game_end', 'error'
    ]

    gameEvents.forEach(event => {
      this.socket!.on(event, (data: any) => {
        this.notifyGameEventListeners(event, data)
      })
    })
  }

  // 处理连接错误
  private handleConnectionError(error: any): void {
    console.error('Socket连接错误:', error)
    
    let errorMessage = '连接服务器失败'
    if (error.message.includes('ECONNREFUSED')) {
      errorMessage = '无法连接到服务器，请检查服务器是否运行'
    } else if (error.message.includes('timeout')) {
      errorMessage = '连接超时，请检查网络连接'
    } else {
      errorMessage = error.message || errorMessage
    }
    
    this.notifyErrorListeners(errorMessage)
  }

  // 发送事件到服务器
  emit<T extends keyof ClientToServerEvents>(
    event: T, 
    data: Parameters<ClientToServerEvents[T]>[0]
  ): void {
    if (!this.socket?.connected) {
      throw new Error('Socket未连接')
    }
    
    this.socket.emit(event, data)
  }

  // 监听连接状态变化
  onConnectionChange(listener: (connected: boolean) => void): void {
    this.connectionListeners.push(listener)
  }

  offConnectionChange(listener: (connected: boolean) => void): void {
    const index = this.connectionListeners.indexOf(listener)
    if (index > -1) {
      this.connectionListeners.splice(index, 1)
    }
  }

  // 监听错误事件
  onError(listener: (error: string) => void): void {
    this.errorListeners.push(listener)
  }

  offError(listener: (error: string) => void): void {
    const index = this.errorListeners.indexOf(listener)
    if (index > -1) {
      this.errorListeners.splice(index, 1)
    }
  }

  // 监听游戏事件
  onGameEvent<T extends keyof ServerToClientEvents>(
    event: T, 
    listener: (data: Parameters<ServerToClientEvents[T]>[0]) => void
  ): void {
    if (!this.gameEventListeners.has(event)) {
      this.gameEventListeners.set(event, [])
    }
    this.gameEventListeners.get(event)!.push(listener)
  }

  offGameEvent<T extends keyof ServerToClientEvents>(
    event: T, 
    listener: (data: Parameters<ServerToClientEvents[T]>[0]) => void
  ): void {
    const listeners = this.gameEventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  // 通知连接状态变化
  private notifyConnectionListeners(connected: boolean): void {
    this.connectionListeners.forEach(listener => {
      try {
        listener(connected)
      } catch (error) {
        console.error('连接状态监听器错误:', error)
      }
    })
  }

  // 通知错误事件
  private notifyErrorListeners(error: string): void {
    this.errorListeners.forEach(listener => {
      try {
        listener(error)
      } catch (err) {
        console.error('错误监听器错误:', err)
      }
    })
  }

  // 通知游戏事件
  private notifyGameEventListeners(event: string, data: any): void {
    const listeners = this.gameEventListeners.get(event)
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data)
        } catch (error) {
          console.error(`游戏事件监听器错误 (${event}):`, error)
        }
      })
    }
  }

  // 获取连接状态
  get isConnected(): boolean {
    return this.socket?.connected || false
  }

  // 获取连接尝试次数
  get connectionAttempts(): number {
    return this.reconnectAttempts
  }

  // 获取Socket实例（谨慎使用）
  getSocket(): Socket<ServerToClientEvents, ClientToServerEvents> | null {
    return this.socket
  }
}

// 创建全局单例
export const socketService = new SocketService()
export default socketService