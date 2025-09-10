import * as THREE from 'three';

export interface GameConfig {
  width: number;
  height: number;
  depth: number;
  paddleSpeed: number;
  ballSpeed: number;
  brickRows: number;
  brickCols: number;
  brickLayers: number;
  lives: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  description: string;
  brickLayout: BrickLayout[][][]; // 3D array: [layer][row][col]
  difficulty: number;
}

export interface BrickLayout {
  type: BrickType;
  points: number;
  colorIndex: number;
}

export interface GameState {
  score: number;
  level: number;
  lives: number;
  isRunning: boolean;
  isPaused: boolean;
  gameOver: boolean;
  currentLevelId: number;
}

export interface Paddle {
  mesh: THREE.Mesh;
  speed: number;
  boundaries: {
    left: number;
    right: number;
    front: number;
    back: number;
  };
}

export interface Ball {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  speed: number;
  radius: number;
  directionArrow: THREE.ArrowHelper;
}

export enum BrickType {
  NORMAL = 'normal',
  INDESTRUCTIBLE = 'indestructible'
}

export interface Brick {
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  destroyed: boolean;
  points: number;
  color: THREE.Color;
  type: BrickType;
}

export interface GameObjects {
  paddle: Paddle;
  ball: Ball;
  bricks: Brick[];
  walls: THREE.Mesh[];
}

export interface InputState {
  left: boolean;
  right: boolean;
  forward: boolean;
  backward: boolean;
  space: boolean;
  cameraLeft: boolean;
  cameraRight: boolean;
}

export enum GameEvent {
  SCORE_UPDATE = 'scoreUpdate',
  LIVES_UPDATE = 'livesUpdate',
  LEVEL_UPDATE = 'levelUpdate',
  GAME_OVER = 'gameOver',
  BRICK_HIT = 'brickHit',
  BALL_LOST = 'ballLost',
  LEVEL_COMPLETE = 'levelComplete'
}

export interface EventData {
  [GameEvent.SCORE_UPDATE]: { score: number };
  [GameEvent.LIVES_UPDATE]: { lives: number };
  [GameEvent.LEVEL_UPDATE]: { level: number };
  [GameEvent.GAME_OVER]: { finalScore: number };
  [GameEvent.BRICK_HIT]: { points: number; position: THREE.Vector3 };
  [GameEvent.BALL_LOST]: { livesRemaining: number };
  [GameEvent.LEVEL_COMPLETE]: { level: number; bonus: number };
}