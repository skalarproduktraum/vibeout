# 3D Breakout Game

A modern 3D breakout game built with Three.js, TypeScript, and Vite. Features state-of-the-art project scaffolding, comprehensive testing, and immersive 3D gameplay.

![Game Screenshot](docs/images/game-screenshot.png)

## Features

- 🎮 Fully immersive 3D gameplay with realistic physics
- 🧊 3D brick arrangements in multiple layers for enhanced challenge
- 🕹️ 2D paddle movement (X and Z axes) for full spatial control
- 🏹 Directional arrow showing ball flight path for better visualization
- 🎯 Multiple selectable levels with unique block distributions
- 🛡️ Indestructible blocks that provide strategic challenges
- 📷 360° camera rotation with keyboard (Q/E) and mouse controls
- 📈 Progressive difficulty with multiple levels
- ⚡ Fast development with Vite and hot reload
- 🧪 Comprehensive test coverage with Vitest
- 📱 Responsive design for different screen sizes
- 🎨 Modern UI with smooth animations
- 🔊 Visual feedback for player actions
- ⌨️ Keyboard controls with customizable key bindings

## Quick Start

### Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd 3d-breakout-game
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

## Game Controls

- **A / D** or **Left/Right Arrow Keys**: Move paddle left/right
- **W / S** or **Up/Down Arrow Keys**: Move paddle forward/backward
- **Q / E**: Rotate camera around the scene for better viewing angles
- **Mouse Drag**: Click and drag to rotate camera smoothly
- **Space**: Start game / Launch ball
- **P**: Pause/Resume game
- **R**: Reset game
- **Level Buttons**: Click numbered buttons (1-5) to select different levels

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm test` | Run unit tests |
| `npm run test:ui` | Run tests with UI interface |
| `npm run test:coverage` | Generate test coverage report |
| `npm run lint` | Lint code with ESLint |
| `npm run lint:fix` | Fix linting issues automatically |
| `npm run typecheck` | Type check with TypeScript |

## Architecture

### Project Structure

```
src/
├── components/          # Reusable UI components
├── game/               # Core game logic
│   ├── gameEngine.ts   # Main game engine
│   ├── gameObjects.ts  # Factory for game objects
│   ├── inputManager.ts # Input handling
│   └── levelManager.ts # Level configuration and management
├── styles/             # CSS styles
├── types/              # TypeScript type definitions
├── ui/                 # UI management
└── utils/              # Utility functions
    ├── eventEmitter.ts # Event system
    └── physics.ts      # Physics engine

tests/                  # Unit tests
docs/                   # Documentation
```

### Core Components

#### GameEngine
The main game engine that orchestrates all game systems:
- Scene management with Three.js
- Game loop and rendering
- State management
- Event handling

#### PhysicsEngine
Handles all collision detection and physics calculations:
- Ball-paddle collisions
- Ball-brick collisions
- Wall bouncing
- Velocity calculations

#### InputManager
Manages all user input:
- Keyboard event handling
- Input state tracking
- Special key events (pause, reset)

#### UIManager
Controls the user interface:
- Score display
- Game state visualization
- Modal dialogs
- Animations
- Level selection interface

#### LevelManager
Manages game levels and configurations:
- Predefined level layouts
- Brick type configurations
- Level progression system
- Indestructible block patterns

## Game Mechanics

### Scoring System
- Different brick rows award different points based on position
- Layer depth bonuses for 3D arrangements
- Level completion bonuses
- Progressive difficulty increases

### Physics
- Realistic ball physics with velocity-based movement
- Collision detection using Three.js bounding boxes
- Dynamic paddle response affecting ball trajectory
- Indestructible blocks reflect ball without destruction
- Ball direction visualization with arrow indicator

### Camera System
- **360° Rotation**: Use Q/E keys or mouse drag to rotate camera around the scene
- **Always Available**: Camera controls work even when game is paused
- **Smooth Movement**: Fluid camera rotation for comfortable gameplay
- **Optimal Viewing**: Find the best angle to navigate challenging 3D levels
- **Mouse Sensitivity**: Configurable mouse sensitivity for precise control

### Level System
- **5 Unique Levels**: Each with distinct block patterns and challenges
- **Level Selection**: Click numbered buttons to instantly switch between levels
- **Block Types**: Normal (destructible) and indestructible blocks
- **Strategic Gameplay**: Indestructible blocks create maze-like patterns
- **Level Progression**: Increasing complexity and unique layouts
- **Completion Logic**: Only destructible blocks count toward level completion

#### Available Levels:
1. **Getting Started** - Simple layout for learning controls
2. **The Wall** - Indestructible barriers to navigate around  
3. **Maze Runner** - Complex maze patterns requiring precision
4. **Fortress** - Indestructible fortress walls protecting inner blocks
5. **The Gauntlet** - Ultimate challenge with strategic block placement

## Development

### Adding New Features

1. **Game Objects**: Extend `GameObjectFactory` in `src/game/gameObjects.ts`
2. **Physics**: Add collision detection in `src/utils/physics.ts`
3. **UI Elements**: Extend `UIManager` in `src/ui/uiManager.ts`
4. **Game Events**: Define new events in `src/types/game.ts`
5. **New Levels**: Add configurations in `src/game/levelManager.ts`
6. **Block Types**: Extend `BrickType` enum in `src/types/game.ts`

### Testing

The project includes comprehensive test coverage:

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npx vitest tests/utils/physics.test.ts
```

### Code Quality

- **ESLint**: Enforces consistent code style
- **TypeScript**: Provides type safety and better developer experience
- **Vitest**: Fast unit testing with modern features

## Performance Considerations

- **Three.js Optimization**: Efficient 3D rendering with shadow mapping
- **Event System**: Decoupled architecture with custom event emitter
- **Memory Management**: Proper cleanup of resources and event listeners
- **Animation Loop**: Optimized game loop with delta time calculations

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires WebGL support for 3D rendering.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make changes and add tests
4. Run tests: `npm test`
5. Run linting: `npm run lint`
6. Commit changes: `git commit -am 'Add feature'`
7. Push to branch: `git push origin feature-name`
8. Submit a pull request

### Development Guidelines

- Write tests for new features
- Follow existing code style and conventions
- Update documentation for significant changes
- Ensure all tests pass before submitting PR

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Three.js](https://threejs.org/) - 3D graphics library
- [Vite](https://vitejs.dev/) - Build tool and development server
- [Vitest](https://vitest.dev/) - Testing framework
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript

## Troubleshooting

### Common Issues

**Game not loading:**
- Ensure WebGL is enabled in your browser
- Check browser console for errors
- Verify Node.js version (18.0.0+)

**Performance issues:**
- Disable browser extensions
- Close other tabs
- Check if hardware acceleration is enabled

**Tests failing:**
- Run `npm install` to ensure dependencies are up to date
- Check that jsdom environment is properly configured

For more help, please check the [documentation](docs/) or open an issue.