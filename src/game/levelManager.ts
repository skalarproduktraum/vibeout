import { LevelConfig, BrickType, BrickLayout } from '../types/game';

export class LevelManager {
  private static levels: LevelConfig[] = [
    {
      id: 1,
      name: "Getting Started",
      description: "A simple level to get familiar with the controls",
      difficulty: 1,
      brickLayout: LevelManager.createBasicLevel()
    },
    {
      id: 2,
      name: "The Wall",
      description: "Navigate around indestructible barriers",
      difficulty: 2,
      brickLayout: LevelManager.createWallLevel()
    },
    {
      id: 3,
      name: "Fortress",
      description: "Break through the fortress walls",
      difficulty: 3,
      brickLayout: LevelManager.createFortressLevel()
    },
    {
      id: 4,
      name: "Maze Runner",
      description: "Find your way through the 3D maze",
      difficulty: 4,
      brickLayout: LevelManager.createMazeLevel()
    },
    {
      id: 5,
      name: "The Core",
      description: "Reach the core protected by indestructible shields",
      difficulty: 5,
      brickLayout: LevelManager.createCoreLevel()
    }
  ];

  static getAllLevels(): LevelConfig[] {
    return [...this.levels];
  }

  static getLevel(id: number): LevelConfig | undefined {
    return this.levels.find(level => level.id === id);
  }

  static getNextLevel(currentId: number): LevelConfig | undefined {
    return this.levels.find(level => level.id === currentId + 1);
  }

  private static createBasicLevel(): BrickLayout[][][] {
    const layout: BrickLayout[][][] = [];
    
    // Single layer with simple pattern
    const layer: BrickLayout[][] = [];
    for (let row = 0; row < 4; row++) {
      const rowBricks: BrickLayout[] = [];
      for (let col = 0; col < 8; col++) {
        rowBricks.push({
          type: BrickType.NORMAL,
          points: (4 - row) * 10,
          colorIndex: row
        });
      }
      layer.push(rowBricks);
    }
    layout.push(layer);
    
    return layout;
  }

  private static createWallLevel(): BrickLayout[][][] {
    const layout: BrickLayout[][][] = [];
    
    for (let layerIdx = 0; layerIdx < 2; layerIdx++) {
      const layer: BrickLayout[][] = [];
      for (let row = 0; row < 4; row++) {
        const rowBricks: BrickLayout[] = [];
        for (let col = 0; col < 8; col++) {
          // Create walls in the middle columns
          if (col === 3 || col === 4) {
            rowBricks.push({
              type: BrickType.INDESTRUCTIBLE,
              points: 0,
              colorIndex: 7 // Gray color
            });
          } else {
            rowBricks.push({
              type: BrickType.NORMAL,
              points: (4 - row) * 15 + layerIdx * 25,
              colorIndex: (row + layerIdx) % 6
            });
          }
        }
        layer.push(rowBricks);
      }
      layout.push(layer);
    }
    
    return layout;
  }

  private static createFortressLevel(): BrickLayout[][][] {
    const layout: BrickLayout[][][] = [];
    
    for (let layerIdx = 0; layerIdx < 3; layerIdx++) {
      const layer: BrickLayout[][] = [];
      for (let row = 0; row < 4; row++) {
        const rowBricks: BrickLayout[] = [];
        for (let col = 0; col < 8; col++) {
          // Create fortress walls on the edges
          if (layerIdx === 0 && (row === 0 || row === 3 || col === 0 || col === 7)) {
            rowBricks.push({
              type: BrickType.INDESTRUCTIBLE,
              points: 0,
              colorIndex: 7
            });
          } else {
            rowBricks.push({
              type: BrickType.NORMAL,
              points: (4 - row) * 20 + layerIdx * 30,
              colorIndex: (row + col + layerIdx) % 6
            });
          }
        }
        layer.push(rowBricks);
      }
      layout.push(layer);
    }
    
    return layout;
  }

  private static createMazeLevel(): BrickLayout[][][] {
    const layout: BrickLayout[][][] = [];
    
    for (let layerIdx = 0; layerIdx < 3; layerIdx++) {
      const layer: BrickLayout[][] = [];
      for (let row = 0; row < 4; row++) {
        const rowBricks: BrickLayout[] = [];
        for (let col = 0; col < 8; col++) {
          // Create maze-like pattern with indestructible blocks
          const isMazeWall = (
            (row === 1 && (col === 1 || col === 3 || col === 5)) ||
            (row === 2 && (col === 2 || col === 4 || col === 6)) ||
            (layerIdx === 1 && row === 1 && col === 7) ||
            (layerIdx === 2 && row === 2 && col === 0)
          );
          
          if (isMazeWall) {
            rowBricks.push({
              type: BrickType.INDESTRUCTIBLE,
              points: 0,
              colorIndex: 7
            });
          } else {
            rowBricks.push({
              type: BrickType.NORMAL,
              points: (4 - row) * 25 + layerIdx * 35,
              colorIndex: (row * col + layerIdx) % 6
            });
          }
        }
        layer.push(rowBricks);
      }
      layout.push(layer);
    }
    
    return layout;
  }

  private static createCoreLevel(): BrickLayout[][][] {
    const layout: BrickLayout[][][] = [];
    
    for (let layerIdx = 0; layerIdx < 3; layerIdx++) {
      const layer: BrickLayout[][] = [];
      for (let row = 0; row < 4; row++) {
        const rowBricks: BrickLayout[] = [];
        for (let col = 0; col < 8; col++) {
          // Create protective shell around the core
          const isShield = (
            layerIdx === 0 ||
            (layerIdx === 1 && (row === 0 || row === 3 || col === 0 || col === 7)) ||
            (layerIdx === 2 && ((row === 1 || row === 2) && (col === 3 || col === 4)))
          );
          
          if (isShield) {
            rowBricks.push({
              type: BrickType.INDESTRUCTIBLE,
              points: 0,
              colorIndex: 7
            });
          } else {
            // Core bricks are worth more points
            const coreMultiplier = (layerIdx === 2 && row >= 1 && row <= 2 && col >= 3 && col <= 4) ? 3 : 1;
            rowBricks.push({
              type: BrickType.NORMAL,
              points: (4 - row) * 30 * coreMultiplier + layerIdx * 50,
              colorIndex: layerIdx === 2 ? 5 : (row + layerIdx) % 5 // Special color for core
            });
          }
        }
        layer.push(rowBricks);
      }
      layout.push(layer);
    }
    
    return layout;
  }
}