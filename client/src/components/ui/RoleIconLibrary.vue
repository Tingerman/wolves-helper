<template>
  <div class="role-icon-library">
    <!-- 角色图标展示网格 -->
    <div class="role-grid">
      <div 
        v-for="role in allRoles" 
        :key="role"
        class="role-item"
        @click="$emit('roleSelect', role)"
      >
        <RoleIcon 
          :role="role" 
          size="lg"
          :showName="true"
          class="cursor-pointer transition-transform hover:scale-110"
        />
        <div class="role-info mt-2 text-center">
          <div class="role-name font-semibold text-purple-800">{{ getRoleName(role) }}</div>
          <div class="role-description text-xs text-purple-600 mt-1">{{ getRoleDescription(role) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RoleType } from '@/types'
import RoleIcon from './RoleIcon.vue'

interface Props {
  filter?: 'good' | 'evil' | 'all'
  selectable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  filter: 'all',
  selectable: false
})

const emit = defineEmits<{
  roleSelect: [role: RoleType]
}>()

// 所有可用角色
const allRoles: RoleType[] = [
  RoleType.VILLAGER,
  RoleType.WOLF,
  RoleType.SEER,
  RoleType.WITCH,
  RoleType.HUNTER,
  RoleType.GUARD,
  RoleType.IDIOT,
  RoleType.PSYCHIC,
  RoleType.KNIGHT,
  RoleType.WOLF_KING,
  RoleType.WOLF_BEAUTY,
  RoleType.MECHANICAL_WOLF,
  RoleType.DREAMWEAVER,
  RoleType.DEMON_HUNTER,
  RoleType.MIXED_BLOOD,
  RoleType.SHAMAN
]

// 角色阵营分组
const goodRoles: RoleType[] = [
  RoleType.VILLAGER,
  RoleType.SEER,
  RoleType.WITCH,
  RoleType.HUNTER,
  RoleType.GUARD,
  RoleType.IDIOT,
  RoleType.PSYCHIC,
  RoleType.KNIGHT,
  RoleType.DREAMWEAVER,
  RoleType.DEMON_HUNTER,
  RoleType.SHAMAN
]

const evilRoles: RoleType[] = [
  RoleType.WOLF,
  RoleType.WOLF_KING,
  RoleType.WOLF_BEAUTY,
  RoleType.MECHANICAL_WOLF,
  RoleType.MIXED_BLOOD
]

// 过滤后的角色列表
const filteredRoles = computed(() => {
  switch (props.filter) {
    case 'good':
      return goodRoles
    case 'evil':
      return evilRoles
    default:
      return allRoles
  }
})

// 角色名称映射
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

// 角色描述
const roleDescriptions: Record<RoleType, string> = {
  [RoleType.VILLAGER]: '普通村民，白天投票找出狼人',
  [RoleType.WOLF]: '狼人团队，夜晚杀人',
  [RoleType.SEER]: '夜晚查验一名玩家身份',
  [RoleType.WITCH]: '拥有解药和毒药',
  [RoleType.HUNTER]: '死亡时开枪带走一人',
  [RoleType.GUARD]: '每晚守护一名玩家',
  [RoleType.IDIOT]: '被投票出局不会死亡',
  [RoleType.PSYCHIC]: '夜晚知晓所有存活角色类型',
  [RoleType.KNIGHT]: '白天指定一名玩家进行决斗',
  [RoleType.WOLF_KING]: '被放逐可开枪带走一人',
  [RoleType.WOLF_BEAUTY]: '夜晚魅惑一名玩家',
  [RoleType.MECHANICAL_WOLF]: '复制其他角色的技能',
  [RoleType.DREAMWEAVER]: '摄梦保护或连续两晚杀戮',
  [RoleType.DEMON_HUNTER]: '夜晚可以猎杀一名玩家',
  [RoleType.MIXED_BLOOD]: '第一晚选择支持好人或狼人',
  [RoleType.SHAMAN]: '祝福或诅咒一名玩家'
}

// 角色阵营
const roleAlignment: Record<RoleType, 'good' | 'evil' | 'neutral'> = {
  [RoleType.VILLAGER]: 'good',
  [RoleType.WOLF]: 'evil',
  [RoleType.SEER]: 'good',
  [RoleType.WITCH]: 'good',
  [RoleType.HUNTER]: 'good',
  [RoleType.GUARD]: 'good',
  [RoleType.IDIOT]: 'good',
  [RoleType.PSYCHIC]: 'good',
  [RoleType.KNIGHT]: 'good',
  [RoleType.WOLF_KING]: 'evil',
  [RoleType.WOLF_BEAUTY]: 'evil',
  [RoleType.MECHANICAL_WOLF]: 'evil',
  [RoleType.DREAMWEAVER]: 'good',
  [RoleType.DEMON_HUNTER]: 'good',
  [RoleType.MIXED_BLOOD]: 'neutral',
  [RoleType.SHAMAN]: 'good'
}

// 公用方法
const getRoleName = (role: RoleType): string => {
  return roleNames[role] || '未知角色'
}

const getRoleDescription = (role: RoleType): string => {
  return roleDescriptions[role] || '角色信息未定义'
}

const getRoleAlignment = (role: RoleType): string => {
  const alignment = roleAlignment[role]
  return alignment === 'good' ? '好人阵营' : alignment === 'evil' ? '狼人阵营' : '中立'
}

// 导出方法供外部使用
defineExpose({
  getRoleName,
  getRoleDescription,
  getRoleAlignment,
  getAllRoles: () => allRoles,
  getGoodRoles: () => goodRoles,
  getEvilRoles: () => evilRoles
})
</script>

<style scoped>
.role-icon-library {
  max-width: 100%;
}

.role-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 1.5rem;
  padding: 1rem;
}

.role-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.role-item:hover {
  border-color: #8b5cf6;
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(139, 92, 246, 0.2);
}

.role-info {
  max-width: 100%;
}

.role-name {
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.2;
}

.role-description {
  font-size: 0.75rem;
  line-height: 1.3;
  opacity: 0.8;
}

/* 移动端优化 */
@media (max-width: 768px) {
  .role-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 1rem;
    padding: 0.5rem;
  }
  
  .role-item {
    padding: 0.75rem;
  }
  
  .role-name {
    font-size: 0.8rem;
  }
  
  .role-description {
    font-size: 0.7rem;
  }
}

/* 平板优化 */
@media (max-width: 1024px) and (min-width: 769px) {
  .role-grid {
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  }
}

/* 大屏幕优化 */
@media (min-width: 1200px) {
  .role-grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
}

/* 高对比度模式支持 */
@media (prefers-contrast: high) {
  .role-item {
    border-color: #000;
    background: #fff;
  }
  
  .role-item:hover {
    border-color: #8b5cf6;
    background: #f5f3ff;
  }
}

/* 减少动画模式支持 */
@media (prefers-reduced-motion: reduce) {
  .role-item,
  .role-item:hover {
    transition: none;
    transform: none;
  }
}
</style>