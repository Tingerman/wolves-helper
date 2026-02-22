<template>
  <div class="action-panel fixed bottom-0 left-0 right-0 bg-white border-t border-purple-200 shadow-lg z-50">
    <div class="max-w-4xl mx-auto p-4">
      <!-- 行动标题和倒计时 -->
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-purple-800">
          {{ actionTitle }}
        </h3>
        
        <div class="countdown flex items-center space-x-2">
          <span class="text-sm text-purple-600">剩余时间</span>
          <div class="countdown-timer bg-purple-100 text-purple-700 px-3 py-1 rounded-lg font-mono font-bold">
            {{ formattedTime }}
          </div>
        </div>
      </div>

      <!-- 行动说明 -->
      <p class="text-purple-600 text-sm mb-4">
        {{ actionDescription }}
      </p>

      <!-- 目标选择区域 -->
      <div v-if="hasTargets" class="targets-section">
        <h4 class="text-sm font-medium text-purple-700 mb-2">选择目标：</h4>
        
        <!-- 目标按钮网格 -->
        <div class="targets-grid grid grid-cols-3 gap-2 mb-4">
          <button
            v-for="target in availableTargets"
            :key="target"
            @click="selectTarget(target)"
            class="target-button p-3 rounded-lg border-2 transition-all duration-200"
            :class="getTargetButtonClass(target)"
          >
            <div class="flex flex-col items-center">
              <div class="target-seat text-lg font-bold">{{ target }}</div>
              <div class="target-name text-xs truncate w-full text-center">
                {{ getTargetName(target) }}
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- 行动按钮 -->
      <div class="action-buttons flex space-x-3">
        <!-- 提交行动 -->
        <button
          @click="submitAction"
          :disabled="!canSubmit"
          class="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submitButtonText }}
        </button>
        
        <!-- 取消/跳过 -->
        <button
          @click="skipAction"
          class="px-6 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-all"
        >
          {{ skipButtonText }}
        </button>
      </div>

      <!-- 行动历史 -->
      <div v-if="actionHistory.length > 0" class="action-history mt-4">
        <h4 class="text-sm font-medium text-purple-700 mb-2">行动记录：</h4>
        <div class="history-list max-h-20 overflow-y-auto">
          <div 
            v-for="(record, index) in actionHistory" 
            :key="index"
            class="history-item text-xs text-purple-600 py-1"
          >
            {{ record }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import type { RoleType } from '@/types'
import { audioService } from '@/services/audioService'

interface Props {
  currentRole: RoleType | null
  availableTargets: number[]
  timeLimit: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  action: [actionType: string, target?: number]
}>()

const gameStore = useGameStore()
const selectedTarget = ref<number | null>(null)
const timeLeft = ref(props.timeLimit)
const actionHistory = ref<string[]>([])
let countdownTimer: number | null = null

// 计算行动标题
const actionTitle = computed(() => {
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
  
  const roleName = props.currentRole ? roleNames[props.currentRole] : '未知角色'
  return `${roleName}行动`
})

// 计算行动说明
const actionDescription = computed(() => {
  const descriptions: Record<RoleType, string> = {
    [RoleType.WOLF]: '请选择要刀杀的目标玩家',
    [RoleType.SEER]: '请选择要查验身份的玩家',
    [RoleType.WITCH]: '请选择使用解药或毒药的目标',
    [RoleType.GUARD]: '请选择要守护的玩家',
    [RoleType.HUNTER]: '准备开枪技能（天亮后使用）',
    [RoleType.WOLF_KING]: '请选择刀杀目标（可带人）',
    [RoleType.WOLF_BEAUTY]: '请选择魅惑目标',
    [RoleType.DREAMWEAVER]: '请选择要摄梦的目标',
    [RoleType.PSYCHIC]: '请查验存活玩家身份',
    [RoleType.MIXED_BLOOD]: '请选择要支持的目标',
    [RoleType.SHAMAN]: '请选择要祝福或诅咒的目标',
    [RoleType.VILLAGER]: '村民无需行动'
  }
  
  return props.currentRole ? descriptions[props.currentRole] || '请执行角色行动' : '等待行动指令'
})

// 格式化时间显示
const formattedTime = computed(() => {
  const minutes = Math.floor(timeLeft.value / 60)
  const seconds = timeLeft.value % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

// 是否有目标选择
const hasTargets = computed(() => {
  return props.availableTargets.length > 0 && 
         props.currentRole !== RoleType.VILLAGER
})

// 是否可以提交
const canSubmit = computed(() => {
  if (!props.currentRole) return false
  
  // 村民无需提交
  if (props.currentRole === RoleType.VILLAGER) return true
  
  // 需要目标但未选择目标
  if (hasTargets.value && selectedTarget.value === null) return false
  
  return true
})

// 提交按钮文字
const submitButtonText = computed(() => {
  if (props.currentRole === RoleType.VILLAGER) return '确认（村民无行动）'
  return selectedTarget.value ? '提交行动' : '请选择目标'
})

// 跳过按钮文字
const skipButtonText = computed(() => {
  if (props.currentRole === RoleType.WITCH) return '不使用技能'
  return '跳过行动'
})

// 获取目标名称
const getTargetName = (seat: number): string => {
  const player = gameStore.state.players.get(seat)
  return player?.nickname || `玩家${seat}`
}

// 获取目标按钮样式
const getTargetButtonClass = (target: number) => {
  const baseClass = 'border-purple-200 hover:border-purple-400'
  
  if (selectedTarget.value === target) {
    return 'border-purple-600 bg-purple-50 shadow-md'
  }
  
  return baseClass
}

// 选择目标
const selectTarget = (target: number) => {
  if (selectedTarget.value === target) {
    selectedTarget.value = null
  } else {
    selectedTarget.value = target
    audioService.playSound('button_click').catch(console.error)
    
    // 添加行动记录
    const actionRecord = `${actionTitle.value}：选择目标 ${target}`
    actionHistory.value.unshift(actionRecord)
  }
}

// 提交行动
const submitAction = () => {
  if (!canSubmit.value) return
  
  let actionType = 'confirm'
  if (props.currentRole === RoleType.WOLF) actionType = 'kill'
  if (props.currentRole === RoleType.SEER) actionType = 'check'
  if (props.currentRole === RoleType.WITCH) actionType = selectedTarget.value ? 'antidote' : 'skip'
  if (props.currentRole === RoleType.GUARD) actionType = 'protect'
  
  emit('action', actionType, selectedTarget.value || undefined)
  
  // 播放音效
  audioService.playSound('notification').catch(console.error)
  
  // 清空选择
  selectedTarget.value = null
}

// 跳过行动
const skipAction = () => {
  emit('action', 'skip')
  audioService.playSound('button_click').catch(console.error)
}

// 倒计时逻辑
const startCountdown = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  
  timeLeft.value = props.timeLimit
  countdownTimer = setInterval(() => {
    timeLeft.value--
    
    if (timeLeft.value <= 0) {
      // 时间到，自动跳过
      if (countdownTimer) {
        clearInterval(countdownTimer)
      }
      skipAction()
    }
    
    // 最后10秒播放提示音
    if (timeLeft.value === 10) {
      audioService.playSound('notification').catch(console.error)
    }
  }, 1000)
}

// 监听角色变化重置状态
watch(() => props.currentRole, (newRole) => {
  selectedTarget.value = null
  actionHistory.value = []
  
  if (newRole) {
    startCountdown()
    
    // 添加开始行动记录
    actionHistory.value.unshift(`${actionTitle.value}：开始行动`)
  }
})

// 组件挂载和卸载
onMounted(() => {
  if (props.currentRole) {
    startCountdown()
  }
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<style scoped>
.action-panel {
  animation: slideUp 0.3s ease-out;
}

.targets-grid {
  max-height: 200px;
  overflow-y: auto;
}

.target-button {
  min-height: 60px;
  transition: all 0.3s ease;
}

.target-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
}

.target-button:active {
  transform: translateY(0);
}

.history-list {
  scrollbar-width: thin;
  scrollbar-color: #c4b5fd #f5f3ff;
}

.history-list::-webkit-scrollbar {
  width: 4px;
}

.history-list::-webkit-scrollbar-track {
  background: #f5f3ff;
  border-radius: 2px;
}

.history-list::-webkit-scrollbar-thumb {
  background: #c4b5fd;
  border-radius: 2px;
}

.countdown-timer {
  font-variant-numeric: tabular-nums;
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
  .action-panel {
    padding: 1rem;
  }
  
  .targets-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .target-button {
    min-height: 50px;
    padding: 0.75rem;
  }
  
  .action-buttons {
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
</style>