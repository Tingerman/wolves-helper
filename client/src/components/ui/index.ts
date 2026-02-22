// UI 组件统一导出文件
export { default as AudioControls } from './AudioControls.vue'
export { default as RoleIcon } from './RoleIcon.vue'
export { default as RoleIconLibrary } from './RoleIconLibrary.vue'
export { default as PlayerCard } from '../game/PlayerCard.vue'
export { default as ActionPanel } from '../game/ActionPanel.vue'
export { default as VotePanel } from '../game/VotePanel.vue'

// 工具函数导出
export * from './RoleIconLibrary.vue' // 导出角色相关工具函数

// 类型导出
export type { GamePreset } from '../../data/gamePresets'

// 常量导出
export { gamePresets } from '../../data/gamePresets'