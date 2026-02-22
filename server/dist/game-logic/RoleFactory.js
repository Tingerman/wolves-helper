import { RoleType } from '../types/index.js';
export class RoleFactory {
    // 预设板子配置
    static PRESET_BOARDS = {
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
    };
    // 根据玩家人数生成角色分布
    static generateRoleDistribution(playerCount, boardSetup) {
        const roles = [];
        // 验证玩家人数
        if (playerCount < 9 || playerCount > 16) {
            throw new Error(`不支持的玩家人数: ${playerCount}`);
        }
        // 添加预设的神职
        roles.push(...boardSetup.roles);
        // 添加狼人
        const wolfCount = this.calculateWolfCount(playerCount, boardSetup.wolfCount);
        for (let i = 0; i < wolfCount; i++) {
            roles.push(RoleType.WOLF);
        }
        // 添加特殊狼人角色（如果配置中包含）
        if (boardSetup.specialWolfRoles) {
            roles.push(...boardSetup.specialWolfRoles);
        }
        // 计算平民数量
        const villagerCount = playerCount - roles.length;
        if (villagerCount < 0) {
            throw new Error(`角色配置过多，无法满足 ${playerCount} 名玩家`);
        }
        // 添加平民
        for (let i = 0; i < villagerCount; i++) {
            roles.push(RoleType.VILLAGER);
        }
        return roles;
    }
    // 计算狼人数量（根据玩家人数调整）
    static calculateWolfCount(playerCount, baseWolfCount) {
        if (playerCount <= 12) {
            return baseWolfCount;
        }
        // 超过12人时，每增加3名玩家增加1名狼人
        const extraPlayers = playerCount - 12;
        const extraWolves = Math.floor(extraPlayers / 3);
        return baseWolfCount + extraWolves;
    }
    // 随机分配角色
    static assignRoles(players, roles) {
        if (players.length !== roles.length) {
            throw new Error(`玩家数量(${players.length})与角色数量(${roles.length})不匹配`);
        }
        const assignment = new Map();
        const shuffledRoles = [...roles].sort(() => Math.random() - 0.5);
        players.forEach((player, index) => {
            assignment.set(player.seat, shuffledRoles[index]);
        });
        return assignment;
    }
    // 获取角色描述
    static getRoleDescription(role) {
        const descriptions = {
            [RoleType.SEER]: {
                name: '预言家',
                camp: '神职',
                ability: '每晚可以查验一名玩家的阵营'
            },
            [RoleType.WITCH]: {
                name: '女巫',
                camp: '神职',
                ability: '拥有一瓶解药和一瓶毒药，全程只能使用一次解药'
            },
            [RoleType.HUNTER]: {
                name: '猎人',
                camp: '神职',
                ability: '出局时可以开枪带走一名玩家'
            },
            [RoleType.GUARD]: {
                name: '守卫',
                camp: '神职',
                ability: '每晚可以守护一名玩家，但不能连续两晚守护同一人'
            },
            [RoleType.IDIOT]: {
                name: '白痴',
                camp: '神职',
                ability: '被投票出局时不会死亡，但失去投票权'
            },
            [RoleType.PSYCHIC]: {
                name: '通灵师',
                camp: '神职',
                ability: '每晚可以识别一名神职玩家'
            },
            [RoleType.KNIGHT]: {
                name: '骑士',
                camp: '神职',
                ability: '白天可以决斗一名玩家，如是狼人则该狼人死亡'
            },
            [RoleType.DREAMWEAVER]: {
                name: '摄梦人',
                camp: '神职',
                ability: '每晚选择一名玩家进入梦境，连续两夜进梦或摄梦人死亡时目标死亡'
            },
            [RoleType.DEMON_HUNTER]: {
                name: '猎魔人',
                camp: '神职',
                ability: '从第二晚开始，每晚可以选择猎杀或查验一名玩家'
            },
            [RoleType.WOLF]: {
                name: '狼人',
                camp: '狼人',
                ability: '每晚与其他狼人讨论并共同选择一名玩家击杀'
            },
            [RoleType.WOLF_KING]: {
                name: '狼王',
                camp: '狼人',
                ability: '拥有狼人能力，被放逐或毒杀时可以开枪带走一名玩家'
            },
            [RoleType.WOLF_BEAUTY]: {
                name: '狼美人',
                camp: '狼人',
                ability: '每晚可以魅惑一名玩家，狼美人出局时被魅惑玩家一同出局'
            },
            [RoleType.MECHANICAL_WOLF]: {
                name: '机械狼',
                camp: '狼人',
                ability: '首夜学习一名玩家身份，获得其技能但阵营不变'
            },
            [RoleType.MIXED_BLOOD]: {
                name: '混血儿',
                camp: '第三方',
                ability: '首夜选择一名玩家作为主人，主人阵营即为自己的阵营'
            },
            [RoleType.VILLAGER]: {
                name: '村民',
                camp: '村民',
                ability: '没有特殊能力，通过发言和投票找出狼人'
            }
        };
        return descriptions[role];
    }
    // 获取角色阵营
    static getRoleCamp(role) {
        if ([RoleType.WOLF, RoleType.WOLF_KING, RoleType.WOLF_BEAUTY, RoleType.MECHANICAL_WOLF].includes(role)) {
            return '狼人';
        }
        else if ([RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD,
            RoleType.IDIOT, RoleType.PSYCHIC, RoleType.KNIGHT,
            RoleType.DREAMWEAVER, RoleType.DEMON_HUNTER].includes(role)) {
            return '神职';
        }
        else if (role === RoleType.MIXED_BLOOD) {
            return '第三方';
        }
        else {
            return '村民';
        }
    }
    // 验证板子配置是否合法
    static validateBoardSetup(boardSetup, playerCount) {
        try {
            const roles = this.generateRoleDistribution(playerCount, boardSetup);
            // 检查角色数量是否匹配
            if (roles.length !== playerCount) {
                return false;
            }
            // 检查狼人数量是否合理
            const wolfCount = roles.filter(role => [RoleType.WOLF, RoleType.WOLF_KING, RoleType.WOLF_BEAUTY, RoleType.MECHANICAL_WOLF].includes(role)).length;
            const goodCount = roles.filter(role => role === RoleType.VILLAGER || this.getRoleCamp(role) === '神职').length;
            // 狼人数量应少于好人数量
            return wolfCount < goodCount && wolfCount >= 1;
        }
        catch (error) {
            return false;
        }
    }
    // 获取所有可用板子
    static getAvailableBoards(playerCount) {
        return Object.entries(this.PRESET_BOARDS).map(([key, board]) => ({
            key,
            name: board.name,
            description: board.description,
            valid: this.validateBoardSetup(board, playerCount)
        }));
    }
}
