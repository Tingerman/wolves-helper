import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'

// Mock stores
vi.mock('@/stores/gameStore', () => ({
  useGameStore: () => ({
    state: {
      isConnected: false,
      isConnecting: false,
      connectionError: null,
      currentPhase: 'lobby',
      players: new Map(),
      mySeat: 0,
      roomId: null,
      gameEndInfo: null
    },
    connectSocket: vi.fn(),
    joinRoom: vi.fn(),
    leaveRoom: vi.fn(),
    submitVote: vi.fn()
  })
}))

// Mock services
vi.mock('@/services/audioService', () => ({
  audioService: {
    playSound: vi.fn().mockResolvedValue(undefined),
    playBackgroundMusic: vi.fn(),
    stopBackgroundMusic: vi.fn(),
    setMuted: vi.fn(),
    setMasterVolume: vi.fn(),
    getMasterVolume: vi.fn().mockReturnValue(0.7),
    getMuted: vi.fn().mockReturnValue(false)
  }
}))

describe('UI Components', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('LobbyView', () => {
    it('renders lobby interface correctly', async () => {
      const { default: LobbyView } = await import('@/components/views/LobbyView.vue')
      const wrapper = mount(LobbyView)
      
      expect(wrapper.find('h2').text()).toContain('狼人杀游戏大厅')
      expect(wrapper.find('button').text()).toContain('连接服务器')
    })

    it('handles server connection', async () => {
      const { default: LobbyView } = await import('@/components/views/LobbyView.vue')
      const { useGameStore } = await import('@/stores/gameStore')
      
      const store = useGameStore()
      const wrapper = mount(LobbyView)
      
      await wrapper.find('input').setValue('ws://localhost:3000')
      await wrapper.find('button').trigger('click')
      
      expect(store.connectSocket).toHaveBeenCalledWith('ws://localhost:3000')
    })
  })

  describe('RoleIcon Component', () => {
    it('renders role icon with correct Unicode symbol', async () => {
      const { default: RoleIcon } = await import('@/components/ui/RoleIcon.vue')
      const { RoleType } = await import('@/types')
      
      const wrapper = mount(RoleIcon, {
        props: {
          role: RoleType.WOLF,
          size: 'md'
        }
      })
      
      expect(wrapper.text()).toContain('🐺')
      expect(wrapper.find('.role-icon').exists()).toBe(true)
    })

    it('applies correct styling based on props', async () => {
      const { default: RoleIcon } = await import('@/components/ui/RoleIcon.vue')
      const { RoleType } = await import('@/types')
      
      const wrapper = mount(RoleIcon, {
        props: {
          role: RoleType.SEER,
          size: 'lg',
          isAlive: false,
          className: 'custom-class'
        }
      })
      
      const icon = wrapper.find('.role-icon')
      expect(icon.classes()).toContain('custom-class')
      expect(icon.classes()).toContain('opacity-50')
      expect(icon.classes()).toContain('grayscale')
    })
  })

  describe('PlayerCard Component', () => {
    it('renders player information correctly', async () => {
      const { default: PlayerCard } = await import('@/components/game/PlayerCard.vue')
      const { RoleType } = await import('@/types')
      
      const player = {
        seat: 1,
        nickname: '测试玩家',
        role: RoleType.WOLF,
        isAlive: true,
        isReady: false
      }
      
      const wrapper = mount(PlayerCard, {
        props: {
          player,
          currentPlayerSeat: 1,
          showActions: false
        }
      })
      
      expect(wrapper.text()).toContain('测试玩家')
      expect(wrapper.text()).toContain('1号')
      expect(wrapper.find('.role-icon').exists()).toBe(true)
    })

    it('shows action buttons when enabled', async () => {
      const { default: PlayerCard } = await import('@/components/game/PlayerCard.vue')
      const { RoleType } = await import('@/types')
      
      const player = {
        seat: 2,
        nickname: '目标玩家',
        role: RoleType.VILLAGER,
        isAlive: true,
        isReady: false
      }
      
      const wrapper = mount(PlayerCard, {
        props: {
          player,
          currentPlayerSeat: 1,
          showActions: true,
          availableActions: ['kill', 'check']
        }
      })
      
      expect(wrapper.find('.action-buttons').exists()).toBe(true)
      expect(wrapper.findAll('button').length).toBe(2)
    })

    it('emits action events correctly', async () => {
      const { default: PlayerCard } = await import('@/components/game/PlayerCard.vue')
      const { RoleType } = await import('@/types')
      
      const player = {
        seat: 2,
        nickname: '目标玩家',
        role: RoleType.VILLAGER,
        isAlive: true,
        isReady: false
      }
      
      const wrapper = mount(PlayerCard, {
        props: {
          player,
          currentPlayerSeat: 1,
          showActions: true,
          availableActions: ['kill']
        }
      })
      
      await wrapper.find('button').trigger('click')
      
      expect(wrapper.emitted('action')).toBeTruthy()
      expect(wrapper.emitted('action')?.[0]).toEqual(['kill', 2])
    })
  })

  describe('ActionPanel Component', () => {
    it('renders action panel with correct title', async () => {
      const { default: ActionPanel } = await import('@/components/game/ActionPanel.vue')
      const { RoleType } = await import('@/types')
      
      const wrapper = mount(ActionPanel, {
        props: {
          currentRole: RoleType.WOLF,
          availableTargets: [1, 2, 3],
          timeLimit: 60
        }
      })
      
      expect(wrapper.find('h3').text()).toContain('狼人行动')
    })

    it('handles target selection and submission', async () => {
      const { default: ActionPanel } = await import('@/components/game/ActionPanel.vue')
      const { RoleType } = await import('@/types')
      
      const wrapper = mount(ActionPanel, {
        props: {
          currentRole: RoleType.SEER,
          availableTargets: [1, 2],
          timeLimit: 30
        }
      })
      
      // Select target
      await wrapper.findAll('.target-button')[0].trigger('click')
      await nextTick()
      
      expect(wrapper.emitted('action')).toBeFalsy() // Should not emit yet
      
      // Submit action
      await wrapper.find('.action-buttons button:first-child').trigger('click')
      
      expect(wrapper.emitted('action')).toBeTruthy()
      expect(wrapper.emitted('action')?.[0]).toEqual(['check', 1])
    })

    it('handles action skipping', async () => {
      const { default: ActionPanel } = await import('@/components/game/ActionPanel.vue')
      const { RoleType } = await import('@/types')
      
      const wrapper = mount(ActionPanel, {
        props: {
          currentRole: RoleType.WITCH,
          availableTargets: [],
          timeLimit: 45
        }
      })
      
      await wrapper.find('.action-buttons button:last-child').trigger('click')
      
      expect(wrapper.emitted('action')).toBeTruthy()
      expect(wrapper.emitted('action')?.[0]).toEqual(['skip'])
    })
  })

  describe('VotePanel Component', () => {
    it('renders voting interface with players', async () => {
      const { default: VotePanel } = await import('@/components/game/VotePanel.vue')
      
      const players = [
        { seat: 1, nickname: '玩家1', isAlive: true },
        { seat: 2, nickname: '玩家2', isAlive: true },
        { seat: 3, nickname: '玩家3', isAlive: false }
      ]
      
      const wrapper = mount(VotePanel, {
        props: {
          players,
          currentVote: null
        }
      })
      
      expect(wrapper.find('h3').text()).toContain('投票放逐')
      expect(wrapper.findAll('.vote-target-button').length).toBe(2) // Only alive players
    })

    it('handles vote submission', async () => {
      const { default: VotePanel } = await import('@/components/game/VotePanel.vue')
      
      const players = [
        { seat: 1, nickname: '玩家1', isAlive: true },
        { seat: 2, nickname: '玩家2', isAlive: true }
      ]
      
      const wrapper = mount(VotePanel, {
        props: {
          players,
          currentVote: null
        }
      })
      
      await wrapper.findAll('.vote-target-button')[0].trigger('click')
      await wrapper.find('.vote-actions button:first-child').trigger('click')
      
      expect(wrapper.emitted('vote')).toBeTruthy()
      expect(wrapper.emitted('vote')?.[0]).toEqual([1])
    })

    it('shows abstain option', async () => {
      const { default: VotePanel } = await import('@/components/game/VotePanel.vue')
      
      const wrapper = mount(VotePanel, {
        props: {
          players: [],
          currentVote: null
        }
      })
      
      await wrapper.find('.abstain-section button').trigger('click')
      await wrapper.find('.vote-actions button:first-child').trigger('click')
      
      expect(wrapper.emitted('vote')).toBeTruthy()
      expect(wrapper.emitted('vote')?.[0]).toEqual([0])
    })
  })

  describe('AudioControls Component', () => {
    it('renders audio controls with current state', async () => {
      const { default: AudioControls } = await import('@/components/ui/AudioControls.vue')
      const { audioService } = await import('@/services/audioService')
      
      audioService.getMasterVolume.mockReturnValue(0.7)
      audioService.getMuted.mockReturnValue(false)
      
      const wrapper = mount(AudioControls)
      
      expect(wrapper.find('input[type="range"]').element.value).toBe('70')
      expect(wrapper.find('.mute-button').text()).not.toContain('静音')
    })

    it('handles volume change', async () => {
      const { default: AudioControls } = await import('@/components/ui/AudioControls.vue')
      const { audioService } = await import('@/services/audioService')
      
      const wrapper = mount(AudioControls)
      
      await wrapper.find('input[type="range"]').setValue(50)
      
      expect(audioService.setMasterVolume).toHaveBeenCalledWith(0.5)
    })

    it('toggles mute state', async () => {
      const { default: AudioControls } = await import('@/components/ui/AudioControls.vue')
      const { audioService } = await import('@/services/audioService')
      
      const wrapper = mount(AudioControls)
      
      await wrapper.find('.mute-button').trigger('click')
      
      expect(audioService.setMuted).toHaveBeenCalledWith(true)
    })
  })
})

