import { GameEngine } from './game/gameEngine';
import { UIManager } from './ui/uiManager';

class BreakoutGame {
  private gameEngine!: GameEngine;
  private uiManager!: UIManager;

  constructor() {
    this.init();
  }

  private init(): void {
    const gameContainer = document.getElementById('game-container');
    
    if (!gameContainer) {
      throw new Error('Game container not found');
    }

    this.gameEngine = new GameEngine(gameContainer);
    this.uiManager = new UIManager(this.gameEngine);
    this.uiManager.addAnimationStyles();

    this.setupErrorHandling();
    this.showInstructions();
  }

  private setupErrorHandling(): void {
    window.addEventListener('error', (event) => {
      console.error('Game error:', event.error);
    });

    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    });
  }

  private showInstructions(): void {
    const instructions = document.createElement('div');
    instructions.id = 'instructions';
    instructions.style.cssText = `
      position: absolute;
      bottom: 20px;
      left: 20px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 15px;
      border-radius: 5px;
      font-size: 14px;
      z-index: 100;
    `;
    instructions.innerHTML = `
      <strong>Controls:</strong><br>
      A/D or Left/Right Arrow Keys: Move paddle left/right<br>
      W/S or Up/Down Arrow Keys: Move paddle forward/backward<br>
      Q/E: Rotate camera around scene<br>
      Mouse Drag: Rotate camera smoothly<br>
      Space: Start game / Launch ball<br>
      P: Pause<br>
      R: Reset
    `;
    
    document.getElementById('app')?.appendChild(instructions);
  }

  public destroy(): void {
    this.gameEngine?.destroy();
  }
}

const game = new BreakoutGame();

window.addEventListener('beforeunload', () => {
  game.destroy();
});