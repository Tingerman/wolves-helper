import { RoomManager } from './RoomManager.js';
import { Player } from '../models/Player.js';
import { BOARD_SETUPS } from '../types/index.js';
export class SocketHandlers {
    roomManager;
    constructor() {
        this.roomManager = new RoomManager();
    }
    // 处理玩家加入房间
    handleJoinRoom(socket, data) {
        const { roomId, nickname, seat } = data;
        try {
            // 获取或创建房间
            const game = this.roomManager.getOrCreateRoom(roomId);
            // 验证座位号
            const availableSeats = this.getAvailableSeats(game);
            const targetSeat = seat && availableSeats.includes(seat) ? seat : availableSeats[0];
            if (!targetSeat) {
                socket.emit('error', { code: 'ROOM_FULL', message: '房间已满' });
                return;
            }
            // 创建玩家
            const playerId = this.generatePlayerId();
            const player = new Player(playerId, socket.id, nickname, targetSeat);
            // 添加玩家到游戏
            if (!game.addPlayer(player)) {
                socket.emit('error', { code: 'JOIN_FAILED', message: '加入房间失败' });
                return;
            }
            // 存储socket数据
            socket.data = {
                playerId,
                roomId,
                seat: targetSeat
            };
            // 加入socket房间
            socket.join(roomId);
            // 发送成功响应
            socket.emit('connected', { success: true, message: '加入房间成功' });
            // 广播给房间内其他玩家
            socket.to(roomId).emit('player_joined', { player: player.getState() });
            // 发送完整的游戏状态给新玩家
            const gameState = game.getState();
            socket.emit('game_state_update', { gameState });
        }
        catch (error) {
            console.error('加入房间错误:', error);
            socket.emit('error', { code: 'SERVER_ERROR', message: '服务器错误' });
        }
    }
    // 处理玩家准备状态变化
    handlePlayerReady(socket, data) {
        const { roomId, seat } = socket.data;
        if (!roomId || !seat) {
            socket.emit('error', { code: 'NOT_IN_ROOM', message: '未加入房间' });
            return;
        }
        const game = this.roomManager.getRoom(roomId);
        if (!game) {
            socket.emit('error', { code: 'ROOM_NOT_FOUND', message: '房间不存在' });
            return;
        }
        const playerState = game.getPlayer(seat);
        if (!playerState) {
            socket.emit('error', { code: 'PLAYER_NOT_FOUND', message: '玩家不存在' });
            return;
        }
        // 更新准备状态
        const player = new Player(playerState.id, socket.id, playerState.nickname, playerState.seat, playerState.isHost);
        player.setRole(playerState.role);
        player.setReady(data.ready);
        game.getState().players.set(seat, player.getState());
        // 广播准备状态变化
        socket.to(roomId).emit('player_ready_changed', {
            seat,
            ready: data.ready
        });
    }
    // 处理游戏开始
    handleStartGame(socket, data) {
        const { roomId, seat } = socket.data;
        if (!roomId || !seat) {
            socket.emit('error', { code: 'NOT_IN_ROOM', message: '未加入房间' });
            return;
        }
        const game = this.roomManager.getRoom(roomId);
        if (!game) {
            socket.emit('error', { code: 'ROOM_NOT_FOUND', message: '房间不存在' });
            return;
        }
        const playerState = game.getPlayer(seat);
        if (!playerState?.isHost) {
            socket.emit('error', { code: 'NOT_HOST', message: '只有房主可以开始游戏' });
            return;
        }
        // 获取板子配置
        const boardSetup = BOARD_SETUPS[data.boardSetup];
        if (!boardSetup) {
            socket.emit('error', { code: 'INVALID_BOARD', message: '无效的板子配置' });
            return;
        }
        // 开始游戏
        if (game.startGame(boardSetup)) {
            // 广播游戏开始
            const gameState = game.getState();
            socket.to(roomId).emit('game_state_update', { gameState });
            // 广播角色分配
            game.getAllPlayers().forEach(player => {
                if (player.role) {
                    socket.to(player.socketId).emit('role_assigned', {
                        seat: player.seat,
                        role: player.role
                    });
                }
            });
            // 开始夜晚阶段
            socket.to(roomId).emit('phase_change', {
                phase: gameState.phase,
                dayCount: gameState.dayCount
            });
        }
        else {
            socket.emit('error', { code: 'START_FAILED', message: '游戏开始失败' });
        }
    }
    // 处理玩家离开
    handlePlayerLeave(socket) {
        const { roomId, seat } = socket.data;
        if (roomId && seat) {
            const game = this.roomManager.getRoom(roomId);
            if (game) {
                game.removePlayer(seat);
                socket.to(roomId).emit('player_left', { seat });
            }
        }
        // 离开socket房间
        if (roomId) {
            socket.leave(roomId);
        }
    }
    // 处理重连
    handleReconnect(socket, data) {
        const { roomId, playerId } = data;
        const game = this.roomManager.getRoom(roomId);
        if (!game) {
            socket.emit('error', { code: 'ROOM_NOT_FOUND', message: '房间不存在' });
            return;
        }
        // 查找玩家
        const players = game.getAllPlayers();
        const player = players.find(p => p.id === playerId);
        if (!player) {
            socket.emit('error', { code: 'PLAYER_NOT_FOUND', message: '玩家不存在' });
            return;
        }
        // 更新socket数据
        socket.data = {
            playerId,
            roomId,
            seat: player.seat
        };
        // 加入房间
        socket.join(roomId);
        // 更新玩家连接状态
        const playerObj = new Player(player.id, socket.id, player.nickname, player.seat, player.isHost);
        playerObj.setRole(player.role);
        playerObj.setConnected(true);
        game.getState().players.set(player.seat, playerObj.getState());
        // 发送游戏状态
        const gameState = game.getState();
        socket.emit('game_state_update', { gameState });
        socket.emit('connected', { success: true, message: '重连成功' });
    }
    // 获取可用座位
    getAvailableSeats(game) {
        const maxPlayers = game.getState().maxPlayers;
        const occupiedSeats = Array.from(game.getState().players.keys());
        const allSeats = Array.from({ length: maxPlayers }, (_, i) => i + 1);
        return allSeats.filter(seat => !occupiedSeats.includes(seat));
    }
    // 生成玩家ID
    generatePlayerId() {
        return `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
