<template>
  <div class="audio-controls">
    <!-- 音频控制按钮 -->
    <button
      @click="toggleMute"
      class="audio-toggle bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-3 shadow-lg transition-all duration-200"
      :class="{ 'text-red-500': isMuted }"
      :title="isMuted ? '取消静音' : '静音'"
    >
      <svg v-if="isMuted" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
      </svg>
      <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072M12 6a9 9 0 010 12m4.5-15.5a12.5 12.5 0 010 17.5M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
      </svg>
    </button>

    <!-- 音量滑块（展开时显示） -->
    <div 
      v-if="showVolumeSlider" 
      class="volume-slider absolute bottom-full mb-2 bg-white bg-opacity-90 rounded-lg p-3 shadow-lg"
    >
      <div class="flex items-center space-x-2 min-w-[120px]">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072M12 6a9 9 0 010 12m4.5-15.5a12.5 12.5 0 010 17.5" />
        </svg>
        <input
          v-model="volume"
          type="range"
          min="0"
          max="100"
          class="volume-range w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer slider"
          @input="updateVolume"
        />
        <span class="text-xs text-purple-600 font-medium min-w-[30px]">{{ volume }}%</span>
      </div>
    </div>

    <!-- 测试音效按钮 -->
    <button
      v-if="showVolumeSlider"
      @click="testSound"
      class="test-button absolute bottom-full mb-2 left-full ml-2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-lg px-3 py-2 shadow-lg text-sm text-purple-600 font-medium transition-all"
    >
      测试音效
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { audioService } from '@/services/audioService'

const volume = ref(70)
const showVolumeSlider = ref(false)
let hideVolumeSliderTimer: number | null = null

// 计算静音状态
const isMuted = computed(() => audioService.getMuted())

// 切换静音
const toggleMute = () => {
  audioService.setMuted(!isMuted.value)
  audioService.playSound('button_click').catch(console.error)
}

// 更新音量
const updateVolume = () => {
  audioService.setMasterVolume(volume.value / 100)
}

// 测试音效
const testSound = () => {
  audioService.playSound('notification').catch(console.error)
}

// 显示音量滑块
const showSlider = () => {
  showVolumeSlider.value = true
  if (hideVolumeSliderTimer) {
    clearTimeout(hideVolumeSliderTimer)
  }
}

// 隐藏音量滑块
const hideSlider = () => {
  hideVolumeSliderTimer = setTimeout(() => {
    showVolumeSlider.value = false
  }, 500)
}

// 初始化音量
onMounted(() => {
  volume.value = Math.round(audioService.getMasterVolume() * 100)
})

// 清理定时器
onUnmounted(() => {
  if (hideVolumeSliderTimer) {
    clearTimeout(hideVolumeSliderTimer)
  }
})
</script>

<style scoped>
.audio-controls {
  position: relative;
  display: inline-block;
}

.audio-toggle {
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.audio-toggle:hover {
  transform: scale(1.1);
  box-shadow: 0 8px 20px rgba(139, 92, 246, 0.3);
}

.volume-slider {
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: slideDown 0.2s ease-out;
}

.test-button {
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: slideDown 0.2s ease-out 0.1s both;
}

/* 自定义滑块样式 */
.volume-range::-webkit-slider-thumb {
  appearance: none;
  height: 16px;
  width: 16px;
  border-radius: 50%;
  background: #8b5cf6;
  cursor: pointer;
  border: 2px solid white;
  box-shadow: 0 2px 6px rgba(139, 92, 246, 0.4);
}

.volume-range::-moz-range-thumb {
  height: 16px;
  width: 16px;
  border-radius: 50%;
  background: #8b5cf6;
  cursor: pointer;
  border: 2px solid white;
  box-shadow: 0 2px 6px rgba(139, 92, 246, 0.4);
}

.volume-range::-webkit-slider-track {
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(90deg, #8b5cf6, #c4b5fd);
}

.volume-range::-moz-range-track {
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(90deg, #8b5cf6, #c4b5fd);
  border: none;
}

/* 动画 */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .audio-toggle {
    padding: 2.5rem;
    min-height: 60px;
    min-width: 60px;
  }
  
  .volume-slider {
    padding: 1rem;
    min-width: 140px;
  }
  
  .test-button {
    padding: 0.75rem 1rem;
    font-size: 0.9rem;
  }
  
  .volume-range::-webkit-slider-thumb {
    height: 20px;
    width: 20px;
  }
}

/* 触摸设备交互优化 */
@media (hover: none) and (pointer: coarse) {
  .audio-toggle:active {
    transform: scale(0.95);
  }
  
  .volume-slider {
    padding: 1.5rem;
  }
}
</style>