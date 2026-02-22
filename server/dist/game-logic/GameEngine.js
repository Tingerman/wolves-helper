import { NightPhase } from './NightPhase.js';
import { SettlementEngine } from './Settlement.js';
import { GamePhase, RoleType } from '../types/index.js';
export class GameEngine {
    game;
    nightPhase;
    settlementEngine;
    constructor(game) {
        this.game = game;
        this.nightPhase = new NightPhase(game);
        this.settlementEngine = new SettlementEngine(game);
    }
    // 开始游戏主循环
    async startGameLoop() {
        const state = this.game.getState();
        if (state.phase === GamePhase.LOBBY) {
            // 游戏已经开始，不需要再次启动
            return;
        }
        // 开始夜晚阶段
        await this.executeNightPhase();
    }
    // 执行夜晚阶段
    async executeNightPhase() {
        const state = this.game.getState();
        if (state.phase !== GamePhase.NIGHT) {
            return;
        }
        // 重置玩家夜晚行动
        this.resetNightActions();
        // 按照优先级顺序唤醒角色
        await this.nightPhase.execute();
        // 结算夜晚行动
        const settlementResult = this.settlementEngine.calculateNightSettlement();
        // 切换到白天阶段
        this.game.setPhase(GamePhase.DAYSTART);
        // 记录死亡结果
        this.logNightResult(settlementResult);
        // 广播夜晚结果
        this.broadcastNightSettlement(settlementResult);
    }
    // 重置玩家夜晚行动状态
    resetNightActions() {
        const players = this.game.getAllPlayers();
        players.forEach(playerState => {
            const state = this.game.getState();
            const player = state.players.get(playerState.seat);
            if (player) {
                player.nightActions = [];
                // 重置部分buff
                if (player.role !== RoleType.GUARD) {
                    player.buffs.guarded = false;
                }
                player.buffs.immuned = false;
            }
        });
    }
    // 记录夜晚结果
    logNightResult(settlementResult) {
        const { deaths, actions } = settlementResult;
        // 记录死亡信息
        deaths.forEach((seat) => {
            this.game.getState().actionLog.push({
                type: 'PLAYER_DIED',
                player: seat,
                timestamp: Date.now(),
                description: `玩家 ${seat} 号在夜晚死亡`
            });
        });
        // 记录行动信息
        actions.forEach((action) => {
            let description = '';
            switch (action.action) {
                case 'kill':
                    description = `${action.role} 击杀了玩家 ${action.target}`;
                    break;
                case 'poison':
                    description = `${action.role} 毒杀了玩家 ${action.target}`;
                    break;
                case 'save':
                    description = `${action.role} 拯救了玩家 ${action.target}`;
                    break;
                case 'check':
                    description = `${action.role} 查验了玩家 ${action.target}`;
                    break;
                case 'protect':
                    description = `${action.role} 守护了玩家 ${action.target}`;
                    break;
                case 'charm':
                    description = `${action.role} 魅惑了玩家 ${action.target}`;
                    break;
            }
            if (description) {
                this.game.getState().actionLog.push({
                    type: 'NIGHT_ACTION',
                    player: -1,
                    timestamp: Date.now(),
                    description
                });
            }
        });
    }
    // 广播夜晚结算结果
    broadcastNightSettlement(settlementResult) {
        // 这里需要Socket.io的实例来广播消息
        // 在实际实现中，这里会调用Socket.io的广播方法
        console.log('夜晚结算结果:', settlementResult);
    }
    // 处理白天投票
    async executeVotingPhase(votes) {
        return this.settlementEngine.calculateVoteResult(votes);
    }
    // 检查游戏是否结束
    checkGameEnd() {
        const stats = this.game.getGameStats();
        // 狼人胜利条件
        if (stats.godsAlive === 0) {
            return { ended: true, winner: '狼人', reason: '所有神职死亡' };
        }
        if (stats.villagersAlive === 0) {
            return { ended: true, winner: '狼人', reason: '所有平民死亡' };
        }
        // 好人胜利条件
        if (stats.wolvesAlive === 0) {
            return { ended: true, winner: '好人', reason: '所有狼人死亡' };
        }
        return { ended: false };
    }
    // 获取当前可执行的角色行动
    getCurrentActions() {
        const state = this.game.getState();
        if (state.phase === GamePhase.NIGHT) {
            return this.nightPhase.getCurrentActions();
        }
        return [];
    }
    // 处理玩家行动
    async handlePlayerAction(seat, actionType, target) {
        const state = this.game.getState();
        if (state.phase === GamePhase.NIGHT) {
            return this.nightPhase.handleAction(seat, actionType, target);
        }
        return false;
    }
}
