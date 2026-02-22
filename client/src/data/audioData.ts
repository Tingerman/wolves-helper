export interface AudioAsset {
  id: string
  name: string
  description: string
  type: 'sound' | 'music' | 'voice'
  category: 'ui' | 'gameplay' | 'role' | 'notification'
  url?: string // 实际URL路径
  duration?: number // 音频时长（秒）
  volume: number // 默认音量 (0-1)
  loop: boolean // 是否循环播放
  tags: string[]
}

// 极致精简音频配置 - 仅保留5个核心语音
export const audioAssets: AudioAsset[] = [
  // 核心语音提示
  {
    id: 'voice_day_start',
    name: '白天开始语音',
    description: '"天亮了，请睁眼"语音提示',
    type: 'voice',
    category: 'role',
    volume: 0.8,
    loop: false,
    tags: ['voice', 'day', 'start']
  },
  {
    id: 'voice_night_start',
    name: '夜晚开始语音',
    description: '"天黑请闭眼"语音提示',
    type: 'voice',
    category: 'role',
    volume: 0.8,
    loop: false,
    tags: ['voice', 'night', 'start']
  },
  {
    id: 'voice_wolf_action',
    name: '狼人行动提示',
    description: '"狼人请睁眼"语音提示',
    type: 'voice',
    category: 'role',
    volume: 0.8,
    loop: false,
    tags: ['voice', 'wolf', 'action']
  },
  {
    id: 'voice_seer_action',
    name: '预言家行动提示',
    description: '"预言家请睁眼"语音提示',
    type: 'voice',
    category: 'role',
    volume: 0.8,
    loop: false,
    tags: ['voice', 'seer', 'action']
  },
  {
    id: 'voice_witch_action',
    name: '女巫行动提示',
    description: '"女巫请睁眼"语音提示',
    type: 'voice',
    category: 'role',
    volume: 0.8,
    loop: false,
    tags: ['voice', 'witch', 'action']
  }
]

// 游戏阶段语音映射
export const phaseAudioMapping: Record<string, string[]> = {
  'day': ['voice_day_start'],
  'night': ['voice_night_start']
}

// 角色行动语音映射
export const roleActionAudioMapping: Record<string, string[]> = {
  'wolf': ['voice_wolf_action'],
  'seer': ['voice_seer_action'],
  'witch': ['voice_witch_action']
}

// 背景音乐配置（已精简为空）
export const backgroundMusic: Record<string, string> = {}

// 工具函数
export const getAudioById = (id: string): AudioAsset | undefined => {
  return audioAssets.find(asset => asset.id === id)
}

export const getAudiosByCategory = (category: string): AudioAsset[] => {
  return audioAssets.filter(asset => asset.category === category)
}

export const getAudiosByType = (type: string): AudioAsset[] => {
  return audioAssets.filter(asset => asset.type === type)
}

// 获取指定阶段的所有音效
export const getPhaseAudios = (phase: string): AudioAsset[] => {
  const audioIds = phaseAudioMapping[phase] || []
  return audioIds.map(id => getAudioById(id)).filter(Boolean) as AudioAsset[]
}

// 获取角色行动音效
export const getRoleActionAudios = (role: string): AudioAsset[] => {
  const audioIds = roleActionAudioMapping[role] || []
  return audioIds.map(id => getAudioById(id)).filter(Boolean) as AudioAsset[]
}

// 获取背景音乐配置
export const getBackgroundMusic = (context: string): AudioAsset | undefined => {
  const audioId = backgroundMusic[context]
  return audioId ? getAudioById(audioId) : undefined
}