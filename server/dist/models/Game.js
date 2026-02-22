import { Player } from './Player.js';
import { GamePhase, RoleType, BOARD_SETUPS } from '../types/index.js';
import { GameEngine } from '../game-logic/GameEngine.js';
export class Game {
    state;
    gameEngine = null;
    constructor(roomId, maxPlayers = 12) {
        this.state = {
            roomId,
            phase: GamePhase.LOBBY,
            dayCount: 0,
            isStarted: false,
            players: new Map(),
            maxPlayers,
            boardSetup: BOARD_SETUPS.pre_nu_lie_bai_hun,
            settings: {
                enableAutoStart: false,
                enableSpeechTimer: true,
                speechTimeLimit: 120
            },
            actionLog: [],
            nightActions: new Map()
        };
    }
    // 获取游戏状态
    getState() {
        return { ...this.state, players: new Map(this.state.players) };
    }
    // 添加玩家
    addPlayer(player) {
        const playerState = player.getState();
        if (this.state.players.size >= this.state.maxPlayers) {
            return false;
        }
        if (this.state.players.has(playerState.seat)) {
            return false;
        }
        this.state.players.set(playerState.seat, playerState);
        // 第一个加入的玩家设为房主
        if (this.state.players.size === 1) {
            this.state.players.get(playerState.seat).isHost = true;
        }
        this.logAction({
            type: 'PLAYER_JOINED',
            player: playerState.seat,
            timestamp: Date.now(),
            description: `${playerState.nickname} 加入了房间`
        });
        return true;
    }
    // 移除玩家
    removePlayer(seat) {
        const player = this.state.players.get(seat);
        if (!player)
            return false;
        this.state.players.delete(seat);
        this.logAction({
            type: 'PLAYER_LEFT',
            player: seat,
            timestamp: Date.now(),
            description: `${player.nickname} 离开了房间`
        });
        return true;
    }
    // 获取玩家
    getPlayer(seat) {
        return this.state.players.get(seat);
    }
    // 获取所有玩家
    getAllPlayers() {
        return Array.from(this.state.players.values());
    }
    // 获取存活玩家
    getAlivePlayers() {
        return this.getAllPlayers().filter(p => p.isAlive);
    }
    // 检查是否所有玩家都准备
    allPlayersReady() {
        const players = this.getAllPlayers();
        return players.length >= 9 && players.every(p => p.isReady);
    }
    // 开始游戏
    startGame(boardSetup) {
        if (this.state.players.size < 9 || this.state.players.size > 16) {
            return false;
        }
        if (!this.allPlayersReady()) {
            return false;
        }
        this.state.isStarted = true;
        this.state.phase = GamePhase.NIGHT;
        this.state.dayCount = 1;
        if (boardSetup) {
            this.state.boardSetup = boardSetup;
        }
        this.assignRoles();
        // 初始化游戏引擎
        this.gameEngine = new GameEngine(this);
        // 启动游戏循环
        setTimeout(() => {
            this.gameEngine?.startGameLoop();
        }, 1000);
        this.logAction({
            type: 'GAME_STARTED',
            player: -1,
            timestamp: Date.now(),
            description: '游戏开始！角色分配完成'
        });
        return true;
    }
    // 分配角色
    assignRoles() {
        const players = this.getAllPlayers();
        const rolesToAssign = this.generateRoleDistribution();
        // 随机分配角色
        const shuffledPlayers = [...players].sort(() => Math.random() - 0.5);
        rolesToAssign.forEach((role, index) => {
            const player = shuffledPlayers[index];
            if (player) {
                const playerObj = new Player(player.id, player.socketId, player.nickname, player.seat);
                playerObj.setRole(role);
                this.state.players.set(player.seat, playerObj.getState());
            }
        });
    }
    // 生成角色分配方案
    generateRoleDistribution() {
        const playerCount = this.state.players.size;
        const setup = this.state.boardSetup;
        try {
            // 同步调用RoleFactory
            const { RoleFactory } = require('../game-logic/RoleFactory.js');
            return RoleFactory.generateRoleDistribution(playerCount, setup);
        }
        catch (error) {
            console.error('角色分配失败，使用备用方案:', error);
            return this.fallbackRoleDistribution(playerCount, setup);
        }
    }
    // 备用角色分配方案
    fallbackRoleDistribution(playerCount, setup) {
        const roles = [];
        // 添加预设的神职
        roles.push(...setup.roles);
        // 添加狼人
        for (let i = 0; i < setup.wolfCount; i++) {
            roles.push(RoleType.WOLF);
        }
        // 添加平民
        for (let i = 0; i < setup.villagerCount; i++) {
            roles.push(RoleType.VILLAGER);
        }
        // 如果角色数量不足，补充平民
        while (roles.length < playerCount) {
            roles.push(RoleType.VILLAGER);
        }
        return roles.slice(0, playerCount);
    }
    // 切换游戏阶段
    setPhase(phase) {
        this.state.phase = phase;
        if (phase === GamePhase.DAYSTART) {
            this.state.dayCount++;
        }
        this.logAction({
            type: 'PHASE_CHANGE',
            player: -1,
            timestamp: Date.now(),
            description: `进入 ${phase} 阶段`
        });
    }
    // 记录行动日志
    logAction(action) {
        this.state.actionLog.push(action);
        // 限制日志长度
        if (this.state.actionLog.length > 100) {
            this.state.actionLog.shift();
        }
    }
    // 获取最近行动日志
    getRecentActions(count = 10) {
        return this.state.actionLog.slice(-count);
    }
    // 设置板子配置
    setBoardSetup(setup) {
        this.state.boardSetup = setup;
    }
    // 获取游戏统计信息
    getGameStats() {
        const players = this.getAllPlayers();
        const alivePlayers = this.getAlivePlayers();
        return {
            totalPlayers: players.length,
            alivePlayers: alivePlayers.length,
            wolvesAlive: alivePlayers.filter(p => p.camp === 'wolf').length,
            godsAlive: alivePlayers.filter(p => p.role && this.isGodRole(p.role)).length,
            villagersAlive: alivePlayers.filter(p => p.role === RoleType.VILLAGER).length
        };
    }
    // 检查是否为神职角色
    isGodRole(role) {
        const godRoles = [
            RoleType.SEER, RoleType.WITCH, RoleType.HUNTER, RoleType.GUARD,
            RoleType.IDIOT, RoleType.PSYCHIC, RoleType.KNIGHT,
            RoleType.DREAMWEAVER, RoleType.DEMON_HUNTER
        ];
        return godRoles.includes(role);
    }
}
