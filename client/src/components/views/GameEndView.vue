<template>
  <div class="game-end-container">
    <!-- 游戏结果卡片 -->
    <div class="result-card bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md mx-auto">
      <!-- 胜利者图标 -->
      <div class="result-icon mb-6">
        <div 
          class="w-24 h-24 rounded-full mx-auto flex items-center justify-center text-4xl"
          :class="winnerClass"
        >
          {{ winnerIcon }}
        </div>
      </div>
      
      <!-- 结果标题 -->
      <h2 class="text-3xl font-bold mb-4" :class="winnerTextClass">
        {{ winnerTitle }}
      </h2>
      
      <!-- 胜利原因 -->
      <p class="text-purple-600 mb-6 leading-relaxed">
        {{ reason }}
      </p>
      
      <!-- 统计信息 -->
      <div v-if="statistics" class="stats-grid grid grid-cols-2 gap-4 mb-6">
        <div class="stat-item">
          <div class="stat-value text-2xl font-bold text-purple-700">{{ statistics.gameDuration || '--' }}</div>
          <div class="stat-label text-sm text-purple-500">游戏时长</div>
        </div>
        <div class="stat-item">
          <div class="stat-value text-2xl font-bold text-purple-700">{{ statistics.nightCount || '--' }}</div>
          <div class="stat-label text-sm text-purple-500">夜晚轮次</div>
        </div>
      </div>
      
      <!-- 行动按钮 -->
      <div class="space-y-3">
        <button
          @click="backToLobby"
          class="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-transform hover:scale-105"
        >
          返回大厅
        </button>
        
        <button
          @click="playAgain"
          class="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-transform hover:scale-105"
        >
          再来一局
        </button>
      </div>
    </div>

    <!-- 玩家表现摘要 -->
    <div v-if="statistics?.playerStats" class="performance-summary bg-white rounded-xl shadow-lg p-6 mt-8 max-w-2xl mx-auto">
      <h3 class="text-xl font-bold text-purple-800 mb-4">玩家表现</h3>
      <div class="space-y-3">
        <div 
          v-for="stat in statistics.playerStats" 
          :key="stat.seat"
          class="player-stat flex justify-between items-center p-3 rounded-lg border border-purple-100"
        >
          <div class="player-info">
            <span class="font-semibold text-purple-700">{{ stat.nickname }}</span>
            <span class="text-sm text-purple-500 ml-2">({{ stat.role }})</span>
          </div>
          <div class="stat-badges flex gap-2">
            <span v-if="stat.isWinner" class="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">🏆 获胜</span>
            <span v-if="stat.keyActions" class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">⭐ 关键行动</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { audioService } from '@/services/audioService'

interface Props {
  winner?: string
  reason?: string
  statistics?: any
}

const props = defineProps<Props>()
const gameStore = useGameStore()

// 计算胜利者相关样式和图标
const winnerIcon = computed(() => {
  if (props.winner?.includes('狼人')) return '🐺'
  if (props.winner?.includes('好人')) return '👼'
  if (props.winner?.includes('平局')) return '⚖️'
  return '🎮'
})

const winnerClass = computed(() => {
  if (props.winner?.includes('狼人')) return 'bg-red-100 text-red-600'
  if (props.winner?.includes('好人')) return 'bg-green-100 text-green-600'
  return 'bg-gray-100 text-gray-600'
})

const winnerTextClass = computed(() => {
  if (props.winner?.includes('狼人')) return 'text-red-600'
  if (props.winner?.includes('好人')) return 'text-green-600'
  return 'text-gray-600'
})

const winnerTitle = computed(() => {
  return props.winner || '游戏结束'
})

// 返回大厅
const backToLobby = () => {
  gameStore.leaveRoom()
  audioService.playSound('button_click')
}

// 再来一局
const playAgain = () => {
  // 重置游戏状态并重新开始
  gameStore.startGame(gameStore.state.gameState?.boardSetup || 'standard12')
  audioService.playSound('button_click')
}

// 组件挂载时播放结束音效
import { onMounted } from 'vue'
onMounted(() => {
  audioService.playSound('game_end')
})
</script>

<style scoped>
.game-end-container {
  min-height: 100vh;
  padding: 2rem 1rem;
}

.result-card {
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.result-icon {
  transition: transform 0.3s ease;
}

.result-icon:hover {
  transform: scale(1.1);
}

.stat-item {
  padding: 1rem;
  background: linear-gradient(135deg, #f5f3ff, #ede9fe);
  border-radius: 0.75rem;
}

.player-stat {
  transition: all 0.3s ease;
}

.player-stat:hover {
  background-color: #faf5ff;
  transform: translateX(4px);
}

button {
  transition: all 0.3s ease;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(139, 92, 246, 0.3);
}

/* 移动端优化 */
@media (max-width: 768px) {
  .game-end-container {
    padding: 1rem;
  }
  
  .result-card {
    padding: 1.5rem;
  }
  
  .performance-summary {
    padding: 1rem;
  }
  
  button {
    min-height: 48px;
    font-size: 1.1rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
}
</style>