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

// 板子配置
export interface BoardSetup {
  name: string;           // 板子名称
  roles: RoleType[];      // 角色配置
  wolfCount: number;      // 狼人数量
  godCount: number;       // 神职数量
  villagerCount: number;  // 平民数量
}

// 游戏设置
export interface GameSettings {
  enableAutoStart: boolean;     // 自动开始
  enableSpeechTimer: boolean;   // 发言计时
  speechTimeLimit: number;      // 发言时长
}

// 游戏行动记录
export interface GameAction {
  type: string;
  player: number;
  target?: number;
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

// 预设板子配置
export const BOARD_SETUPS: Record<string, BoardSetup> = {
  'pre_nu_lie_bai_hun': {
    name: '预女猎白混',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.IDIOT, RoleType.MIXED_BLOOD],
    wolfCount: 4,
    godCount: 5,
    villagerCount: 4
  },
  'pre_nu_lie_lie_she': {
    name: '预女猎猎摄',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.DEMON_HUNTER, RoleType.DREAMWEAVER],
    wolfCount: 4,
    godCount: 5,
    villagerCount: 4
  },
  'tong_nu_lie_shou': {
    name: '通女猎守',
    roles: [RoleType.PSYCHIC, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD],
    wolfCount: 4,
    godCount: 4,
    villagerCount: 5
  },
  'pre_nu_lie_shou': {
    name: '预女猎守',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD],
    wolfCount: 4,
    godCount: 4,
    villagerCount: 5
  },
  'nine_player_random': {
    name: '9人随机',
    roles: [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD, RoleType.IDIOT],
    wolfCount: 3,
    godCount: 3,
    villagerCount: 3
  }
};