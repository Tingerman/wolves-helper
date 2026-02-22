import { RoleType } from '../types/index.js';
export class SettlementEngine {
    game;
    constructor(game) {
        this.game = game;
    }
    // 计算夜晚结算
    calculateNightSettlement() {
        const state = this.game.getState();
        const deaths = [];
        const actions = [];
        // 收集所有夜晚行动
        const nightActions = this.collectNightActions();
        // 1. 处理保护类行动
        const protections = nightActions.filter(a => a.type === 'protect' || a.type === 'dream');
        // 2. 处理链接类行动
        const charms = nightActions.filter(a => a.type === 'charm');
        // 3. 处理攻击类行动
        const kills = nightActions.filter(a => a.type === 'kill' || a.type === 'poison' || a.type === 'hunt');
        // 4. 处理守卫和女巫的冲突（奶穿）
        this.handleGuardWitchConflict(protections, kills, deaths);
        // 5. 处理普通死亡
        kills.forEach(kill => {
            if (!this.isProtected(kill.target, protections) &&
                !this.isImmune(kill.target)) {
                deaths.push({
                    seat: kill.target,
                    cause: kill.type,
                    source: this.getPlayerRole(kill.player)
                });
            }
        });
        // 6. 处理狼美人链接死亡
        charms.forEach(charm => {
            const charmTarget = charm.target;
            const beautyPlayer = this.game.getPlayer(this.findPlayerByRole(RoleType.WOLF_BEAUTY));
            if (beautyPlayer && !beautyPlayer.isAlive) {
                // 狼美人死亡，链接目标也死亡
                deaths.push({
                    seat: charmTarget,
                    cause: 'charm',
                    source: RoleType.WOLF_BEAUTY
                });
            }
        });
        // 7. 处理摄梦人梦境死亡
        const dreamActions = nightActions.filter(a => a.type === 'dream');
        this.handleDreamweaverDeaths(dreamActions, deaths);
        // 记录所有行动
        nightActions.forEach(action => {
            if (action.target) {
                actions.push({
                    role: this.getPlayerRole(action.player),
                    action: action.type,
                    target: action.target
                });
            }
        });
        // 应用死亡结果
        deaths.forEach(death => {
            const player = state.players.get(death.seat);
            if (player) {
                player.isAlive = false;
            }
        });
        return {
            deaths: deaths.map(d => d.seat),
            actions
        };
    }
    // 收集所有夜晚行动
    collectNightActions() {
        const state = this.game.getState();
        const actions = [];
        state.players.forEach((player, seat) => {
            player.nightActions.forEach(action => {
                if (action.target !== null) {
                    actions.push({
                        player: seat,
                        type: action.type,
                        target: action.target
                    });
                }
            });
        });
        return actions;
    }
    // 处理守卫女巫冲突
    handleGuardWitchConflict(protections, kills, deaths) {
        const state = this.game.getState();
        // 寻找被守卫保护且被狼人击杀的目标
        kills.forEach(kill => {
            if (kill.type !== 'kill')
                return;
            const isProtected = protections.some(protect => protect.target === kill.target && protect.type === 'protect');
            const isSaved = protections.some(protect => protect.target === kill.target && protect.type === 'rescue');
            // 如果同时被守卫保护且被女巫解救，则玩家死亡（奶穿）
            if (isProtected && isSaved) {
                deaths.push({
                    seat: kill.target,
                    cause: 'kill',
                    source: RoleType.WOLF,
                    // 特殊标记奶穿
                });
                // 移除对应的保护和解救行动，避免重复计算
                const protectIndex = protections.findIndex(p => p.target === kill.target && p.type === 'protect');
                const saveIndex = protections.findIndex(p => p.target === kill.target && p.type === 'rescue');
                if (protectIndex > -1)
                    protections.splice(protectIndex, 1);
                if (saveIndex > -1)
                    protections.splice(saveIndex, 1);
            }
        });
    }
    // 处理摄梦人梦境死亡
    handleDreamweaverDeaths(dreamActions, deaths) {
        const state = this.game.getState();
        // 统计每个玩家被摄梦的次数
        const dreamCounts = new Map();
        dreamActions.forEach(action => {
            if (action.target) {
                dreamCounts.set(action.target, (dreamCounts.get(action.target) || 0) + 1);
            }
        });
        // 检查摄梦人死亡情况
        const dreamweaverSeat = this.findPlayerByRole(RoleType.DREAMWEAVER);
        if (dreamweaverSeat && !state.players.get(dreamweaverSeat)?.isAlive) {
            // 摄梦人死亡，所有被摄梦的玩家死亡
            dreamCounts.forEach((count, targetSeat) => {
                deaths.push({
                    seat: targetSeat,
                    cause: 'dream',
                    source: RoleType.DREAMWEAVER
                });
            });
        }
        // 检查连续两夜被摄梦的玩家
        dreamCounts.forEach((count, targetSeat) => {
            if (count >= 2) {
                deaths.push({
                    seat: targetSeat,
                    cause: 'dream',
                    source: RoleType.DREAMWEAVER
                });
            }
        });
    }
    // 检查玩家是否被保护
    isProtected(targetSeat, protections) {
        return protections.some(protect => protect.target === targetSeat);
    }
    // 检查玩家是否免疫
    isImmune(targetSeat) {
        const player = this.game.getPlayer(targetSeat);
        return player ? player.buffs.immuned : false;
    }
    // 获取玩家角色
    getPlayerRole(seat) {
        const player = this.game.getPlayer(seat);
        return player ? player.role : null;
    }
    // 查找特定角色的玩家座位
    findPlayerByRole(role) {
        const players = this.game.getAllPlayers();
        const player = players.find(p => p.role === role && p.isAlive);
        return player ? player.seat : null;
    }
    // 计算投票结果
    calculateVoteResult(votes) {
        const voteCounts = new Map();
        // 统计票数
        votes.forEach((target, voter) => {
            voteCounts.set(target, (voteCounts.get(target) || 0) + 1);
        });
        // 找出最高票数
        let maxVotes = 0;
        let exiledSeat = null;
        voteCounts.forEach((count, seat) => {
            if (count > maxVotes) {
                maxVotes = count;
                exiledSeat = seat;
            }
            else if (count === maxVotes) {
                // 平票情况，无人被放逐
                exiledSeat = null;
            }
        });
        // 检查白痴技能
        if (exiledSeat !== null) {
            const exiledPlayer = this.game.getPlayer(exiledSeat);
            if (exiledPlayer?.role === RoleType.IDIOT && exiledPlayer.isAlive) {
                // 白痴被放逐时不死，但失去投票权
                exiledPlayer.buffs.immuned = true; // 标记免疫死亡
                return null; // 无人被放逐
            }
        }
        return exiledSeat;
    }
}
