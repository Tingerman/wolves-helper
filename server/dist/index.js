import { io } from './server.js';
import { SocketHandlers } from './socket/handlers.js';
const socketHandlers = new SocketHandlers();
// Socket连接处理
io.on('connection', (socket) => {
    console.log(`客户端连接: ${socket.id}`);
    // 处理加入房间
    socket.on('join_room', (data) => {
        socketHandlers.handleJoinRoom(socket, data);
    });
    // 处理准备状态
    socket.on('player_ready', (data) => {
        socketHandlers.handlePlayerReady(socket, data);
    });
    // 处理开始游戏
    socket.on('start_game', (data) => {
        socketHandlers.handleStartGame(socket, data);
    });
    // 处理重连
    socket.on('reconnect', (data) => {
        socketHandlers.handleReconnect(socket, data);
    });
    // 处理断开连接
    socket.on('disconnect', () => {
        socketHandlers.handlePlayerLeave(socket);
        console.log(`客户端断开: ${socket.id}`);
    });
    // 错误处理
    socket.on('error', (error) => {
        console.error('Socket错误:', error);
    });
});
console.log('✅ Socket事件处理器已加载');
export { io } from './server.js';
