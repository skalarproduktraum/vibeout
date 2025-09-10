import { GameEngine } from '../game/gameEngine';
import { GameEvent } from '../types/game';

export class UIManager {
  private gameEngine: GameEngine;
  private elements: {
    scoreValue: HTMLElement;
    livesValue: HTMLElement;
    levelValue: HTMLElement;
    levelButtons: NodeListOf<HTMLButtonElement>;
    startBtn: HTMLButtonElement;
    pauseBtn: HTMLButtonElement;
    resetBtn: HTMLButtonElement;
    gameOverModal: HTMLElement;
    finalScore: HTMLElement;
    restartBtn: HTMLButtonElement;
  };

  constructor(gameEngine: GameEngine) {
    this.gameEngine = gameEngine;
    this.elements = this.getUIElements();
    this.setupEventListeners();
    this.setupGameEventListeners();
  }

  private getUIElements() {
    return {
      scoreValue: document.getElementById('score-value')!,
      livesValue: document.getElementById('lives-value')!,
      levelValue: document.getElementById('level-value')!,
      levelButtons: document.querySelectorAll('.level-btn') as NodeListOf<HTMLButtonElement>,
      startBtn: document.getElementById('start-btn') as HTMLButtonElement,
      pauseBtn: document.getElementById('pause-btn') as HTMLButtonElement,
      resetBtn: document.getElementById('reset-btn') as HTMLButtonElement,
      gameOverModal: document.getElementById('game-over')!,
      finalScore: document.getElementById('final-score')!,
      restartBtn: document.getElementById('restart-btn') as HTMLButtonElement,
    };
  }

  private setupEventListeners(): void {
    this.elements.startBtn.addEventListener('click', () => {
      this.startGame();
    });

    this.elements.pauseBtn.addEventListener('click', () => {
      this.gameEngine.togglePause();
      this.updatePauseButton();
    });

    this.elements.resetBtn.addEventListener('click', () => {
      this.gameEngine.resetGame();
      this.updateUIForReset();
    });

    this.elements.restartBtn.addEventListener('click', () => {
      this.gameEngine.resetGame();
      this.hideGameOverModal();
      this.updateUIForReset();
    });

    this.elements.levelButtons.forEach(button => {
      button.addEventListener('click', () => {
        const selectedLevel = parseInt(button.dataset.level || '1');
        this.gameEngine.changeLevel(selectedLevel);
        this.updateLevelButtons(selectedLevel);
        this.updateUIForReset();
      });
    });
  }

  private setupGameEventListeners(): void {
    this.gameEngine.on(GameEvent.SCORE_UPDATE, (data) => {
      this.updateScore(data.score);
    });

    this.gameEngine.on(GameEvent.LIVES_UPDATE, (data) => {
      this.updateLives(data.lives);
    });

    this.gameEngine.on(GameEvent.LEVEL_UPDATE, (data) => {
      this.updateLevel(data.level);
    });

    this.gameEngine.on(GameEvent.GAME_OVER, (data) => {
      this.showGameOverModal(data.finalScore);
    });

    this.gameEngine.on(GameEvent.BRICK_HIT, (data) => {
      this.showPointsAnimation(data.points, data.position);
    });

    this.gameEngine.on(GameEvent.LEVEL_COMPLETE, (data) => {
      this.showLevelCompleteAnimation(data.level, data.bonus);
    });
  }

  private startGame(): void {
    this.gameEngine.startGame();
    this.elements.startBtn.style.display = 'none';
    this.elements.pauseBtn.style.display = 'inline-block';
  }

  private updateScore(score: number): void {
    this.elements.scoreValue.textContent = score.toString();
    this.animateValue(this.elements.scoreValue);
  }

  private updateLives(lives: number): void {
    this.elements.livesValue.textContent = lives.toString();
    this.animateValue(this.elements.livesValue);
    
    if (lives <= 1) {
      this.elements.livesValue.style.color = '#ff4444';
    } else {
      this.elements.livesValue.style.color = 'white';
    }
  }

  private updateLevel(level: number): void {
    this.elements.levelValue.textContent = level.toString();
    this.animateValue(this.elements.levelValue);
  }

  private updateLevelButtons(selectedLevel: number): void {
    this.elements.levelButtons.forEach(button => {
      button.classList.remove('active');
      if (parseInt(button.dataset.level || '1') === selectedLevel) {
        button.classList.add('active');
      }
    });
  }

  private updatePauseButton(): void {
    const state = this.gameEngine.getState();
    this.elements.pauseBtn.textContent = state.isPaused ? 'Resume' : 'Pause';
  }

  private showGameOverModal(finalScore: number): void {
    this.elements.finalScore.textContent = finalScore.toString();
    this.elements.gameOverModal.style.display = 'flex';
    this.elements.startBtn.style.display = 'inline-block';
    this.elements.pauseBtn.style.display = 'none';
  }

  private hideGameOverModal(): void {
    this.elements.gameOverModal.style.display = 'none';
  }

  private updateUIForReset(): void {
    this.elements.startBtn.style.display = 'inline-block';
    this.elements.pauseBtn.style.display = 'none';
    this.elements.pauseBtn.textContent = 'Pause';
    this.elements.livesValue.style.color = 'white';
  }

  private animateValue(element: HTMLElement): void {
    element.classList.add('pulse');
    setTimeout(() => {
      element.classList.remove('pulse');
    }, 300);
  }

  private showPointsAnimation(points: number, _position: any): void {
    const pointsElement = document.createElement('div');
    pointsElement.textContent = `+${points}`;
    pointsElement.className = 'points-animation';
    pointsElement.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      color: #ffff00;
      font-size: 18px;
      font-weight: bold;
      pointer-events: none;
      z-index: 1000;
      animation: pointsFloat 1s ease-out forwards;
    `;
    
    document.body.appendChild(pointsElement);
    
    setTimeout(() => {
      document.body.removeChild(pointsElement);
    }, 1000);
  }

  private showLevelCompleteAnimation(level: number, bonus: number): void {
    const levelElement = document.createElement('div');
    levelElement.innerHTML = `
      <div style="font-size: 24px; margin-bottom: 10px;">Level ${level} Complete!</div>
      <div style="font-size: 18px;">Bonus: +${bonus} points</div>
    `;
    levelElement.className = 'level-complete-animation';
    levelElement.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #00ff00;
      text-align: center;
      font-weight: bold;
      pointer-events: none;
      z-index: 1000;
      animation: levelComplete 3s ease-out forwards;
    `;
    
    document.body.appendChild(levelElement);
    
    setTimeout(() => {
      document.body.removeChild(levelElement);
    }, 3000);
  }

  public addAnimationStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      .pulse {
        animation: pulse 0.3s ease-in-out;
      }
      
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
      }
      
      @keyframes pointsFloat {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) translateY(0);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) translateY(-50px);
        }
      }
      
      @keyframes levelComplete {
        0% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.5);
        }
        20% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1.2);
        }
        80% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.8);
        }
      }
    `;
    document.head.appendChild(style);
  }
}