// Accessibility Tests
describe('Accessibility', () => {
  it('components have proper ARIA labels', async () => {
    const { default: PlayerCard } = await import('@/components/game/PlayerCard.vue')
    const { RoleType } = await import('@/types')
    
    const player = {
      seat: 1,
      nickname: '测试玩家',
      role: RoleType.WOLF,
      isAlive: true,
      isReady: false
    }
    
    const wrapper = mount(PlayerCard, {
      props: { player, currentPlayerSeat: 1, showActions: true }
    })
    
    const buttons = wrapper.findAll('button')
    buttons.forEach(button => {
      expect(button.attributes('aria-label')).toBeDefined()
    })
  })

  it('supports keyboard navigation', async () => {
    const { default: ActionPanel } = await import('@/components/game/ActionPanel.vue')
    const { RoleType } = await import('@/types')
    
    const wrapper = mount(ActionPanel, {
      props: {
        currentRole: RoleType.WOLF,
        availableTargets: [1, 2],
        timeLimit: 60
      }
    })
    
    const targets = wrapper.findAll('.target-button')
    targets.forEach(target => {
      expect(target.attributes('tabindex')).toBe('0')
    })
  })
})

// Responsive Design Tests
describe('Responsive Design', () => {
  it('components adapt to mobile screen sizes', async () => {
    // Mock window size
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375 // Mobile width
    })
    
    const { default: PlayerCard } = await import('@/components/game/PlayerCard.vue')
    const { RoleType } = await import('@/types')
    
    const player = {
      seat: 1,
      nickname: '测试玩家',
      role: RoleType.WOLF,
      isAlive: true,
      isReady: false
    }
    
    const wrapper = mount(PlayerCard, {
      props: { player, currentPlayerSeat: 1 }
    })
    
    // Check mobile-specific classes
    expect(wrapper.find('.player-card').classes()).toContain('mobile')
  })
})