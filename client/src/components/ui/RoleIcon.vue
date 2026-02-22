<template>
  <div 
    class="role-icon"
    :class="iconClasses"
    :style="iconStyles"
    :title="roleName"
  >
    <!-- 角色图标内容 -->
    <div class="icon-content" v-html="iconSvg"></div>
    
    <!-- 可选：显示角色名称 -->
    <div v-if="showName" class="role-name">
      {{ roleName }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RoleType } from '@/types'

interface Props {
  role: RoleType | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showName?: boolean
  isAlive?: boolean
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  showName: false,
  isAlive: true,
  className: ''
})

// 角色图标的SVG内容（使用简化的Unicode符号代替图标）
const roleIcons: Record<RoleType, string> = {
  [RoleType.VILLAGER]: '👨‍🌾',
  [RoleType.WOLF]: '🐺',
  [RoleType.SEER]: '??',
  [RoleType.WITCH]: '??',
  [RoleType.HUNTER]: '🏹',
  [RoleType.GUARD]: '🛡️',
  [RoleType.IDIOT]: '🤪',
  [RoleType.PSYCHIC]: '🌀',
  [RoleType.KNIGHT]: '⚔️',
  [RoleType.WOLF_KING]: '👑🐺',
  [RoleType.WOLF_BEAUTY]: '💄🐺',
  [RoleType.MECHANICAL_WOLF]: '🤖🐺',
  [RoleType.DREAMWEAVER]: '💤',
  [RoleType.DEMON_HUNTER]: '😈🏹',
  [RoleType.MIXED_BLOOD]: '??',
  [RoleType.SHAMAN]: '🌀🔥'
}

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

// 角色颜色映射
const roleColors: Record<RoleType, string> = {
  [RoleType.VILLAGER]: '#6b7280',
  [RoleType.WOLF]: '#dc2626',
  [RoleType.SEER]: '#3b82f6',
  [RoleType.WITCH]: '#7c3aed',
  [RoleType.HUNTER]: '#f59e0b',
  [RoleType.GUARD]: '#10b981',
  [RoleType.IDIOT]: '#f97316',
  [RoleType.PSYCHIC]: '#8b5cf6',
  [RoleType.KNIGHT]: '#ef4444',
  [RoleType.WOLF_KING]: '#b91c1c',
  [RoleType.WOLF_BEAUTY]: '#be185d',
  [RoleType.MECHANICAL_WOLF]: '#475569',
  [RoleType.DREAMWEAVER]: '#06b6d4',
  [RoleType.DEMON_HUNTER]: '#7e22ce',
  [RoleType.MIXED_BLOOD]: '#c026d3',
  [RoleType.SHAMAN]: '#dc2626'
}

// 计算属性
const iconSvg = computed(() => {
  if (!props.role) return '❓'
  return roleIcons[props.role]
})

const roleName = computed(() => {
  if (!props.role) return '未分配'
  return roleNames[props.role]
})

const iconClasses = computed(() => {
  const classes = ['inline-flex items-center justify-center']
  
  // 尺寸类
  switch (props.size) {
    case 'sm':
      classes.push('w-6 h-6 text-sm')
      break
    case 'md':
      classes.push('w-8 h-8 text-base')
      break
    case 'lg':
      classes.push('w-12 h-12 text-xl')
      break
    case 'xl':
      classes.push('w-16 h-16 text-2xl')
      break
  }
  
  // 死亡状态
  if (!props.isAlive) {
    classes.push('opacity-50 grayscale')
  }
  
  // 自定义类
  if (props.className) {
    classes.push(props.className)
  }
  
  return classes.join(' ')
})

const iconStyles = computed(() => {
  if (!props.role) return {}
  
  return {
    '--role-color': roleColors[props.role]
  }
})

// 获取角色颜色（供外部使用）
const getRoleColor = (role: RoleType): string => {
  return roleColors[role] || '#6b7280'
}

// 导出方法供外部使用
defineExpose({
  getRoleColor
})
</script>

<style scoped>
.role-icon {
  border-radius: 50%;
  background: linear-gradient(135deg, var(--role-color, #6b7280) 0%, 
                            color-mix(in srgb, var(--role-color, #6b7280) 80%, white) 100%);
  color: white;
  font-weight: bold;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.role-icon:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.role-icon::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 30%, 
                            rgba(255, 255, 255, 0.3) 0%, 
                            transparent 50%);
  border-radius: 50%;
}

.icon-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.role-name {
  font-size: 0.7em;
  margin-top: 0.25em;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  line-height: 1;
}

/* 特殊角色效果 */
.role-icon[data-role="WOLF"] {
  background: linear-gradient(135deg, #dc2626 0%, #f87171 100%);
}

.role-icon[data-role="SEER"] {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
}

.role-icon[data-role="WITCH"] {
  background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%);
}

.role-icon[data-role="GUARD"] {
  background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
}

/* 移动端优化 */
@media (max-width: 768px) {
  .role-icon {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  }
  
  .role-icon:hover {
    transform: none; /* 移动端移除悬停效果 */
  }
}

/* 动画效果 */
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.role-icon.pulse {
  animation: pulse 2s infinite;
}

/* 高对比度模式支持 */
@media (prefers-contrast: high) {
  .role-icon {
    border: 2px solid currentColor;
  }
}

/* 减少动画模式支持 */
@media (prefers-reduced-motion: reduce) {
  .role-icon {
    transition: none;
  }
  
  .role-icon.pulse {
    animation: none;
  }
}
</style>