import { RoleType, CampType } from '../types/index.js';
export class Player {
    state;
    constructor(id, socketId, nickname, seat, isHost = false) {
        this.state = {
            id,
            socketId,
            nickname,
            seat,
            role: null,
            camp: null,
            isAlive: true,
            isHost,
            isReady: false,
            isConnected: true,
            buffs: {
                poisoned: false,
                guarded: false,
                linked: false,
                immuned: false
            },
            abilities: {
                witch: {
                    antidote: true,
                    poison: true
                }
            },
            nightActions: []
        };
    }
    // 获取玩家状态
    getState() {
        return { ...this.state };
    }
    // 设置角色
    setRole(role) {
        this.state.role = role;
        // 根据角色设置阵营
        if (this.state.role === RoleType.VILLAGER ||
            [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD,
                RoleType.IDIOT, RoleType.PSYCHIC, RoleType.KNIGHT,
                RoleType.DREAMWEAVER, RoleType.DEMON_HUNTER].includes(this.state.role)) {
            this.state.camp = CampType.GOOD;
        }
        else if ([RoleType.WOLF, RoleType.WOLF_KING, RoleType.WOLF_BEAUTY,
            RoleType.MECHANICAL_WOLF].includes(this.state.role)) {
            this.state.camp = CampType.WOLF;
        }
        else if (this.state.role === RoleType.MIXED_BLOOD) {
            this.state.camp = CampType.THIRD_PARTY;
        }
    }
    // 设置准备状态
    setReady(ready) {
        this.state.isReady = ready;
    }
    // 设置连接状态
    setConnected(connected) {
        this.state.isConnected = connected;
    }
    // 更新Socket ID（重连时）
    updateSocketId(socketId) {
        this.state.socketId = socketId;
        this.state.isConnected = true;
    }
    // 设置存活状态
    setAlive(alive) {
        this.state.isAlive = alive;
    }
    // 设置buff状态
    setBuff(buff, value) {
        this.state.buffs[buff] = value;
    }
    // 获取buff状态
    getBuff(buff) {
        return this.state.buffs[buff];
    }
    // 重置夜晚行动
    resetNightActions() {
        this.state.nightActions = [];
    }
    // 添加夜晚行动
    addNightAction(type, target) {
        this.state.nightActions.push({
            type,
            target,
            timestamp: Date.now()
        });
    }
    // 检查是否是狼人
    isWerewolf() {
        return [RoleType.WOLF, RoleType.WOLF_KING, RoleType.WOLF_BEAUTY,
            RoleType.MECHANICAL_WOLF].includes(this.state.role);
    }
    // 检查是否是神职
    isGod() {
        return [RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD,
            RoleType.IDIOT, RoleType.PSYCHIC, RoleType.KNIGHT,
            RoleType.DREAMWEAVER, RoleType.DEMON_HUNTER].includes(this.state.role);
    }
    // 检查是否是村民
    isVillager() {
        return this.state.role === RoleType.VILLAGER;
    }
    // 重置玩家状态（新游戏）
    resetForNewGame() {
        this.state.role = null;
        this.state.camp = null;
        this.state.isAlive = true;
        this.state.isReady = false;
        this.state.buffs = {
            poisoned: false,
            guarded: false,
            linked: false,
            immuned: false
        };
        this.state.abilities = {
            witch: {
                antidote: true,
                poison: true
            }
        };
        this.state.nightActions = [];
    }
}
