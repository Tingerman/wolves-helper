# 音频录制上传实施方案（极致精简版）

## 需求概述
为狼人杀自动上帝应用实现极简语音提示系统，仅保留各游戏阶段的核心提示语音，移除所有音效文件和背景音乐。

## 系统架构（极致精简）

### 音频资源配置（最终极简版）
- **移除全部**: 所有音效文件、背景音乐文件
- **保留核心**: 仅保留游戏阶段的提示语音
- **音频总数**: 从35个减少到仅5个核心语音

### 文件组织结构（极致精简）
```
public/audio/
└── role/voice/
    ├── voice_day_start.mp3   # "天亮了，请睁眼"
    ├── voice_night_start.mp3 # "天黑请闭眼"
    ├── voice_wolf_action.mp3 # "狼人请睁眼"
    ├── voice_seer_action.mp3 # "预言家请睁眼"
    └── voice_witch_action.mp3# "女巫请睁眼"
```

## 音频用途分类

### 保留的极致核心音频（仅5个）
**游戏阶段核心提示语音**:
1. `voice_day_start.mp3` - "天亮了，请睁眼" (白天阶段开始)
2. `voice_night_start.mp3` - "天黑请闭眼" (夜晚阶段开始)  
3. `voice_wolf_action.mp3` - "狼人请睁眼" (狼人行动提示)
4. `voice_seer_action.mp3` - "预言家请睁眼" (预言家行动提示)
5. `voice_witch_action.mp3` - "女巫请睁眼" (女巫行动提示)

### 移除的全部非核心音频
.Security ❌ **全部音效文件**:
- 游戏阶段音效: phase_day, phase_night, vote_start, vote_end, game_start, game_end
- 角色行动音效: wolf_kill, seer_check, witch_antidote, witch_poison, guard_protect, hunter_shoot

.Security ❌ **全部背景音乐**:
- bgm_lobby, bgm_day, bgm_night, bgm_vote

.Security ❌ **全部非核心语音**:
- voice_welcome, voice_vote_start, voice_game_end

## 语音录制规范

### 语音内容标准
- **语速**: 适中，清晰易懂
- **语调**: 平稳，略带引导性
- **音量**: 统一标准化
- **录制环境**: 安静，无回声干扰

### 具体语音文本
1. **白天开始**: "天亮了，请睁眼"
2. **夜晚开始**: "天黑请闭眼"  
3. **狼人行动**: "狼人请睁眼"
4. **预言家行动**: "预言家请睁眼"
5. **女巫行动**: "女巫请睁眼"

## 技术实现路径

### 阶段1: 音频数据清理重构
完全重构 `audioData.ts`，只保留核心语音配置：
```typescript
export const audioAssets: AudioAsset[] = [
  // 仅保留5个核心语音提示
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
```

### 阶段2: 更新音频映射关系
```typescript
// 极致简化后的映射关系
export const phaseAudioMapping: Record<string, string[]> = {
  'day': ['voice_day_start'],    // 白天开始: "天亮了，请睁眼"
  'night': ['voice_night_start'] // 夜晚开始: "天黑请闭眼"
}

export const roleActionAudioMapping: Record<string, string[]> = {
  'wolf': ['voice_wolf_action'],  // 狼人行动: "狼人请睁眼"
  'seer': ['voice_seer_action'],  // 预言家行动: "预言家请睁眼" 
  'witch': ['voice_witch_action'] // 女巫行动: "女巫请睁眼"
}

// 移除背景音乐配置
export const backgroundMusic: Record<string, string> = {}
```

### 阶段3: 音频服务简化
```typescript
async initialize(): Promise<void> {
  try {
    // 仅预加载5个核心语音
    await this.preloadAudios([
      'voice_day_start', 
      'voice_night_start',
      'voice_wolf_action',
      'voice_seer_action',
      'voice_witch_action'
    ])
  } catch (error) {
    console.error('核心语音初始化失败:', error)
  }
}
```

## 语音触发机制

### 游戏阶段语音
- **天亮阶段**: 播放 `voice_day_start` → "天亮了，请睁眼"
- **天黑阶段**: 播放 `voice_night_start` → "天黑请闭眼"

### 角色行动语音
- **狼人行动**: 播放 `voice_wolf_action` → "狼人请睁眼"
- **预言家行动**: 播放 `voice_seer_action` → "预言家请睁眼"  
- **女巫行动**: 播放 `voice_witch_action` → "女巫请睁眼"

## 预期效果

### 极致简洁体验
- **零干扰**: 无任何音效和背景音乐干扰
- **专注引导**: 仅通过语音清晰引导游戏流程
- **极简配置**: 最小化的音频系统维护成本

### 技术优势
- **文件体积**: 最小化，仅5个语音文件
- **加载速度**: 极速预加载
- **内存占用**: 降至最低
- **维护性**: 极大简化

这套方案实现了音频系统的极致简约，专注于通过清晰的语音提示来引导游戏流程，为玩家提供最纯粹的游戏体验。