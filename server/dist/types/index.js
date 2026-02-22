// 游戏阶段枚举
export var GamePhase;
(function (GamePhase) {
    GamePhase["LOBBY"] = "lobby";
    GamePhase["NIGHT"] = "night";
    GamePhase["DAYSTART"] = "dayStart";
    GamePhase["DAYEND"] = "dayEnd";
    GamePhase["VOTING"] = "voting";
    GamePhase["GAME_END"] = "gameEnd";
})(GamePhase || (GamePhase = {}));
// 角色类型枚举
export var RoleType;
(function (RoleType) {
    // 神职
    RoleType["SEER"] = "seer";
    RoleType["WITCH"] = "witch";
    RoleType["HUNTER"] = "hunter";
    RoleType["GUARD"] = "guard";
    RoleType["IDIOT"] = "idiot";
    RoleType["PSYCHIC"] = "psychic";
    RoleType["KNIGHT"] = "knight";
    RoleType["DREAMWEAVER"] = "dreamweaver";
    RoleType["DEMON_HUNTER"] = "demon_hunter";
    // 狼人
    RoleType["WOLF"] = "wolf";
    RoleType["WOLF_KING"] = "wolf_king";
    RoleType["WOLF_BEAUTY"] = "wolf_beauty";
    RoleType["MECHANICAL_WOLF"] = "mechanical_wolf";
    // 特殊
    RoleType["MIXED_BLOOD"] = "mixed_blood";
    RoleType["VILLAGER"] = "villager"; // 平民
})(RoleType || (RoleType = {}));
// 阵营类型
export var CampType;
(function (CampType) {
    CampType["GOOD"] = "good";
    CampType["WOLF"] = "wolf";
    CampType["THIRD_PARTY"] = "third_party"; // 第三方阵营
})(CampType || (CampType = {}));
// 预设板子配置
export const BOARD_SETUPS = {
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
