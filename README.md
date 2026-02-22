# Werewolf Auto God Assistant 🐺

A modern web-based werewolf game assistant that automates game moderation for offline werewolf games. Built with modern JavaScript/TypeScript stack for seamless gameplay experience.

## 🌟 Features

### 🎮 Game Automation
- **Automatic Role Assignment**: Intelligent role distribution based on player count
- **Night Phase Management**: Automated night phase execution with proper priority order
- **Real-time Game State**: Live synchronization of game progress and player status

### 🎭 Role Variety
- **Standard Characters**: Seer, Witch, Hunter, Idiot, Guard
- **Extended Characters**: Dreamweaver, Demon Hunter, Psychic, Knight, etc.
- **Special Characters**: Mixed Bloods, Mechanical Wolves, Wolf Kings, etc.

### 🔊 Audio System
- **Role Voice Guidance**: Automatic voice prompts for each role's actions
- **Phase Transitions**: Clear audio cues for smooth game phase transitions
- **Sound Effects**: Immersive audio experience for better gaming atmosphere

## 🚀 Tech Stack

### Frontend
- **Vue 3** - Modern reactive framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Pinia** - Centralized state management
- **Vite** - Fast build tooling

### Backend
- **Node.js** - Runtime environment
- **Socket.io** - Real-time WebSocket communication
- **TypeScript** - Type safety for backend
- **Express** - RESTful API endpoints

### Real-time Communication
- **WebSocket Protocol**: Real-time game state synchronization
- **Socket.io**: Event-driven game mechanics
- **Room Management**: Multi-game room support

## 🎯 Game Mechanics

### Night Phase Automation
```
Priority Order:
1. Identity confirmation roles
2. Protective roles 
3. Attacking roles
4. Link roles
5. Rescue/Poison roles  
6. Shooting status roles
7. Information gathering roles
```

### Preset Game Boards
- `pre_nu_lie_bai_hun`: Seer-Witch-Hunter-Idiot-Mixed Blood
- `pre_nu_lie_bai_shou`: Seer-Witch-Hunter-Idiot-Guard
- `pre_nu_lie_shou_meng`: Seer-Witch-Hunter-Guard-Dreamweaver
- `pre_nu_lie_qi_tong`: Seer-Witch-Hunter-Knight-Psychic
- `pre_nu_lie_mo_hun`: Seer-Witch-Hunter-Demon Hunter-Mixed Blood

## 📋 Getting Started

### Prerequisites
- Node.js 18+ 
- npm / yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd werewolf-auto-god

# Install dependencies
npm run install:all

# Start development servers
npm run dev
```

### Development Scripts
```bash
# Start both client and server
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Run test coverage
npm run test:coverage
```

## 🛠️ Development

### Project Structure
```
werewolf-auto-god/
├── client/                 # Vue 3 frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── stores/         # Pinia state management
│   │   ├── services/       # API and Socket services
│   │   └── views/          # Page components
│   └── package.json
│
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── game-logic/     # Core game logic
│   │   ├── socket/          # Socket event handlers
│   │   └── models/          # Data models
│   └── package.json
│
└── package.json             # Root project configuration
```

## 🤝 Contributing

We welcome contributions! Feel free to:

1. **Report bugs** via Issues
2. **Suggest features** through feature requests
3. **Submit pull requests** for improvements

### 🤝 Contributors
- [Development Team] - Core game logic
- [UX Team] - Mobile-first responsive design


## 📱 Mobile-First Design

Built with **mobile-first approach** and optimized for offline use, ensuring seamless gameplay experience on tablets and smartphones during face-to-face werewolf sessions.

---

**🎮 Perfect for offline werewolf gaming nights 🎉**  
**🏆 Professional-grade automated game mastering 🏆**

*Built with ❤️ for werewolf gaming communities worldwide* 🌍