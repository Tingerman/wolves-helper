import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { audioService } from '@/services/audioService'

// Mock HTMLAudioElement
const mockAudio = {
  volume: 1,
  loop: false,
  muted: false,
  currentTime: 0,
  pause: vi.fn(),
  play: vi.fn().mockResolvedValue(undefined),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn()
}

// Mock global Audio constructor
vi.stubGlobal('Audio', vi.fn(() => mockAudio))

// Mock requestAnimationFrame
vi.stubGlobal('requestAnimationFrame', vi.fn((callback) => {
  setTimeout(callback, 0)
  return 1
}))

describe('AudioService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset audio service state
    audioService['audioElements'].clear()
    audioService['backgroundMusic'] = null
    audioService['isMuted'] = false
    audioService['masterVolume'] = 0.7
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('initialization', () => {
    it('should initialize successfully', async () => {
      await expect(audioService.initialize()).resolves.not.toThrow()
    })

    it('should preload core voice files', async () => {
      await audioService.initialize()
      
      expect(Audio).toHaveBeenCalledTimes(5) // 5 core voice files
      expect(mockAudio.addEventListener).toHaveBeenCalledWith('canplaythrough', expect.any(Function))
      expect(mockAudio.addEventListener).toHaveBeenCalledWith('error', expect.any(Function))
    })

    it('should handle initialization errors gracefully', async () => {
      // Mock audio loading error
      mockAudio.addEventListener.mockImplementation((event, callback) => {
        if (event === 'error') {
          setTimeout(() => callback(new Error('Load failed')), 0)
        }
      })
      
      await expect(audioService.initialize()).rejects.toThrow('Load failed')
    })
  })

  describe('audio loading and management', () => {
    it('should load audio file successfully', async () => {
      const loadPromise = audioService['loadAudio']('test_sound', {
        src: '/audio/test.mp3',
        volume: 0.5,
        loop: false,
        preload: true
      })
      
      // Trigger canplaythrough event
      const canplaythroughCallback = mockAudio.addEventListener.mock.calls[0][1]
      canplaythroughCallback()
      
      await expect(loadPromise).resolves.toBeUndefined()
      expect(audioService['audioElements'].has('test_sound')).toBe(true)
    })

    it('should handle audio loading errors', async () => {
      const loadPromise = audioService['loadAudio']('test_sound', {
        src: '/audio/test.mp3',
        volume: 0.5
      })
      
      // Trigger error event
      const errorCallback = mockAudio.addEventListener.mock.calls[1][1]
      errorCallback(new Error('Network error'))
      
      await expect(loadPromise).rejects.toThrow('Network error')
    })

    it('should not reload already loaded audio', async () => {
      // Load audio first
      await audioService['loadAudio']('test_sound', {
        src: '/audio/test.mp3',
        volume: 0.5
      })
      
      // Try to load again
      await audioService['loadAudio']('test_sound', {
        src: '/audio/test.mp3',
        volume: 0.5
      })
      
      expect(Audio).toHaveBeenCalledTimes(1) // Should not create new Audio instance
    })
  })

  describe('sound playback', () => {
    beforeEach(async () => {
      // Preload a test sound
      await audioService['loadAudio']('button_click', {
        src: '/audio/ui/button-click.mp3',
        volume: 0.3
      })
    })

    it('should play sound successfully', async () => {
      await audioService.playSound('button_click')
      
      expect(mockAudio.play).toHaveBeenCalled()
      expect(mockAudio.currentTime).toBe(0) // Should reset to start
    })

    it('should load and play sound if not preloaded', async () => {
      await audioService.playSound('notification')
      
      expect(Audio).toHaveBeenCalled() // Should load the sound
      expect(mockAudio.play).toHaveBeenCalled()
    })

    it('should apply custom volume and loop options', async () => {
      await audioService.playSound('button_click', {
        volume: 0.8,
        loop: true
      })
      
      expect(mockAudio.volume).toBe(0.8 * 0.7) // Custom volume * master volume
      expect(mockAudio.loop).toBe(true)
    })

    it('should not play sound when muted', async () => {
      audioService.setMuted(true)
      
      await audioService.playSound('button_click')
      
      expect(mockAudio.play).not.toHaveBeenCalled()
    })

    it('should handle play errors gracefully', async () => {
      mockAudio.play.mockRejectedValue(new Error('Play failed'))
      
      await expect(audioService.playSound('button_click')).resolves.toBeUndefined()
    })
  })

  // 背景音乐相关测试已移除，因为系统已精简为仅核心语音

  describe('game phase sounds', () => {
    it('should play appropriate voice for night phase', async () => {
      const { GamePhase } = await import('@/types')
      
      await audioService.playPhaseSound(GamePhase.NIGHT)
      
      expect(mockAudio.play).toHaveBeenCalled()
    })

    it('should play appropriate voice for day phase', async () => {
      const { GamePhase } = await import('@/types')
      
      await audioService.playPhaseSound(GamePhase.DAYSTART)
      
      expect(mockAudio.play).toHaveBeenCalled()
    })
  })

  describe('role action sounds', () => {
    it('should play role-specific action sounds', async () => {
      const { RoleType } = await import('@/types')
      
      await audioService.playRoleActionSound(RoleType.WOLF, 'kill')
      
      expect(mockAudio.play).toHaveBeenCalled()
    })

    it('should handle missing role sounds gracefully', async () => {
      const { RoleType } = await import('@/types')
      
      await expect(
        audioService.playRoleActionSound(RoleType.VILLAGER, 'nonexistent')
      ).resolves.toBeUndefined()
    })
  })

  describe('volume and mute controls', () => {
    it('should set master volume correctly', () => {
      audioService.setMasterVolume(0.5)
      
      expect(audioService.getMasterVolume()).toBe(0.5)
      expect(mockAudio.volume).toBe(0.5 * 0.7) // Should update loaded audio
    })

    it('should clamp volume between 0 and 1', () => {
      audioService.setMasterVolume(1.5)
      expect(audioService.getMasterVolume()).toBe(1)
      
      audioService.setMasterVolume(-0.5)
      expect(audioService.getMasterVolume()).toBe(0)
    })

    it('should set mute state correctly', () => {
      audioService.setMuted(true)
      
      expect(audioService.getMuted()).toBe(true)
      expect(mockAudio.muted).toBe(true)
    })

    // 背景音乐相关测试已移除
  })

  describe('cleanup', () => {
    it('should clean up audio resources', async () => {
      // Load and play some audio
      await audioService.playSound('button_click')
      
      audioService.cleanup()
      
      expect(mockAudio.pause).toHaveBeenCalled()
      expect(mockAudio.src).toBe('')
      expect(audioService['audioElements'].size).toBe(0)
    })
  })

  describe('performance and edge cases', () => {
    it('should handle rapid consecutive play calls', async () => {
      const promises = Array(10).fill(null).map(() => 
        audioService.playSound('button_click')
      )
      
      await expect(Promise.all(promises)).resolves.not.toThrow()
    })

    it('should handle missing audio configuration gracefully', async () => {
      await expect(audioService.playSound('nonexistent_sound')).resolves.toBeUndefined()
    })

    it('should handle audio element errors during playback', async () => {
      mockAudio.play.mockRejectedValueOnce(new Error('Playback error'))
      
      await expect(audioService.playSound('button_click')).resolves.toBeUndefined()
    })
  })
})

