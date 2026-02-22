import { Game } from '../models/Game.js'
import { RoleType, GamePhase } from '../types/index.js'

interface PhaseAction {
  role: RoleType;
  phase: string;
  handler: (game: Game) => Promise<void>;
  condition?: (game: Game) => boolean;
}

export class NightPhase {
  private game: Game
  private currentPhaseIndex: number = 0
  private phases: PhaseAction[] = []

  constructor(game: Game) {
    this.game = game
    this.initializePhases()
  }

  // 初始化夜晚行动优先级顺序
  private initializePhases(): void {
    this.phases = [
      // 第一优先级: 身份确定
      {
        role: RoleType.MIXED_BLOOD,
        phase: 'choose_master',
        handler: this.handleMixedBlood.bind(this),
        condition: (game) => this.isFirstNight(game) && this.hasRoleAlive(game, RoleType.MIXED_BLOOD)
      },
      {
        role: RoleType.MECHANICAL_WOLF,
        phase: 'learn_player',
        handler: this.handleMechanicalWolf.bind(this),
        condition: (game) => this.isFirstNight(game) && this.hasRoleAlive(game, RoleType.MECHANICAL_WOLF)
      },

      // 第二优先级: 保护
      {
        role: RoleType.GUARD,
        phase: 'protect',
        handler: this.handleGuard.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.GUARD)
      },
      {
        role: RoleType.DREAMWEAVER,
        phase: 'dream',
        handler: this.handleDreamweaver.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.DREAMWEAVER)
      },

