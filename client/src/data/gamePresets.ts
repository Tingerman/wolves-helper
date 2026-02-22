import { RoleType } from '@/types'

export interface GamePreset {
  id: string
  name: string
  description: string
  minPlayers: number
  maxPlayers: number
  roles: RoleType[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  tags: string[]
}

// 标准板子配置
export const gamePresets: GamePreset[] = [
  {
    id: 'standard-9',
    name: '标准9人局',
    description: '经典9人狼人杀，适合新手入门',
    minPlayers: 9,
    maxPlayers: 9,
    roles: [
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.SEER,
      RoleType.WITCH,
      RoleType.HUNTER,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER
    ],
    difficulty: 'beginner',
    tags: ['标准', '新手', '经典']
  },
  {
    id: 'pre-12',
    name: '预女猎白12人局',
    description: '经典预女猎白配置，增加白痴角色',
    minPlayers: 12,
    maxPlayers: 12,
    roles: [
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.SEER,
      RoleType.WITCH,
      RoleType.HUNTER,
      RoleType.IDIOT,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER
    ],
    difficulty: 'intermediate',
    tags: ['预女猎白', '经典', '进阶']
  },
  {
    id: 'advanced-16',
    name: '进阶16人局',
    description: '包含更多特殊角色的复杂板子',
    minPlayers: 16,
    maxPlayers: 16,
    roles: [
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.WOLF_KING,
      RoleType.WOLF_BEAUTY,
      RoleType.SEER,
      RoleType.WITCH,
      RoleType.HUNTER,
      RoleType.GUARD,
      RoleType.IDIOT,
      RoleType.PSYCHIC,
      RoleType.KNIGHT,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER
    ],
    difficulty: 'advanced',
    tags: ['进阶', '复杂', '丰富']
  },
  {
    id: 'wolf-king-14',
    name: '狼王守卫14人局',
    description: '狼王与守卫的对抗，增加游戏策略性',
    minPlayers: 14,
    maxPlayers: 14,
    roles: [
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.WOLF_KING,
      RoleType.SEER,
      RoleType.WITCH,
      RoleType.HUNTER,
      RoleType.GUARD,
      RoleType.IDIOT,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER
    ],
    difficulty: 'intermediate',
    tags: ['狼王', '守卫', '策略']
  },
  {
    id: 'special-roles-15',
    name: '特殊角色15人局',
    description: '包含多种特殊角色，玩法多样',
    minPlayers: 15,
    maxPlayers: 15,
    roles: [
      RoleType.WOLF,
      RoleType.WOLF,
      RoleType.MECHANICAL_WOLF,
      RoleType.WOLF_BEAUTY,
      RoleType.SEER,
      RoleType.WITCH,
      RoleType.DREAMWEAVER,
      RoleType.DEMON_HUNTER,
      RoleType.SHAMAN,
      RoleType.MIXED_BLOOD,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER,
      RoleType.VILLAGER
    ],
    difficulty: 'advanced',
    tags: ['特殊', '多样', '高级']
  }
]

// 获取指定人数的预设板子
export const getPresetsByPlayerCount = (playerCount: number): GamePreset[] => {
  return gamePresets.filter(preset => 
    playerCount >= preset.minPlayers && playerCount <= preset.maxPlayers
  )
}

// 根据难度筛选板子
export const getPresetsByDifficulty = (difficulty: GamePreset['difficulty']): GamePreset[] => {
  return gamePresets.filter(preset => preset.difficulty === difficulty)
}

// 获取板子详情
export const getPresetById = (id: string): GamePreset | undefined => {
  return gamePresets.find(preset => preset.id === id)
}

// 获取随机板子
export const getRandomPreset = (playerCount?: number): GamePreset => {
  const availablePresets = playerCount 
    ? getPresetsByPlayerCount(playerCount)
    : gamePresets
  
  if (availablePresets.length === 0) {
    // 如果没有匹配的预设，创建一个自定义配置
    return {
      id: 'custom',
      name: '自定义配置',
      description: '根据玩家数量自动生成的配置',
      minPlayers: playerCount || 9,
      maxPlayers: playerCount || 16,
      roles: generateCustomRoles(playerCount || 9),
      difficulty: 'intermediate',
      tags: ['自定义', '自动生成']
    }
  }
  
  const randomIndex = Math.floor(Math.random() * availablePresets.length)
  return availablePresets[randomIndex]
}

// 生成自定义角色配置
export const generateCustomRoles = (playerCount: number): RoleType[] => {
  const roles: RoleType[] = []
  
  // 计算狼人数量（大约1/3）
  const wolfCount = Math.floor(playerCount / 3)
  for (let i = 0; i < wolfCount; i++) {
    roles.push(RoleType.WOLF)
  }
  
  // 添加基础神职
  roles.push(RoleType.SEER)
  roles.push(RoleType.WITCH)
  
  // 如果玩家人数较多，添加更多神职
  if (playerCount >= 10) {
    roles.push(RoleType.HUNTER)
  }
  if (playerCount >= 12) {
    roles.push(RoleType.GUARD)
  }
  if (playerCount >= 14) {
    // 随机选择一个高级神职
    const advancedGoodRoles = [RoleType.DREAMWEAVER, RoleType.DEMON_HUNTER, RoleType.SHAMAN]
    const randomGoodRole = advancedGoodRoles[Math.floor(Math.random() * advancedGoodRoles.length)]
    roles.push(randomGoodRole)
  }
  
  // 如果狼人数量较少，添加特殊狼人角色
  if (wolfCount < 3 && playerCount >= 12) {
    const advancedWolfRoles = [RoleType.WOLF_KING, RoleType.WOLF_BEAUTY]
    const randomWolfRole = advancedWolfRoles[Math.floor(Math.random() * advancedWolfRoles.length)]
    roles.push(randomWolfRole)
  }
  
  // 用村民填充剩余位置
  const remainingCount = playerCount - roles.length
  for (let i = 0; i < remainingCount; i++) {
    roles.push(RoleType.VILLAGER)
  }
  
  return roles
}

// 验证游戏配置是否有效
export const validatePreset = (preset: GamePreset): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []
  
  if (preset.roles.length < preset.minPlayers || preset.roles.length > preset.maxPlayers) {
    errors.push('角色数量与玩家数量范围不匹配')
  }
  
  const wolfCount = preset.roles.filter(role => 
    [RoleType.WOLF, RoleType.WOLF_KING, RoleType.WOLF_BEAUTY, RoleType.MECHANICAL_WOLF].includes(role)
  ).length
  
  const goodCount = preset.roles.filter(role => 
    [RoleType.VILLAGER, RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD, 
     RoleType.IDIOT, RoleType.PSYCHIC, RoleType.KNIGHT, RoleType.DREAMWEAVER, 
     RoleType.DEMON_HUNTER, RoleType.SHAMAN].includes(role)
  ).length
  
  if (wolfCount >= goodCount) {
    errors.push('狼人数量过多，游戏可能不平衡')
  }
  
  if (wolfCount < 1) {
    errors.push('至少需要1名狼人')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}