// Integration tests with audio data
describe('AudioService Integration', () => {
  it('should use minimal audio assets from data file', async () => {
    const { audioAssets } = await import('@/data/audioData')
    
    // Verify only 5 core voice assets are configured
    expect(audioAssets.length).toBe(5)
    audioAssets.forEach(asset => {
      const config = audioService['audioConfigs'].get(asset.id)
      expect(config).toBeDefined()
      expect(config!.volume).toBe(asset.volume)
      expect(config!.loop).toBe(asset.loop)
    })
  })

  it('should map game phases to core voice assets', async () => {
    const { getPhaseAudios } = await import('@/data/audioData')
    const { GamePhase } = await import('@/types')
    
    const nightAudios = getPhaseAudios('night')
    expect(nightAudios.length).toBe(1) // Only voice_night_start
    
    // Verify phase mapping works
    await audioService.playPhaseSound(GamePhase.NIGHT)
    expect(mockAudio.play).toHaveBeenCalled()
  })

  it('should support core role action voices', async () => {
    const { getRoleActionAudios } = await import('@/data/audioData')
    const { RoleType } = await import('@/types')
    
    const wolfAudios = getRoleActionAudios('wolf')
    expect(wolfAudios.length).toBe(1) // Only voice_wolf_action
    
    await audioService.playRoleActionSound(RoleType.WOLF, 'kill')
    expect(mockAudio.play).toHaveBeenCalled()
  })
})