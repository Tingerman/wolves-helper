// 游戏阶段枚举
export enum GamePhase {
  LOBBY = 'lobby',
  NIGHT = 'night',
  DAYSTART = 'dayStart',
  DAYEND = 'dayEnd',
  VOTING = 'voting',
  GAME_END = 'gameEnd'
}

// 角色类型枚举
export enum RoleType {
  // 神职
  SEER = 'seer',           // 预言家
  WITCH = 'witch',         // 女巫
  HUNTER = 'hunter',       // 猎人
  GUARD = 'guard',         // 守卫
  IDIOT = 'idiot',         // 白痴
  PSYCHIC = 'psychic',     // 通灵师
  KNIGHT = 'knight',       // 骑士
  DREAMWEAVER = 'dreamweaver', // 摄梦人
  DEMON_HUNTER = 'demon_hunter', // 猎魔人

  // 狼人
  WOLF = 'wolf',           // 普通狼
  WOLF_KING = 'wolf_king', // 狼王
  WOLF_BEAUTY = 'wolf_beauty', // 狼美人
  MECHANICAL_WOLF = 'mechanical_wolf', // 机械狼

  // 特殊
  MIXED_BLOOD = 'mixed_blood', // 混血儿
  VILLAGER = 'villager'    // 平民
}

// 阵营类型
export enum CampType {
  GOOD = 'good',           // 好人阵营
  WOLF = 'wolf',           // 狼人阵营
  THIRD_PARTY = 'third_party' // 第三方阵营
}

// 玩家状态接口
export interface PlayerState {
  id: string;              // 玩家唯一ID
  socketId: string;        // Socket连接ID
  nickname: string;        // 玩家昵称
  seat: number;           // 座位号 (1-16)
  role: RoleType | null;  // 角色
  camp: CampType | null;  // 阵营
  isAlive: boolean;       // 是否存活
  isHost: boolean;        // 是否是房主
  isReady: boolean;       // 是否准备
  isConnected: boolean;   // 是否连接

  // 角色特殊状态
  buffs: {
    poisoned: boolean;    // 中毒状态
    guarded: boolean;     // 被守卫保护
    linked: boolean;      // 被狼美人链接
    immuned: boolean;     // 免疫状态
  };

  // 角色能力状态
  abilities: {
    witch: {
      antidote: boolean;  // 解药可用
      poison: boolean;    // 毒药可用
    };
  };

  // 夜晚行动数据
  nightActions: {
    type: string;         // 行动类型
    target: number | null; // 目标座位
    timestamp: number;    // 行动时间戳
  }[];
}

// 游戏状态接口
export interface GameState {
  roomId: string;         // 房间ID
  phase: GamePhase;       // 当前阶段
  dayCount: number;       // 天数计数
  isStarted: boolean;     // 游戏是否开始

  // 玩家管理
  players: Map<number, PlayerState>; // 按座位号索引的玩家
  maxPlayers: number;     // 最大玩家数

  // 游戏配置
  boardSetup: BoardSetup; // 板子配置
  settings: GameSettings; // 游戏设置

  // 行动记录
  actionLog: GameAction[];
  nightActions: Map<RoleType, NightAction>;
}

// 板子配置接口
export interface BoardSetup {
  name: string;
  description: string;
  roles: RoleType[];
  wolfCount: number;
  villagerCount: number;
  specialWolfRoles?: RoleType[];
}

// 游戏设置接口
export interface GameSettings {
  enableAutoStart: boolean;
  enableSpeechTimer: boolean;
  speechTimeLimit: number;
}

// 游戏行动日志
export interface GameAction {
  type: string;
  player: number;
  timestamp: number;
  description: string;
}

// 夜晚行动
export interface NightAction {
  role: RoleType;
  phase: string;
  target?: number;
  data?: any;
}

// Socket.io 事件接口定义

// 客户端到服务器的事件
export interface ClientToServerEvents {
  // 连接管理
  'join_room': (data: { roomId: string; nickname: string; seat?: number }) => void
  'leave_room': () => void
  'reconnect': (data: { roomId: string; playerId: string }) => void
  
  // 游戏控制
  'player_ready': (data: { ready: boolean }) => void
  'start_game': (data: { boardSetup: string }) => void
  
  // 夜晚行动
  'night_action': (data: { 
    actionType: string; 
    target?: number; 
    data?: any 
  }) => void
  
  // 白天行动
  'vote': (data: { target: number }) => void
  
  // 系统操作
  'kick_player': (data: { seat: number }) => void
}

// 服务器到客户端的事件
export interface ServerToClientEvents {
  // 连接状态
  'connected': (data: { success: boolean; message: string }) => void
  'player_joined': (data: { player: PlayerState }) => void
  'player_left': (data: { seat: number }) => void
  'player_ready_changed': (data: { seat: number; ready: boolean }) => void
  
  // 游戏状态更新
  'game_state_update': (data: { gameState: GameState }) => void
  'phase_change': (data: { phase: GamePhase; dayCount: number }) => void
  'role_assigned': (data: { seat: number; role: RoleType }) => void
  
  // 夜晚阶段
  'wake_role': (data: { 
    role: RoleType; 
    phase: string; 
    availableTargets?: number[];
    timeLimit?: number 
  }) => void
  'action_result': (data: { 
    success: boolean; 
    message: string;
    nextAction?: string 
  }) => void
  'night_settlement': (data: { 
    deaths: number[];
    actions: { role: RoleType; action: string; target?: number }[]
  }) => void
  
  // 白天阶段
  'day_start': (data: { dayCount: number; deaths: number[] }) => void
  'speech_start': (data: { speaker: number; timeLimit: number }) => void
  'vote_result': (data: { exiled: number | null; votes: Record<number, number> }) => void
  
  // 游戏结束
  'game_end': (data: { 
    winner: string;
    reason: string;
    statistics: any 
  }) => void
  
  // 错误处理
  'error': (data: { code: string; message: string }) => void
}

// 预设板子配置
export const BOARD_SETUPS: Record<string, BoardSetup> = {
  // 预女猎白混
  'pre_nu_lie_bai_hun': {
    name: '预女猎白混',
    description: '预言家、女巫、猎人、白痴、混血儿',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.IDIOT, RoleType.MIXED_BLOOD],
    wolfCount: 4,
    villagerCount: 4
  },
  
  // 预女猎白守
  'pre_nu_lie_bai_shou': {
    name: '预女猎白守',
    description: '预言家、女巫、猎人、白痴、守卫',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.IDIOT, RoleType.GUARD],
    wolfCount: 4,
    villagerCount: 4
  },
  
  // 预女猎守梦
  'pre_nu_lie_shou_meng': {
    name: '预女猎守梦',
    description: '预言家、女巫、猎人、守卫、摄梦人',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD, RoleType.DREAMWEAVER],
    wolfCount: 4,
    villagerCount: 4
  },
  
  // 预女猎骑通
  'pre_nu_lie_qi_tong': {
    name: '预女猎骑通',
    description: '预言家、女巫、猎人、骑士、通灵师',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.KNIGHT, RoleType.PSYCHIC],
    wolfCount: 4,
    villagerCount: 4
  },
  
  // 预女猎魔混
  'pre_nu_lie_mo_hun': {
    name: '预女猎魔混',
    description: '预言家、女巫、猎人、猎魔人、混血儿',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.DEMON_HUNTER, RoleType.MIXED_BLOOD],
    wolfCount: 4,
    villagerCount: 4
  }
}