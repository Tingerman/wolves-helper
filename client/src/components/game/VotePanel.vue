<template>
  <div class="vote-panel fixed bottom-0 left-0 right-0 bg-white border-t border-purple-200 shadow-lg z-50">
    <div class="max-w-4xl mx-auto p-4">
      <!-- 投票标题 -->
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-purple-800">投票放逐</h3>
        
        <!-- 投票状态 -->
        <div class="vote-status flex items-center space-x-2">
          <span class="text-sm text-purple-600" v-if="hasVoted">
            已投给 {{ votedTargetName }}
          </span>
          <span v-else class="text-sm text-purple-600">请选择投票目标</span>
        </div>
      </div>

      <!-- 投票说明 -->
      <p class="text-purple-600 text-sm mb-4">
        请选择要放逐的玩家。每位存活玩家只能投票一次。
      </p>

      <!-- 玩家投票选择 -->
      <div class="vote-targets mb-4">
        <h4 class="text-sm font-medium text-purple-700 mb-2">投票目标：</h4>
        
        <!-- 存活玩家网格 -->
        <div class="targets-grid grid grid-cols-3 gap-3">
          <button
            v-for="player in alivePlayers"
            :key="player.seat"
            @click="selectTarget(player.seat)"
            class="vote-target-button p-3 rounded-lg border-2 transition-all duration-200"
            :class="getVoteButtonClass(player.seat)"
            :disabled="!player.isAlive"
          >
            <div class="flex flex-col items-center">
              <div class="target-seat text-lg font-bold">{{ player.seat }}</div>
              <div class="target-name text-xs truncate w-full text-center">
                {{ player.nickname }}
              </div>
              <div v-if="voteCounts[player.seat] > 0" class="vote-count text-xs text-purple-600 mt-1">
                {{ voteCounts[player.seat] }}票
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- 弃权按钮 -->
      <div class="abstain-section mb-4">
        <button
          @click="selectTarget(0)"
          class="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-lg border-2 transition-all"
          :class="getAbstainButtonClass()"
        >
          <div class="flex items-center justify-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>弃权投票</span>
          </div>
        </button>
      </div>

      <!-- 投票按钮 -->
      <div class="vote-actions flex space-x-3">
        <button
          @click="submitVote"
          :disabled="!selectedTarget && selectedTarget !== 0"
          class="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submitButtonText }}
        </button>
        
        <button
          @click="clearSelection"
          class="px-6 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-all"
        >
          重新选择
        </button>
      </div>

      <!-- 投票进度 -->
      <div v-if="voteProgress > 0" class="vote-progress mt-4">
        <div class="flex justify-between text-xs text-purple-600 mb-1">
          <span>投票进度</span>
          <span>{{ votedPlayersCount }} / {{ totalVoters }} 已投票</span>
        </div>
        <div class="progress-bar bg-purple-200 rounded-full h-2">
          <div 
            class="progress-fill bg-purple-600 h-2 rounded-full transition-all duration-300"
            :style="{ width: `${voteProgress}%` }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import type { PlayerState } from '@/types'
import { audioService } from '@/services/audioService'

interface Props {
  players: PlayerState[]
  currentVote: number | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  vote: [targetSeat: number]
}>()

const gameStore = useGameStore()
const selectedTarget = ref<number | null>(null)

// 计算存活玩家
const alivePlayers = computed(() => {
  return props.players.filter(player => player.isAlive)
})

// 计算投票计数
const voteCounts = computed(() => {
  const counts: Record<number, number> = {}
  alivePlayers.value.forEach(player => {
    counts[player.seat] = 0
  })
  
  // 这里应该从服务器获取实际的投票数据
  // 暂时使用模拟数据
  return counts
})

// 是否已投票
const hasVoted = computed(() => {
  return props.currentVote !== null
})

// 已投票的目标名称
const votedTargetName = computed(() => {
  if (props.currentVote === 0) return '弃权'
  const player = props.players.find(p => p.seat === props.currentVote)
  return player ? player.nickname : '未知玩家'
})

