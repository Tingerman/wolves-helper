# 狼人杀自动上帝Web应用 - 需求规格文档

## 需求场景与处理逻辑

### 1. 核心游戏流程
- **大厅阶段**: 玩家通过二维码/房间号加入，选择座位，输入昵称，准备状态管理
- **角色分配**: 基于预设板子自动分配角色，支持9-16人游戏
- **游戏循环**: 昼夜交替，包含多种角色特殊能力触发
- **胜利判定**: 屠边规则（狼人杀光神职/平民，好人杀光狼人）

### 2. 技术架构方案
- **后端**: Node.js + Socket.io + TypeScript
- **前端**: Vue 3 + TypeScript + Vite + Pinia
- **UI框架**: 移动端优先，使用Tailwind CSS
- **实时通信**: WebSocket双向通信
- **音频系统**: Web Audio API + 预录制音频文件

### 3. 影响文件与模块

#### 后端核心文件 (`server/`)
- `src/models/Game.ts` - 游戏状态管理
- `src/models/Player.ts` - 玩家数据模型
- `src/game-logic/GameEngine.ts` - 游戏引擎主逻辑
- `src/game-logic/NightPhase.ts` - 夜晚阶段状态机
- `src/game-logic/Settlement.ts` - 结算算法
- `src/socket/handlers.ts` - Socket事件处理器

#### 前端核心文件 (`client/`)
- `src/stores/gameStore.ts` - Pinia游戏状态管理
- `src/views/Lobby.vue` - 游戏大厅界面
- `src/views/GameRoom.vue` - 游戏房间主界面
- `src/components/PlayerList.vue` - 玩家列表组件
- `src/components/ActionPanel.vue` - 行动面板组件
- `src/audio/AudioManager.ts` - 音频管理

### 4. 实现细节与代码片段

#### 数据模型设计
```typescript
// 玩家状态接口
interface PlayerState {
  seat: number;
  role: RoleType;
  isAlive: boolean;
  isHost: boolean;
  isReady: boolean;
  buffs: {
    poisoned: boolean;
    guarded: boolean;
    linked: boolean;
    immuned: boolean;
  };
}

// 游戏阶段枚举
enum GamePhase {
  LOBBY = 'lobby',
  NIGHT = 'night',
  DAYSTART = 'dayStart',
  DAYEND = 'dayEnd',
}

// 角色类型枚举
enum RoleType {
  SEER = 'seer',
  WITCH = 'witch',
  HUNTER = 'hunter',
  GUARD = 'guard',
  IDIOt = 'idiot',
  PSYCHIC = 'psychic',
  KNIGHT = 'knight',
  DREAMWEAVER = 'dreamweaver',
  DEMON_HUNTER = 'demon_hunter',
  WOLF = 'wolf',
  WOLF_KING = 'wolf_king',
  WOLF_BEAUTY = 'wolf_beauty',
  MECHANICAL_WOLF = 'mechanical_wolf',
  MIXED_BLOOD = 'mixed_blood',
  VILLAGER = 'villager'
}
```

#### 夜晚阶段状态机
```typescript
class NightPhase {
  private sequence: NightAction[] = [
    // 第一优先级: 身份确定
    { role: RoleType.MIXED_BLOOD, phase: 'choose_master' },
    { role: RoleType.MECHANICAL_WOLF, phase: 'learn_player' },
    // 第二优先级: 保护
    { role: RoleType.GUARD, phase: 'protect' },
    { role: RoleType.DREAMWEAVER, phase: 'dream' },
    { role: RoleType.WOLF_BEAUTY, phase: 'charm' },
    // 第三优先级: 攻击
    { role: RoleType.WOLF, phase: 'kill' },
    { role: RoleType.DEMON_HUNTER, phase: 'hunt' },
    // 第四优先级: 链接
    { role: RoleType.WOLF_BEAUTY, phase: 'charm' },
    // 第五优先级: 解救/毒杀
    { role: RoleType.WITCH, phase: 'rescue' },
    { role: RoleType.WITCH, phase: 'antidote_poison' },
    // 第六优先级： 领取开枪状态
    { role: RoleType.DEMON_HUNTER, phase: 'check' },
    { role: RoleType.WOLF_KING, phase: 'check' },
    // 第七优先级: 信息收集
    { role: RoleType.SEER, phase: 'check' },
    { role: RoleType.PSYCHIC, phase: 'identify' }
  ];
}
```

#### 结算算法核心逻辑
```typescript
class SettlementEngine {
  calculateNightDeaths(actions: NightAction[]): number[] {
    const deaths: number[] = [];
    const protections = actions.filter(a => a.type === 'protect');
    const kills = actions.filter(a => a.type === 'kill' || a.type === 'poison' || a.type === 'hunt');
    
    // 守卫和女巫解药冲突处理
    kills.forEach(kill => {
      const isProtected = protections.some(protect => 
        protect.target === kill.target && 
        !this.isGuardAntidoteConflict(protect, kill)
      );
      if (!isProtected) deaths.push(kill.target);
    });
    
    return deaths;
  }
}
```

### 5. 边界条件与异常处理
- **网络中断**: 玩家断线重连机制
- **非法操作**: 角色能力使用时机验证
- **数据一致性**: 分布式状态同步校验
- **音频播放**: 浏览器兼容性处理

### 6. 数据流动路径
1. 客户端连接 → Socket握手 → 加入房间
2. 玩家准备 → 状态同步 → 游戏开始
3. 夜晚阶段 → 角色依次行动 → 行动结果收集
4. 结算计算 → 死亡结果确认 → 白天阶段开始
5. 白天阶段结束 → 玩家点击获取首夜死亡结果

### 7. UI框架
1. 尽量使用tailwind
2. 淡紫色界面
3. 每个角色使用阿里图标库icon：https://www.iconfont.cn/，icon选取原则：简单、平面、线条化

### 8. 预期成果
- 线下狼人杀首夜上帝助手
- 支持多种预设板子和角色配置
- 流畅的实时游戏体验
- 清晰的语音提示和UI反馈