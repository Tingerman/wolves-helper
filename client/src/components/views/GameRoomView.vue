<template>
  <div class="game-room-container">
    <!-- 房间信息栏 -->
    <div class="room-header bg-white rounded-xl shadow-lg p-4 mb-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-xl font-bold text-purple-800">房间: {{ gameStore.state.roomId }}</h2>
          <p class="text-purple-600 text-sm">玩家: {{ gameStore.computedState.totalPlayers }} / 16</p>
        </div>
        
        <div class="text-right">
          <p class="text-purple-700 font-semibold">{{ getPhaseDisplayName(gameStore.state.currentPhase) }}</p>
          <p v-if="gameStore.state.dayCount > 0" class="text-purple-600 text-sm">第 {{ gameStore.state.dayCount }} 天</p>
        </div>
      </div>
    </div>

    <!-- 玩家网格视图 -->
    <div class="players-grid mb-6">
      <h3 class="text-lg font-semibold text-purple-800 mb-4">玩家列表</h3>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <PlayerCard
          v-for="[seat, player] in gameStore.state.players"
          :key="seat"
          :player="player"
          :seat="seat"
          :is-current-player="seat === gameStore.state.seat"
          :current-phase="gameStore.state.currentPhase"
          @action="handlePlayerAction"
        />
      </div>
    </div>

    <!-- 游戏状态面板 -->
    <div class="game-panel bg-white rounded-xl shadow-lg p-4 mb-6">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-purple-800">游戏状态</h3>
        
        <!-- 准备/开始游戏按钮 -->
        <div v-if="!gameStore.computedState.isGameStarted">
          <button
            v-if="gameStore.state.currentPhase === 'lobby'"
            @click="toggleReady"
            :disabled="!gameStore.state.seat"
            class="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
          >
            {{ getPlayer()?.isReady ? '取消准备' : '准备游戏' }}
          </button>
          
          <button
            v-if="gameStore.computedState.isHost && gameStore.computedState.allPlayersReady"
            @click="startGame"
            class="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg ml-2 transition-colors"
          >
            开始游戏
          </button>
        </div>
      </div>

      <!-- 游戏信息 -->
      <div class="game-info grid md:grid-cols-3 gap-4 text-sm">
        <div class="text-center">
          <span class="font-semibold text-purple-700">存活玩家</span>
          <p class="text-2xl font-bold text-purple-600">{{ gameStore.computedState.alivePlayers.length }}</p>
        </div>
        <div class="text-center">
          <span class="font-semibold text-purple-700">存活狼人</span>
          <p class="text-2xl font-bold text-purple-600">{{ gameStore.computedState.wolvesAlive }}</p>
        </div>
        <div class="text-center">
          <span class="font-semibold text-purple-700">存活神职</span>
          <p class="text-2xl font-bold text-purple-600">{{ gameStore.computedState.godsAlive }}</p>
        </div>
      </div>
    </div>

    <!-- 行动面板 -->
    <ActionPanel
      v-if="showActionPanel"
      :current-role="gameStore.state.currentActionRole"
      :available-targets="gameStore.state.availableTargets"
      :time-limit="gameStore.state.actionTimeLimit"
      @action="handleNightAction"
    />

    <!-- 投票面板 -->
    <VotePanel
      v-if="gameStore.state.currentPhase === 'voting'"
      :players="Array.from(gameStore.state.players.values())"
      :current-vote="gameStore.state.currentVoteTarget"
      @vote="handleVote"
    />

    <!-- 底部控制栏 -->
    <div class="control-bar fixed bottom-0 left-0 right-0 bg-white border-t border-purple-200 p-4">
      <div class="flex justify-between items-center max-w-4xl mx-auto">
        <button
          @click="leaveRoom"
          class="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          离开房间
        </button>
        
        <div class="text-purple-600 text-sm">
          {{ getCurrentPlayerInfo() }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { GamePhase, RoleType } from '@/types'
import PlayerCard from '@/components/game/PlayerCard.vue'
import ActionPanel from '@/components/game/ActionPanel.vue'
import VotePanel from '@/components/game/VotePanel.vue'

const props = defineProps({
  roomId: {
    type: String,
    required: true
  }
})

const gameStore = useGameStore()

// 计算是否显示行动面板
const showActionPanel = computed(() => {
  return gameStore.state.currentActionRole !== null && 
         gameStore.state.currentPhase === 'night'
})

// 获取阶段显示名称
const getPhaseDisplayName = (phase: GamePhase): string => {
  const phaseNames = {
    [GamePhase.LOBBY]: '大厅',
    [GamePhase.NIGHT]: '夜晚',
    [GamePhase.DAYSTART]: '天亮',
    [GamePhase.SPEECH]: '发言',
    [GamePhase.VOTING]: '投票',
    [GamePhase.GAME_END]: '游戏结束'
  }
  return phaseNames[phase] || phase
}

// 获取当前玩家
const getPlayer = () => {
  return gameStore.state.seat !== null ? gameStore.state.players.get(gameStore.state.seat) : null
}

// 切换准备状态
const toggleReady = () => {
  const player = getPlayer()
  if (player) {
    gameStore.setPlayerReady(!player.isReady)
  }
}

// 开始游戏
const startGame = () => {
  // 使用默认板子配置
  gameStore.startGame('standard12')
}

// 处理玩家行动
const handlePlayerAction = (action: string, targetSeat: number) => {
  if (gameStore.state.currentPhase === 'night') {
    handleNightAction(action, targetSeat)
  }
}

// 处理夜晚行动
const handleNightAction = (action: string, target?: number) => {
  gameStore.submitNightAction(action, target)
}

// 处理投票
const handleVote = (targetSeat: number) => {
  gameStore.submitVote(targetSeat)
}

// 离开房间
const leaveRoom = () => {
  gameStore.leaveRoom()
}

// 获取当前玩家信息
const getCurrentPlayerInfo = (): string => {
  const player = getPlayer()
  if (!player) return '未加入游戏'
  
  const roleName = player.role ? `${player.role} (${player.isAlive ? '存活' : '出局'})` : '未分配'
  return `${player.nickname} - ${roleName}`
}
</script>

<style scoped>
.game-room-container {
  max-width: 1200px;
  margin: 0 auto;
  padding-bottom: 80px; /* 为底部控制栏留出空间 */
}

.players-grid {
  min-height: 300px;
}

.control-bar {
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

/* 移动端优化 */
@media (max-width: 768px) {
  .game-room-container {
    padding: 1rem;
    padding-bottom: 100px; /* 移动端更大的底部空间 */
  }
  
  .players-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }
  
  .room-header,
  .game-panel {
    padding: 1rem;
  }
  
  .control-bar {
    padding: 1rem;
  }
  
  button {
    min-height: 44px;
    min-width: 44px;
  }
}

/* 平板优化 */
@media (max-width: 1024px) and (min-width: 769px) {
  .players-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>