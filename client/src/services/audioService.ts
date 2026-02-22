import { GamePhase, RoleType } from '@/types'
import { audioAssets, getPhaseAudios, getRoleActionAudios } from '@/data/audioData'

interface AudioConfig {
  src: string
  volume?: number
  loop?: boolean
  preload?: boolean
}

class AudioService {
  private audioElements: Map<string, HTMLAudioElement> = new Map()
  private isMuted: boolean = false
  private masterVolume: number = 0.7

  // 精简音频配置（仅保留5个核心语音）
  private audioConfigs: Map<string, AudioConfig> = new Map(
    audioAssets.map(asset => [
      asset.id,
      {
        src: this.getAudioPath(asset),
        volume: asset.volume,
        loop: asset.loop,
        preload: true
      }
    ])
  )

  // 获取精简音频文件路径
  private getAudioPath(audioAsset: any): string {
    // 简化路径结构，所有语音都放在audio/voice目录下
    return `/audio/voice/${audioAsset.id}.mp3`
  }

  // 初始化音频服务（仅预加载5个核心语音）
  async initialize(): Promise<void> {
    try {
      // 仅预加载5个核心语音
      await this.preloadAudios([
        'voice_day_start', 'voice_night_start', 
        'voice_wolf_action', 'voice_seer_action', 'voice_witch_action'
      ])
      
      console.log('音频服务初始化完成（精简版）')
    } catch (error) {
      console.error('音频服务初始化失败:', error)
    }
  }

  // 预加载音频
  private async preloadAudios(audioKeys: string[]): Promise<void> {
    const promises = audioKeys.map(key => {
      const config = this.audioConfigs.get(key)
      if (!config) {
        console.warn(`音频配置不存在: ${key}`)
        return Promise.resolve()
      }
      
      return this.loadAudio(key, config)
    })
    
    await Promise.all(promises)
  }

  // 加载单个音频
  private async loadAudio(key: string, config: AudioConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.audioElements.has(key)) {
        resolve()
        return
      }
      
      const audio = new Audio()
      audio.volume = (config.volume || 1) * this.masterVolume
      audio.loop = config.loop || false
      audio.preload = config.preload !== false ? 'auto' : 'none'
      
      audio.addEventListener('canplaythrough', () => {
        this.audioElements.set(key, audio)
        resolve()
      })
      
      audio.addEventListener('error', (error) => {
        console.error(`音频加载失败 (${key}):`, error)
        reject(error)
      })
      
      audio.src = config.src
    })
  }

  // 播放音效
  async playSound(key: string, options: { volume?: number; loop?: boolean } = {}): Promise<void> {
    if (this.isMuted) return
    
    try {
      let audio = this.audioElements.get(key)
      
      if (!audio) {
        const config = this.audioConfigs.get(key)
        if (!config) {
          console.warn(`音频配置不存在: ${key}`)
          return
        }
        
        await this.loadAudio(key, config)
        audio = this.audioElements.get(key)
      }
      
      if (audio) {
        // 应用选项
        if (options.volume !== undefined) {
          audio.volume = options.volume * this.masterVolume
        }
        if (options.loop !== undefined) {
          audio.loop = options.loop
        }
        
        // 停止当前播放并重新开始
        audio.currentTime = 0
        await audio.play()
      }
    } catch (error) {
      console.error(`播放音效失败 (${key}):`, error)
    }
  }

  // 播放游戏阶段语音
  playPhaseSound(phase: GamePhase): void {
    const phaseMap: Record<GamePhase, string | null> = {
      [GamePhase.DAYSTART]: 'day',
      [GamePhase.NIGHT]: 'night',
    }
    
    const phaseKey = phaseMap[phase]
    if (!phaseKey) return
    
    try {
      // 仅播放语音
      const phaseAudios = getPhaseAudios(phaseKey)
      for (const audio of phaseAudios) {
        if (audio.type === 'voice') {
          this.playSound(audio.id).catch(console.error)
        }
      }
    } catch (error) {
      console.error(`播放阶段语音失败 (${phaseKey}):`, error)
    }
  }

  // 播放角色行动语音
  async playRoleActionSound(role: RoleType, action: string): Promise<void> {
    try {
      const roleName = RoleType[role].toLowerCase()
      const roleAudios = getRoleActionAudios(roleName)
      
      // 仅播放角色语音
      for (const audio of roleAudios) {
        if (audio.type === 'voice') {
          await this.playSound(audio.id)
        }
      }
    } catch (error) {
      console.error(`播放角色行动语音失败 (${role}-${action}):`, error)
    }
  }

  // 设置静音状态
  setMuted(muted: boolean): void {
    this.isMuted = muted
    
    // 设置所有音频元素的静音状态
    this.audioElements.forEach(audio => {
      audio.muted = muted
    })
  }

  // 设置主音量
  setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume))
    
    // 更新所有音频元素的音量
    this.audioElements.forEach((audio, key) => {
      const config = this.audioConfigs.get(key)
      if (config) {
        audio.volume = (config.volume || 1) * this.masterVolume
      }
    })
  }

  // 获取当前音量
  getMasterVolume(): number {
    return this.masterVolume
  }

  // 获取静音状态
  getMuted(): boolean {
    return this.isMuted
  }

  // 清理资源
  cleanup(): void {
    this.audioElements.forEach(audio => {
      audio.pause()
      audio.src = ''
    })
    this.audioElements.clear()
  }
}

// 创建全局单例
export const audioService = new AudioService()
export default audioService