// 提交按钮文字
const submitButtonText = computed(() => {
  if (selectedTarget.value === 0) return '确认弃权'
  if (selectedTarget.value) return `投票给 ${getTargetName(selectedTarget.value)}`
  return '请选择投票目标'
})

// 投票进度
const votedPlayersCount = computed(() => {
  // 这里应该从服务器获取实际数据
  // 暂时返回模拟值
  return Math.floor(alivePlayers.value.length * 0.6)
})

const totalVoters = computed(() => {
  return alivePlayers.value.length
})

const voteProgress = computed(() => {
  if (totalVoters.value === 0) return 0
  return (votedPlayersCount.value / totalVoters.value) * 100
})

// 获取目标名称
const getTargetName = (seat: number): string => {
  const player = props.players.find(p => p.seat === seat)
  return player?.nickname || `玩家${seat}`
}

// 获取投票按钮样式
const getVoteButtonClass = (seat: number) => {
  const baseClass = 'border-purple-200 hover:border-purple-400'
  
  if (selectedTarget.value === seat) {
    return 'border-purple-600 bg-purple-50 shadow-md'
  }
  
  if (props.currentVote === seat) {
    return 'border-green-500 bg-green-50'
  }
  
  return baseClass
}

// 获取弃权按钮样式
const getAbstainButtonClass = () => {
  const baseClass = 'border-gray-300'
  
  if (selectedTarget.value === 0) {
    return 'border-purple-600 bg-purple-50'
  }
  
  if (props.currentVote === 0) {
    return 'border-green-500 bg-green-50'
  }
  
  return baseClass
}

// 选择目标
const selectTarget = (target: number) => {
  if (hasVoted.value) return // 已投票不可更改
  
  selectedTarget.value = target
  audioService.playSound('button_click').catch(console.error)
}

// 提交投票
const submitVote = () => {
  if (selectedTarget.value === null && selectedTarget.value !== 0) return
  if (hasVoted.value) return // 防止重复投票
  
  emit('vote', selectedTarget.value)
  audioService.playSound('notification').catch(console.error)
}

// 清空选择
const clearSelection = () => {
  if (hasVoted.value) return // 已投票不可更改
  selectedTarget.value = null
  audioService.playSound('button_click').catch(console.error)
}

// 监听当前投票状态重置选择
watch(() => props.currentVote, (newVote) => {
  if (newVote !== null) {
    selectedTarget.value = newVote
  }
})

// 初始化选择
if (props.currentVote !== null) {
  selectedTarget.value = props.currentVote
}
</script>

<style scoped>
.vote-panel {
  animation: slideUp 0.3s ease-out;
}

.targets-grid {
  max-height: 200px;
  overflow-y: auto;
}

.vote-target-button {
  min-height: 70px;
  transition: all 0.3s ease;
}

.vote-target-button:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
}

.vote-target-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.vote-target-button:disabled:hover {
  transform: none;
  box-shadow: none;
}

.progress-bar {
  overflow: hidden;
}

.progress-fill {
  transition: width 0.5s ease-in-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .vote-panel {
    padding: 1rem;
  }
  
  .targets-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }
  
  .vote-target-button {
    min-height: 60px;
    padding: 0.75rem;
  }
  
  .vote-actions {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  button {
    min-height: 48px;
    font-size: 1rem;
  }
}

/* 平板优化 */
@media (max-width: 1024px) and (min-width: 769px) {
  .targets-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

/* 高对比度模式支持 */
@media (prefers-contrast: high) {
  .vote-target-button {
    border-width: 3px;
  }
  
  .progress-fill {
    background-color: #000;
  }
}

/* 减少动画模式支持 */
@media (prefers-reduced-motion: reduce) {
  .vote-target-button,
  .progress-fill {
    transition: none;
  }
  
  .vote-panel {
    animation: none;
  }
}
</style>