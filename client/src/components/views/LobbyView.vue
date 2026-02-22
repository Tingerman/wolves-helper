<template>
  <div class="lobby-container">
    <!-- 连接面板 -->
    <div v-if="!gameStore.state.isConnected" class="connect-section bg-white rounded-xl shadow-lg p-6 mb-6">
      <h2 class="text-2xl font-bold text-purple-800 mb-4">连接服务器</h2>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-purple-700 mb-2">服务器地址</label>
          <input
            v-model="serverUrl"
            type="text"
            class="w-full px-4 py-3 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="http://localhost:3001"
          />
        </div>
        
        <button
          @click="connectToServer"
          :disabled="gameStore.state.isConnecting"
          class="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ gameStore.state.isConnecting ? '连接中...' : '连接服务器' }}
        </button>
      </div>
    </div>
    
    <!-- 房间面板 -->
    <div v-if="gameStore.state.isConnected" class="room-section bg-white rounded-xl shadow-lg p-6">
      <h2 class="text-2xl font-bold text-purple-800 mb-4">加入房间</h2>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-purple-700 mb-2">房间ID</label>
          <input
            v-model="roomId"
            type="text"
            class="w-full px-4 py-3 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="输入房间ID或创建新房间"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-purple-700 mb-2">昵称</label>
          <input
            v-model="nickname"
            type="text"
            maxlength="10"
            class="w-full px-4 py-3 border border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="请输入昵称"
          />
        </div>
        
        <button
          @click="joinOrCreateRoom"
          :disabled="!nickname"
          class="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          加入房间
        </button>
      </div>
    </div>
    
    <!-- 快速指南 -->
    <div class="guide-section bg-white rounded-xl shadow-lg p-6 mt-6">
      <h3 class="text-xl font-bold text-purple-800 mb-3">游戏指南</h3>
      <div class="grid md:grid-cols-2 gap-4 text-sm text-purple-700">
        <div>
          <h4 class="font-semibold mb-2">📱 移动端优先</h4>
          <p>专为手机和平板优化，支持9-16人游戏</p>
        </div>
        <div>
          <h4 class="font-semibold mb-2">🔊 语音提示</h4>
          <p>完整的音频系统，自动播放角色语音</p>
        </div>
        <div>
          <h4 class="font-semibold mb-2">👥 实时同步</h4>
          <p>WebSocket实时通信，状态自动同步</p>
        </div>
        <div>
          <h4 class="font-semibold mb-2">🎭 多种角色</h4>
          <p>支持标准+扩展角色，预设多种板子</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { audioService } from '@/services/audioService'

const gameStore = useGameStore()
const serverUrl = ref('http://localhost:3001')
const roomId = ref('')
const nickname = ref('')

const connectToServer = async () => {
  try {
    await gameStore.connectSocket(serverUrl.value)
    audioService.playSound('notification')
  } catch (error) {
    console.error('连接服务器失败:', error)
  }
}

const joinOrCreateRoom = () => {
  if (!nickname.value.trim()) return
  
  const finalRoomId = roomId.value.trim() || generateRoomId()
  gameStore.joinRoom(finalRoomId, nickname.value.trim())
}

const generateRoomId = (): string => {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}
</script>

<style scoped>
.lobby-container {
  max-width: 500px;
  margin: 0 auto;
}

.connect-section,
.room-section,
.guide-section {
  backdrop-filter: blur(10px);
}

input:focus {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
}

button:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(139, 92, 246, 0.3);
}

/* 移动端优化 */
@media (max-width: 768px) {
  .lobby-container {
    padding: 1rem;
  }
  
  .connect-section,
  .room-section,
  .guide-section {
    padding: 1.5rem;
  }
  
  button {
    min-height: 48px;
  }
  
  input {
    min-height: 48px;
  }
}
</style>