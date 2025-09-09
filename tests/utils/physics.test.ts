import { describe, it, expect, beforeEach } from 'vitest';
import * as THREE from 'three';
import { PhysicsEngine } from '../../src/utils/physics';
import { Ball, Paddle, Brick, BrickType } from '../../src/types/game';
import { GameObjectFactory } from '../../src/game/gameObjects';

describe('PhysicsEngine', () => {
  let physics: PhysicsEngine;
  let mockConfig: any;

  beforeEach(() => {
    physics = new PhysicsEngine();
    mockConfig = {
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
  });

  describe('checkBallPaddleCollision', () => {
    it('should detect collision when ball hits paddle', () => {
      const paddle = GameObjectFactory.createPaddle(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      
      ball.mesh.position.set(0, -6.5, 0);
      paddle.mesh.position.set(0, -6.5, 0);
      
      const collision = physics.checkBallPaddleCollision(ball, paddle);
      expect(collision).toBe(true);
    });

    it('should not detect collision when ball misses paddle', () => {
      const paddle = GameObjectFactory.createPaddle(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      
      ball.mesh.position.set(5, -6.5, 0);
      paddle.mesh.position.set(0, -6.5, 0);
      
      const collision = physics.checkBallPaddleCollision(ball, paddle);
      expect(collision).toBe(false);
    });

    it('should update ball velocity based on hit position', () => {
      const paddle = GameObjectFactory.createPaddle(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      
      ball.mesh.position.set(1, -6.5, 0);
      paddle.mesh.position.set(0, -6.5, 0);
      ball.velocity.set(0, -5, 0);
      
      physics.checkBallPaddleCollision(ball, paddle);
      
      expect(ball.velocity.x).toBeGreaterThan(0);
      expect(ball.velocity.y).toBeGreaterThan(0);
    });
  });

  describe('checkBallBrickCollision', () => {
    it('should detect collision when ball hits brick', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      const brick = bricks[0];
      
      ball.mesh.position.copy(brick.mesh.position);
      
      const collision = physics.checkBallBrickCollision(ball, brick);
      expect(collision.hit).toBe(true);
      expect(collision.destroy).toBe(true);
    });

    it('should not detect collision with destroyed brick', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      const brick = bricks[0];
      
      brick.destroyed = true;
      ball.mesh.position.copy(brick.mesh.position);
      
      const collision = physics.checkBallBrickCollision(ball, brick);
      expect(collision.hit).toBe(false);
      expect(collision.destroy).toBe(false);
    });

    it('should reverse ball velocity on collision', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      const brick = bricks[0];
      
      ball.mesh.position.copy(brick.mesh.position);
      const initialVelocity = ball.velocity.clone();
      
      const collision = physics.checkBallBrickCollision(ball, brick);
      
      expect(collision.hit).toBe(true);
      expect(ball.velocity.x === -initialVelocity.x || ball.velocity.y === -initialVelocity.y).toBe(true);
    });

    it('should bounce off indestructible blocks without destroying them', () => {
      const bricks = GameObjectFactory.createBricks(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      const brick = bricks[0];
      
      // Make brick indestructible
      brick.type = BrickType.INDESTRUCTIBLE;
      
      ball.mesh.position.copy(brick.mesh.position);
      const initialVelocity = ball.velocity.clone();
      
      const collision = physics.checkBallBrickCollision(ball, brick);
      
      expect(collision.hit).toBe(true);
      expect(collision.destroy).toBe(false); // Should not destroy indestructible blocks
      expect(ball.velocity.x === -initialVelocity.x || ball.velocity.y === -initialVelocity.y).toBe(true);
    });
  });

  describe('checkBallWallCollision', () => {
    it('should bounce ball off left wall', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      ball.mesh.position.set(-10, 0, 0);
      ball.velocity.set(-5, 0, 0);
      
      physics.checkBallWallCollision(ball, mockConfig.width, mockConfig.height, mockConfig.depth);
      
      expect(ball.velocity.x).toBeGreaterThan(0);
    });

    it('should bounce ball off right wall', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      ball.mesh.position.set(10, 0, 0);
      ball.velocity.set(5, 0, 0);
      
      physics.checkBallWallCollision(ball, mockConfig.width, mockConfig.height, mockConfig.depth);
      
      expect(ball.velocity.x).toBeLessThan(0);
    });

    it('should bounce ball off top wall', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      ball.mesh.position.set(0, 7.5, 0);
      ball.velocity.set(0, 5, 0);
      
      physics.checkBallWallCollision(ball, mockConfig.width, mockConfig.height, mockConfig.depth);
      
      expect(ball.velocity.y).toBeLessThan(0);
    });
  });

  describe('isBallBelowPaddle', () => {
    it('should return true when ball is below paddle', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      ball.mesh.position.set(0, -10, 0);
      
      const result = physics.isBallBelowPaddle(ball, -6.5);
      expect(result).toBe(true);
    });

    it('should return false when ball is above paddle', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      ball.mesh.position.set(0, -5, 0);
      
      const result = physics.isBallBelowPaddle(ball, -6.5);
      expect(result).toBe(false);
    });
  });

  describe('applyBallPhysics', () => {
    it('should update ball position based on velocity and delta time', () => {
      const ball = GameObjectFactory.createBall(mockConfig);
      const initialPosition = ball.mesh.position.clone();
      ball.velocity.set(5, 3, 2);
      
      physics.applyBallPhysics(ball, 0.1);
      
      expect(ball.mesh.position.x).toBe(initialPosition.x + 0.5);
      expect(ball.mesh.position.y).toBe(initialPosition.y + 0.3);
      expect(ball.mesh.position.z).toBe(initialPosition.z + 0.2);
    });
  });

  describe('resetBallPosition', () => {
    it('should reset ball to paddle position with random velocity', () => {
      const paddle = GameObjectFactory.createPaddle(mockConfig);
      const ball = GameObjectFactory.createBall(mockConfig);
      
      paddle.mesh.position.set(5, -6.5, 0);
      ball.mesh.position.set(10, 5, 5);
      
      physics.resetBallPosition(ball, paddle);
      
      expect(ball.mesh.position.x).toBe(paddle.mesh.position.x);
      expect(ball.mesh.position.y).toBe(paddle.mesh.position.y + 2);
      expect(ball.mesh.position.z).toBe(paddle.mesh.position.z);
      
      expect(ball.velocity.y).toBeGreaterThan(0);
      expect(Math.abs(ball.velocity.x)).toBeLessThanOrEqual(ball.speed);
      
      expect(ball.directionArrow.position.x).toBe(ball.mesh.position.x);
      expect(ball.directionArrow.position.y).toBe(ball.mesh.position.y);
      expect(ball.directionArrow.position.z).toBe(ball.mesh.position.z);
      expect(ball.directionArrow.visible).toBe(true);
    });
  });
});