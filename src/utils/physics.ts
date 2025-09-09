import * as THREE from 'three';
import { Ball, Paddle, Brick, BrickType } from '../types/game';

export class PhysicsEngine {

  checkBallPaddleCollision(ball: Ball, paddle: Paddle): boolean {
    const ballBox = new THREE.Box3().setFromObject(ball.mesh);
    const paddleBox = new THREE.Box3().setFromObject(paddle.mesh);
    
    if (ballBox.intersectsBox(paddleBox)) {
      const paddleCenter = paddle.mesh.position.x;
      const ballCenter = ball.mesh.position.x;
      const hitOffset = (ballCenter - paddleCenter) / 2;
      
      ball.velocity.x = hitOffset * ball.speed;
      ball.velocity.y = Math.abs(ball.velocity.y);
      
      ball.mesh.position.y = paddleBox.max.y + ball.radius + 0.1;
      
      return true;
    }
    return false;
  }

  checkBallBrickCollision(ball: Ball, brick: Brick): { hit: boolean; destroy: boolean } {
    if (brick.destroyed) return { hit: false, destroy: false };
    
    const ballBox = new THREE.Box3().setFromObject(ball.mesh);
    const brickBox = new THREE.Box3().setFromObject(brick.mesh);
    
    if (ballBox.intersectsBox(brickBox)) {
      const ballCenter = ball.mesh.position;
      const brickCenter = brick.mesh.position;
      
      const dx = Math.abs(ballCenter.x - brickCenter.x);
      const dy = Math.abs(ballCenter.y - brickCenter.y);
      
      if (dx > dy) {
        ball.velocity.x = -ball.velocity.x;
      } else {
        ball.velocity.y = -ball.velocity.y;
      }
      
      // Indestructible blocks don't get destroyed but still bounce the ball
      const shouldDestroy = brick.type === BrickType.NORMAL;
      return { hit: true, destroy: shouldDestroy };
    }
    return { hit: false, destroy: false };
  }

  checkBallWallCollision(ball: Ball, gameWidth: number, gameHeight: number, gameDepth: number): void {
    const position = ball.mesh.position;
    const radius = ball.radius;
    
    if (position.x - radius <= -gameWidth / 2 || position.x + radius >= gameWidth / 2) {
      ball.velocity.x = -ball.velocity.x;
      position.x = Math.max(-gameWidth / 2 + radius, Math.min(gameWidth / 2 - radius, position.x));
    }
    
    if (position.y + radius >= gameHeight / 2) {
      ball.velocity.y = -ball.velocity.y;
      position.y = gameHeight / 2 - radius;
    }
    
    if (position.z - radius <= -gameDepth / 2 || position.z + radius >= gameDepth / 2) {
      ball.velocity.z = -ball.velocity.z;
      position.z = Math.max(-gameDepth / 2 + radius, Math.min(gameDepth / 2 - radius, position.z));
    }
  }

  isBallBelowPaddle(ball: Ball, paddleY: number): boolean {
    return ball.mesh.position.y < paddleY - 2;
  }

  applyBallPhysics(ball: Ball, deltaTime: number): void {
    ball.mesh.position.addScaledVector(ball.velocity, deltaTime);
  }

  resetBallPosition(ball: Ball, paddle: Paddle): void {
    ball.mesh.position.set(
      paddle.mesh.position.x,
      paddle.mesh.position.y + 2,
      paddle.mesh.position.z
    );
    
    // Update arrow position to match ball position
    ball.directionArrow.position.copy(ball.mesh.position);
    
    const angle = (Math.random() - 0.5) * Math.PI / 3;
    ball.velocity.set(
      Math.sin(angle) * ball.speed,
      Math.cos(angle) * ball.speed,
      0
    );
    
    // Update arrow direction to show initial velocity
    const direction = ball.velocity.clone().normalize();
    ball.directionArrow.setDirection(direction);
    ball.directionArrow.visible = true;
  }
}