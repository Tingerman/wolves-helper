<template>
  <div id="app" class="min-h-screen bg-gradient-to-br from-purple-400 via-purple-300 to-purple-200">
    <!-- 连接状态指示器 -->
    <div v-if="gameStore.state.isConnecting" class="fixed top-4 left-4 z-50">
      <div class="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg shadow-lg">
        <div class="flex items-center">
          <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-700 mr-2"></div>
          连接中...
        </div>
      </div>
    </div>
    
    <!-- 错误提示 -->
    <div v-if="gameStore.state.connectionError" class="fixed top-4 left-4 z-50">
      <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg shadow-lg">
        {{ gameStore.state.connectionError }}
      </div>
    </div>
    
    <!-- 主内容区域 -->
    <div class="container mx-auto px-4 py-8 max-w-4xl">
      <!-- 游戏标题 -->
      <div class="text-center mb-8">
        <h1 class="text-4xl md:text-5xl font-bold text-purple-800 mb-2">
          🐺 狼人杀自动上帝
        </h1>
        <p class="text-purple-600 text-lg">移动优先的线下狼人杀助手</p>
      </div>
      
      <!-- 路由出口 -->
      <router-view />
      
      <!-- 音频控制 -->
      <AudioControls class="fixed bottom-4 right-4 z-40" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import AudioControls from '@/components/ui/AudioControls.vue'

const gameStore = useGameStore()

// 组件挂载时初始化
onMounted(() => {
  // 可以在这里添加一些初始化逻辑
})

// 组件卸载时清理
onUnmounted(() => {
  gameStore.disconnect()
})
</script>

<style>
/* 全局样式 */
#app {
  font-family: 'PingFang SC', 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 移动端优化 */
@media (max-width: 768px) {
  .container {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}

/* 自定义滚动条 */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: rgba(139, 92, 246, 0.5);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(139, 92, 246, 0.7);
}

/* 触摸设备优化 */
@media (hover: none) and (pointer: coarse) {
  /* 为触摸设备优化交互 */
  button {
    min-height: 44px;
    min-width: 44px;
  }
}
</style>