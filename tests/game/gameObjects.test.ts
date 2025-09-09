import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { GameObjectFactory } from '../../src/game/gameObjects';
import { GameConfig, BrickType } from '../../src/types/game';

describe('GameObjectFactory', () => {
  const mockConfig: GameConfig = {
    width: 20,
    height: 15,
    depth: 10,
    paddleSpeed: 15,
    ballSpeed: 8,
    brickRows: 4,
    brickCols: 8,
    brickLayers: 3,
    lives: 10
  };

  describe('createPaddle', () => {
    it('should create a paddle with correct properties', () => {
      const paddle = GameObjectFactory.createPaddle(mockConfig);
      
      expect(paddle.mesh).toBeInstanceOf(THREE.Mesh);
      expect(paddle.speed).toBe(mockConfig.paddleSpeed);
      expect(paddle.boundaries.left).toBe(-mockConfig.width / 2 + 1);
      expect(paddle.boundaries.right).toBe(mockConfig.width / 2 - 1);
      expect(paddle.boundaries.front).toBe(-mockConfig.depth / 2 + 1);
      expect(paddle.boundaries.back).toBe(mockConfig.depth / 2 - 1);
    });

    it('should position paddle at bottom of game area', () => {
      const paddle = GameObjectFactory.createPaddle(mockConfig);
      
      expect(paddle.mesh.position.x).toBe(0);
      expect(paddle.mesh.position.y).toBe(-mockConfig.height / 2 + 1);
      expect(paddle.mesh.position.z).toBe(0);
    });

    it('should have correct geometry dimensions', () => {
      const paddle = GameObjectFactory.createPaddle(mockConfig);
      const geometry = paddle.mesh.geometry as THREE.BoxGeometry;
      
      expect(geometry.parameters.width).toBe(2);
      expect(geometry.parameters.height).toBe(0.2);
      expect(geometry.parameters.depth).toBe(1);
    });
  });

  describe('createBall', () => {
    it('should create a ball with correct properties', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      
      expect(ball.mesh).toBeInstanceOf(THREE.Mesh);
      expect(ball.speed).toBe(mockConfig.ballSpeed);
      expect(ball.radius).toBe(0.2);
      expect(ball.velocity).toBeInstanceOf(THREE.Vector3);
      expect(ball.directionArrow).toBeInstanceOf(THREE.ArrowHelper);
    });

    it('should position ball above paddle', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      
      expect(ball.mesh.position.x).toBe(0);
      expect(ball.mesh.position.y).toBe(-mockConfig.height / 2 + 2);
      expect(ball.mesh.position.z).toBe(0);
    });

    it('should have spherical geometry', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      const geometry = ball.mesh.geometry as THREE.SphereGeometry;
      
      expect(geometry.parameters.radius).toBe(0.2);
    });

    it('should create direction arrow with correct properties', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      
      expect(ball.directionArrow).toBeInstanceOf(THREE.ArrowHelper);
      expect(ball.directionArrow.line.material.color.getHex()).toBe(0xffff00);
    });
  });

  describe('createBricks', () => {
    it('should create correct number of bricks', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      
      expect(bricks).toHaveLength(mockConfig.brickRows * mockConfig.brickCols * mockConfig.brickLayers);
    });

    it('should create bricks with different point values based on layer and row', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      
      const frontLayerBrick = bricks[0]; // Layer 0, Row 0
      const backLayerBrick = bricks[mockConfig.brickRows * mockConfig.brickCols]; // Layer 1, Row 0
      const topRowBrick = bricks[0]; // Layer 0, Row 0
      const bottomRowBrick = bricks[(mockConfig.brickRows - 1) * mockConfig.brickCols]; // Layer 0, Last Row
      
      expect(backLayerBrick.points).toBeGreaterThan(frontLayerBrick.points);
      expect(topRowBrick.points).toBeGreaterThan(bottomRowBrick.points);
    });

    it('should position bricks in 3D grid formation', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      
      const firstBrick = bricks[0]; // Layer 0, Row 0, Col 0
      const secondBrick = bricks[1]; // Layer 0, Row 0, Col 1
      const nextLayerBrick = bricks[mockConfig.brickRows * mockConfig.brickCols]; // Layer 1, Row 0, Col 0
      
      expect(secondBrick.mesh.position.x).toBeGreaterThan(firstBrick.mesh.position.x);
      expect(nextLayerBrick.mesh.position.z).toBeGreaterThan(firstBrick.mesh.position.z);
    });

    it('should initialize bricks as not destroyed with normal type', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      
      bricks.forEach(brick => {
        expect(brick.destroyed).toBe(false);
        expect(brick.type).toBe(BrickType.NORMAL);
      });
    });

    it('should assign different colors to different rows', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      
      const firstRowBrick = bricks[0];
      const secondRowBrick = bricks[mockConfig.brickCols];
      
      expect(firstRowBrick.color.equals(secondRowBrick.color)).toBe(false);
    });

    it('should create bricks from level configuration with indestructible blocks', () => {
      const mockLevel = {
        id: 1,
        name: "Test Level",
        description: "Test",
        difficulty: 1,
        brickLayout: [
          [
            [
              { type: BrickType.NORMAL, points: 10, colorIndex: 0 },
              { type: BrickType.INDESTRUCTIBLE, points: 0, colorIndex: 7 }
            ]
          ]
        ]
      };
      
      const bricks = GameObjectFactory.createBricksFromLevel(mockConfig, mockLevel);
      
      expect(bricks).toHaveLength(2);
      expect(bricks[0].type).toBe(BrickType.NORMAL);
      expect(bricks[0].points).toBe(10);
      expect(bricks[1].type).toBe(BrickType.INDESTRUCTIBLE);
      expect(bricks[1].points).toBe(0);
    });
  });

  describe('createWalls', () => {
    it('should create 5 walls (left, right, top, back, front)', () => {
      const walls = GameObjectFactory.createWalls(mockConfig);
      
      expect(walls).toHaveLength(5);
    });

    it('should position walls at boundaries', () => {
      const walls = GameObjectFactory.createWalls(mockConfig);
      
      const positions = walls.map(wall => wall.position);
      
      const leftWall = positions.find(pos => pos.x === -mockConfig.width / 2);
      const rightWall = positions.find(pos => pos.x === mockConfig.width / 2);
      const topWall = positions.find(pos => pos.y === mockConfig.height / 2);
      const backWall = positions.find(pos => pos.z === -mockConfig.depth / 2);
      const frontWall = positions.find(pos => pos.z === mockConfig.depth / 2);
      
      expect(leftWall).toBeDefined();
      expect(rightWall).toBeDefined();
      expect(topWall).toBeDefined();
      expect(backWall).toBeDefined();
      expect(frontWall).toBeDefined();
    });

    it('should make walls transparent', () => {
      const walls = GameObjectFactory.createWalls(mockConfig);
      
      walls.forEach(wall => {
        const material = wall.material as THREE.MeshPhongMaterial;
        expect(material.transparent).toBe(true);
        expect(material.opacity).toBe(0.3);
      });
    });
  });
});