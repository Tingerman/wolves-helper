<template>
  <div 
    class="player-card"
    :class="cardClasses"
    @click="handleClick"
  >
    <!-- 玩家头像区域 -->
    <div class="avatar-section">
      <div class="avatar" :class="avatarClasses">
        <span class="avatar-text">{{ playerInitial }}</span>
      </div>
      
      <!-- 状态指示器 -->
      <div class="status-indicators">
        <!-- 准备状态 -->
        <div v-if="player.isReady" class="status ready" title="已准备">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
          </svg>
        </div>
        
        <!-- 存活状态 -->
        <div v-if="!player.isAlive" class="status dead" title="已出局">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </div>
        
        <!-- 房主标识 -->
        <div v-if="player.isHost" class="status host" title="房主">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
          </svg>
        </div>
      </div>
    </div>

    <!-- 玩家信息 -->
    <div class="player-info">
      <div class="player-name" :class="{ 'text-gray-400': !player.isAlive }">
        {{ player.nickname }}
      </div>
      
      <div class="player-role" :class="roleTextClass">
        {{ roleDisplayName }}
      </div>
      
      <div class="player-seat text-xs text-gray-500">
        座位 {{ seat }}
      </div>
    </div>

    <!-- 行动按钮（夜晚阶段显示） -->
    <div v-if="showActionButtons" class="action-buttons">
      <button
        v-for="action in availableActions"
        :key="action.type"
        @click.stop="emitAction(action.type)"
        class="action-button"
        :class="action.class"
        :title="action.title"
      >
        {{ action.label }}
      </button>
    </div>

    <!-- 高亮边框（当前玩家） -->
    <div v-if="isCurrentPlayer" class="current-player-indicator"></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PlayerState, GamePhase, RoleType } from '@/types'
import { audioService } from '@/services/audioService'

interface Props {
  player: PlayerState
  seat: number
  isCurrentPlayer: boolean
  currentPhase: GamePhase
}

const props = defineProps<Props>()
const emit = defineEmits<{
  action: [actionType: string, targetSeat: number]
}>()

// 计算玩家首字母
const playerInitial = computed(() => {
  return props.player.nickname.charAt(0).toUpperCase()
})

// 计算角色显示名称
const roleDisplayName = computed(() => {
  if (!props.player.role) return '未分配'
  
  const roleNames: Record<RoleType, string> = {
    [RoleType.VILLAGER]: '村民',
    [RoleType.WOLF]: '狼人',
    [RoleType.SEER]: '预言家',
    [RoleType.WITCH]: '女巫',
    [RoleType.HUNTER]: '猎人',
    [RoleType.GUARD]: '守卫',
    [RoleType.IDIOT]: '白痴',
    [RoleType.PSYCHIC]: '通灵师',
    [RoleType.KNIGHT]: '骑士',
    [RoleType.WOLF_KING]: '狼王',
    [RoleType.WOLF_BEAUTY]: '狼美人',
    [RoleType.MECHANICAL_WOLF]: '机械狼',
    [RoleType.DREAMWEAVER]: '摄梦人',
    [RoleType.DEMON_HUNTER]: '恶魔猎手',
    [RoleType.MIXED_BLOOD]: '混血儿',
    [RoleType.SHAMAN]: '萨满'
  }
  
  return roleNames[props.player.role] || props.player.role
})

// 计算卡片样式类
const cardClasses = computed(() => {
  const classes = []
  
  // 基础样式
  classes.push('bg-white rounded-lg shadow-md p-3 transition-all duration-200')
  
  // 当前玩家高亮
  if (props.isCurrentPlayer) {
    classes.push('ring-2 ring-purple-500 ring-opacity-50')
  }
  
  // 死亡状态
  if (!props.player.isAlive) {
    classes.push('opacity-60 grayscale')
  }
  
  // 可点击状态
  if (showActionButtons.value && props.player.isAlive) {
    classes.push('cursor-pointer hover:shadow-lg hover:scale-105')
  }
  
  return classes.join(' ')
})

// 计算头像样式类
const avatarClasses = computed(() => {
  const classes = ['w-12 h-12 rounded-full flex items-center justify-center font-bold text-white']
  
  // 根据角色设置头像颜色
  if (props.player.role) {
    if (props.player.role.includes('WOLF')) {
      classes.push('bg-red-500')
    } else if ([RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD].includes(props.player.role)) {
      classes.push('bg-blue-500')
    } else {
      classes.push('bg-purple-500')
    }
  } else {
    classes.push('bg-gray-400')
  }
  
  // 死亡状态
  if (!props.player.isAlive) {
    classes.push('bg-gray-300')
  }
  
  return classes.join(' ')
})

// 计算角色文字样式
const roleTextClass = computed(() => {
  if (!props.player.role) return 'text-gray-500'
  
  if (props.player.role.includes('WOLF')) {
    return 'text-red-600'
  } else if ([RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD].includes(props.player.role)) {
    return 'text-blue-600'
  } else {
    return 'text-purple-600'
  }
})

// 是否显示行动按钮
const showActionButtons = computed(() => {
  return props.currentPhase === 'night' && 
         props.player.isAlive && 
         !props.isCurrentPlayer
})

// 可用的行动
const availableActions = computed(() => {
  const actions = []
  
  if (props.currentPhase === 'night') {
    // 夜晚通用行动
    actions.push({
      type: 'check',
      label: '查验',
      title: '查验身份',
      class: 'bg-blue-100 text-blue-700 hover:bg-blue-200'
    })
    
    // 狼人行动
    actions.push({
      type: 'kill',
      label: '刀杀',
      title: '狼人刀杀',
      class: 'bg-red-100 text-red-700 hover:bg-red-200'
    })
  }
  
  return actions
})

// 处理点击事件
const handleClick = () => {
  if (showActionButtons.value) {
    // 默认执行首个行动
    if (availableActions.value.length > 0) {
      emitAction(availableActions.value[0].type)
    }
  }
}

// 发出行动事件
const emitAction = (actionType: string) => {
  audioService.playSound('button_click').catch(console.error)
  emit('action', actionType, props.seat)
}
</script>

<style scoped>
.player-card {
  position: relative;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
}

.avatar-section {
  position: relative;
  display: flex;
  justify-content: center;
  margin-bottom: 0.5rem;
}

.status-indicators {
  position: absolute;
  top: -4px;
  right: -4px;
  display: flex;
  gap: 2px;
}

.status {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
}

.status.ready {
  background-color: #10b981;
  color: white;
}

.status.dead {
  background-color: #6b7280;
  color: white;
}

.status.host {
  background-color: #f59e0b;
  color: white;
}

.player-info {
  text-align: center;
  flex-grow: 1;
}

.player-name {
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
  word-break: break-all;
}

.player-role {
  font-size: 0.75rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.player-seat {
  font-size: 0.7rem;
}

.action-buttons {
  display: flex;
  gap: 0.25rem;
  justify-content: center;
  margin-top: 0.5rem;
}

.action-button {
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.7rem;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.action-button:hover {
  transform: translateY(-1px);
}

.current-player-indicator {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 0.5rem;
  background: linear-gradient(45deg, #8b5cf6, #a78bfa, #c4b5fd);
  z-index: -1;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.8;
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .player-card {
    padding: 0.75rem;
    min-height: 100px;
  }
  
  .avatar {
    width: 10px;
    height: 10px;
    font-size: 0.875rem;
  }
  
  .player-name {
    font-size: 0.8rem;
  }
  
  .player-role {
    font-size: 0.7rem;
  }
  
  .action-button {
    padding: 0.2rem 0.4rem;
    font-size: 0.65rem;
  }
}
</style>