      // 第三优先级: 攻击
      {
        role: RoleType.WOLF,
        phase: 'kill',
        handler: this.handleWolfKill.bind(this),
        condition: (game) => this.hasWerewolfAlive(game)
      },
      {
        role: RoleType.DEMON_HUNTER,
        phase: 'hunt',
        handler: this.handleDemonHunter.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.DEMON_HUNTER)
      },

      // 第四优先级: 链接
      {
        role: RoleType.WOLF_BEAUTY,
        phase: 'charm',
        handler: this.handleWolfBeauty.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.WOLF_BEAUTY)
      },

      // 第五优先级: 解救/毒杀
      {
        role: RoleType.WITCH,
        phase: 'rescue',
        handler: this.handleWitchRescue.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.WITCH)
      },
      {
        role: RoleType.WITCH,
        phase: 'poison',
        handler: this.handleWitchPoison.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.WITCH)
      },

      // 第六优先级：领取开枪状态
      {
        role: RoleType.DEMON_HUNTER,
        phase: 'check',
        handler: this.handleDemonHunterCheck.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.DEMON_HUNTER)
      },
      {
        role: RoleType.WOLF_KING,
        phase: 'check',
        handler: this.handleWolfKingCheck.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.WOLF_KING)
      },

      // 第七优先级: 信息收集
      {
        role: RoleType.SEER,
        phase: 'check',
        handler: this.handleSeer.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.SEER)
      },
      {
        role: RoleType.PSYCHIC,
        phase: 'identify',
        handler: this.handlePsychic.bind(this),
        condition: (game) => this.hasRoleAlive(game, RoleType.PSYCHIC)
      }
    ]
  }

  // 执行整个夜晚阶段
  async execute(): Promise<void> {
    this.currentPhaseIndex = 0
    
    for (const phase of this.phases) {
      if (phase.condition && !phase.condition(this.game)) {
        continue
      }

      // 唤醒对应角色
      await this.wakeRole(phase.role, phase.phase)
      
      // 执行行动处理
      await phase.handler(this.game)
      
      this.currentPhaseIndex++
    }

    // 夜晚阶段结束
    console.log('夜晚阶段执行完成')
  }

  // 唤醒角色
  private async wakeRole(role: RoleType, phase: string): Promise<void> {
    const players = this.game.getAllPlayers()
    const rolePlayer = players.find(p => p.role === role && p.isAlive)
    
    if (!rolePlayer) {
      return
    }

    // 获取可用目标
    const availableTargets = this.getAvailableTargets(role, phase)
    
    // 这里应该通过Socket.io通知客户端唤醒对应角色
    console.log(`唤醒 ${role} 执行 ${phase} 行动，可用目标:`, availableTargets)
    
    // 在实际实现中，这里会发送Socket事件给对应玩家
    // socket.to(rolePlayer.socketId).emit('wake_role', {
    //   role,
    //   phase,
    //   availableTargets,
    //   timeLimit: 30
    // })
  }

  // 获取可用目标
  private getAvailableTargets(role: RoleType, phase: string): number[] {
    const players = this.game.getAlivePlayers()
    
    switch (phase) {
      case 'kill':
        // 狼人只能选择其他玩家作为目标
        return players.filter(p => !p.isWerewolf()).map(p => p.seat)
      
      case 'protect':
        // 守卫不能连续保护同一玩家
        const state = this.game.getState()
        const lastProtected = state.actionLog
          .reverse()
          .find(action => action.type === 'GUARD_PROTECT')
        const lastTarget = lastProtected?.player
        
        return players
          .filter(p => p.seat !== lastTarget)
          .map(p => p.seat)
      
      case 'check':
        // 预言家可以查验任意存活玩家
        return players.map(p => p.seat)
      
      default:
        return players.map(p => p.seat)
    }
  }

  // 检查是否是首夜
  private isFirstNight(game: Game): boolean {
    return game.getState().dayCount === 1
  }

  // 检查是否有特定角色存活
  private hasRoleAlive(game: Game, role: RoleType): boolean {
    return game.getAlivePlayers().some(p => p.role === role)
  }

  // 检查是否有狼人存活
  private hasWerewolfAlive(game: Game): boolean {
    return game.getAlivePlayers().some(p => p.isWerewolf)
  }

  // 各角色行动处理器
  private async handleMixedBlood(): Promise<void> {
    // 混血儿选择主人
    console.log('混血儿选择主人阶段')
  }

  private async handleMechanicalWolf(): Promise<void> {
    // 机械狼学习玩家
    console.log('机械狼学习玩家阶段')
  }

  private async handleGuard(): Promise<void> {
    // 守卫守护玩家
    console.log('守卫守护阶段')
  }

  private async handleDreamweaver(): Promise<void> {
    // 摄梦人梦境操作
    console.log('摄梦人梦境阶段')
  }

  private async handleWolfKill(): Promise<void> {
    // 狼人杀人
    console.log('狼人杀人阶段')
  }

  private async handleDemonHunter(): Promise<void> {
    // 猎魔人猎杀
    console.log('猎魔人猎杀阶段')
  }

  private async handleWolfBeauty(): Promise<void> {
    // 狼美人魅惑
    console.log('狼美人魅惑阶段')
  }

  private async handleWitchRescue(): Promise<void> {
    // 女巫解救
    console.log('女巫解救阶段')
  }

  private async handleWitchPoison(): Promise<void> {
    // 女巫毒杀
    console.log('女巫毒杀阶段')
  }

  private async handleDemonHunterCheck(): Promise<void> {
    // 猎魔人检查
    console.log('猎魔人检查阶段')
  }

  private async handleWolfKingCheck(): Promise<void> {
    // 狼王检查
    console.log('狼王检查阶段')
  }

  private async handleSeer(): Promise<void> {
    // 预言家查验
    console.log('预言家查验阶段')
  }

  private async handlePsychic(): Promise<void> {
    // 通灵师识别
    console.log('通灵师识别阶段')
  }

  // 获取当前可执行行动
  getCurrentActions(): string[] {
    if (this.currentPhaseIndex >= this.phases.length) {
      return []
    }
    
    const currentPhase = this.phases[this.currentPhaseIndex]
    return [currentPhase.phase]
  }

  // 处理玩家行动
  async handleAction(seat: number, actionType: string, target?: number): Promise<boolean> {
    // 验证行动是否合法
    const currentPhase = this.phases[this.currentPhaseIndex]
    if (!currentPhase || currentPhase.phase !== actionType) {
      return false
    }

    // 验证玩家是否有权限执行该行动
    const player = this.game.getPlayer(seat)
    if (!player || player.role !== currentPhase.role || !player.isAlive) {
      return false
    }

    // 记录行动
    this.recordAction(seat, actionType, target)
    
    return true
  }

  // 记录夜晚行动
  private recordAction(seat: number, actionType: string, target?: number): void {
    const state = this.game.getState()
    const player = state.players.get(seat)
    
    if (player) {
      player.nightActions.push({
        type: actionType,
        target: target || null,
        timestamp: Date.now()
      })
    }
  }
}