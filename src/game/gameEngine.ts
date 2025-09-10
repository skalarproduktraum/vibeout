import * as THREE from 'three';
import { GameConfig, GameState, GameObjects, GameEvent, EventData, BrickType } from '../types/game';
import { GameObjectFactory } from './gameObjects';
import { PhysicsEngine } from '../utils/physics';
import { InputManager } from './inputManager';
import { EventEmitter } from '../utils/eventEmitter';
import { LevelManager } from './levelManager';

export class GameEngine extends EventEmitter {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private config: GameConfig;
  private state: GameState;
  private gameObjects!: GameObjects;
  private physics: PhysicsEngine;
  private inputManager: InputManager;
  private clock: THREE.Clock;
  private animationId: number | null = null;
  private ballLaunched = false;
  private cameraRadius = 18;
  private cameraAngle = 0;
  private cameraHeight = 8;
  private ballTrail: THREE.Points[] = [];
  private trailPositions: THREE.Vector3[] = [];
  private maxTrailLength = 20;

  constructor(container: HTMLElement) {
    super();
    
    this.config = {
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

    this.state = {
      score: 0,
      level: 1,
      lives: this.config.lives,
      isRunning: false,
      isPaused: false,
      gameOver: false,
      currentLevelId: 1
    };

    this.setupScene(container);
    this.setupLighting();
    this.setupGameObjects();
    this.physics = new PhysicsEngine();
    this.inputManager = new InputManager();
    this.clock = new THREE.Clock();
    
    this.setupInputEvents();
    this.setupWindowResize();
    
    // Start animation loop immediately for camera controls
    this.animate();
  }

  private setupScene(container: HTMLElement): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0a0a);
    this.scene.fog = new THREE.Fog(0x0a0a0a, 10, 50);
    
    this.camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    this.updateCameraPosition();
    
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x0a0a0a);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    
    container.appendChild(this.renderer.domElement);
    
    // Add cyberpunk grid floor
    this.addCyberpunkGrid();
  }

  private setupLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x220055, 0.3);
    this.scene.add(ambientLight);
    
    // Neon cyan key light
    const keyLight = new THREE.DirectionalLight(0x00ffff, 1.5);
    keyLight.position.set(10, 10, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -15;
    keyLight.shadow.camera.right = 15;
    keyLight.shadow.camera.top = 15;
    keyLight.shadow.camera.bottom = -15;
    this.scene.add(keyLight);
    
    // Neon pink fill light
    const fillLight = new THREE.PointLight(0xff00ff, 0.8, 40);
    fillLight.position.set(-8, 8, -8);
    this.scene.add(fillLight);
    
    // Electric blue rim light
    const rimLight = new THREE.PointLight(0x0080ff, 1.0, 35);
    rimLight.position.set(0, 15, -10);
    this.scene.add(rimLight);
    
    // Neon green accent light
    const accentLight = new THREE.PointLight(0x00ff80, 0.6, 25);
    accentLight.position.set(8, 3, 8);
    this.scene.add(accentLight);
  }

  private setupGameObjects(): void {
    const paddle = GameObjectFactory.createPaddle(this.config);
    const ball = GameObjectFactory.createBall(this.config);
    const walls = GameObjectFactory.createWalls(this.config);
    
    // Load level-specific bricks
    const currentLevel = LevelManager.getLevel(this.state.currentLevelId);
    const bricks = currentLevel 
      ? GameObjectFactory.createBricksFromLevel(this.config, currentLevel)
      : GameObjectFactory.createBricks(this.config);

    this.gameObjects = { paddle, ball, bricks, walls };

    this.scene.add(paddle.mesh);
    this.scene.add(ball.mesh);
    this.scene.add(ball.directionArrow);
    bricks.forEach(brick => this.scene.add(brick.mesh));
    walls.forEach(wall => this.scene.add(wall));
  }

  private setupInputEvents(): void {
    this.inputManager.on('spacePressed', () => {
      if (!this.state.isRunning && !this.state.gameOver) {
        this.startGame();
      } else if (!this.ballLaunched && this.state.isRunning) {
        this.launchBall();
      }
    });

    this.inputManager.on('pausePressed', () => {
      if (this.state.isRunning) {
        this.togglePause();
      }
    });

    this.inputManager.on('resetPressed', () => {
      this.resetGame();
    });

    this.inputManager.on('windowBlur', () => {
      if (this.state.isRunning && !this.state.isPaused) {
        this.togglePause();
      }
    });
  }

  private setupWindowResize(): void {
    window.addEventListener('resize', () => {
      const container = this.renderer.domElement.parentElement!;
      this.camera.aspect = container.clientWidth / container.clientHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(container.clientWidth, container.clientHeight);
    });
  }

  private gameLoop(): void {
    const deltaTime = this.clock.getDelta();
    
    // Allow camera rotation even when paused
    this.updateCamera(deltaTime);
    
    if (!this.state.isRunning || this.state.isPaused) return;
    
    this.updatePaddle(deltaTime);
    this.updateBall(deltaTime);
    this.checkCollisions();
    this.checkGameConditions();
  }

  private updatePaddle(deltaTime: number): void {
    const inputState = this.inputManager.getInputState();
    const paddle = this.gameObjects.paddle;
    
    // X-axis movement (left/right)
    if (inputState.left && paddle.mesh.position.x > paddle.boundaries.left) {
      paddle.mesh.position.x -= paddle.speed * deltaTime;
    }
    if (inputState.right && paddle.mesh.position.x < paddle.boundaries.right) {
      paddle.mesh.position.x += paddle.speed * deltaTime;
    }
    
    // Z-axis movement (forward/backward)
    if (inputState.forward && paddle.mesh.position.z > paddle.boundaries.front) {
      paddle.mesh.position.z -= paddle.speed * deltaTime;
    }
    if (inputState.backward && paddle.mesh.position.z < paddle.boundaries.back) {
      paddle.mesh.position.z += paddle.speed * deltaTime;
    }
    
    // Clamp paddle position within boundaries
    paddle.mesh.position.x = Math.max(
      paddle.boundaries.left,
      Math.min(paddle.boundaries.right, paddle.mesh.position.x)
    );
    
    paddle.mesh.position.z = Math.max(
      paddle.boundaries.front,
      Math.min(paddle.boundaries.back, paddle.mesh.position.z)
    );

    if (!this.ballLaunched) {
      this.gameObjects.ball.mesh.position.x = paddle.mesh.position.x;
      this.gameObjects.ball.mesh.position.z = paddle.mesh.position.z;
      this.updateBallArrow();
    }
  }

  private updateBall(deltaTime: number): void {
    if (!this.ballLaunched) return;

    const ball = this.gameObjects.ball;
    this.physics.applyBallPhysics(ball, deltaTime);
    this.physics.checkBallWallCollision(ball, this.config.width, this.config.height, this.config.depth);
    this.updateBallArrow();
    this.updateBallTrail();
  }

  private updateBallArrow(): void {
    const ball = this.gameObjects.ball;
    
    // Update arrow position to match ball position
    ball.directionArrow.position.copy(ball.mesh.position);
    
    // Update arrow direction based on ball velocity
    if (ball.velocity.length() > 0) {
      const direction = ball.velocity.clone().normalize();
      ball.directionArrow.setDirection(direction);
      // Make arrow visible when ball is moving
      ball.directionArrow.visible = true;
    } else {
      // Hide arrow when ball is stationary
      ball.directionArrow.visible = false;
    }
  }

  private updateCameraPosition(): void {
    const x = Math.sin(this.cameraAngle) * this.cameraRadius;
    const z = Math.cos(this.cameraAngle) * this.cameraRadius;
    
    this.camera.position.set(x, this.cameraHeight, z);
    this.camera.lookAt(0, 0, 0);
  }

  private updateCamera(deltaTime: number): void {
    const inputState = this.inputManager.getInputState();
    const mouseMovement = this.inputManager.getMouseMovement();
    const rotationSpeed = 2.0; // radians per second
    const mouseSensitivity = 0.005; // adjust sensitivity
    
    // Keyboard camera rotation
    if (inputState.cameraLeft) {
      this.cameraAngle -= rotationSpeed * deltaTime;
      this.updateCameraPosition();
    }
    
    if (inputState.cameraRight) {
      this.cameraAngle += rotationSpeed * deltaTime;
      this.updateCameraPosition();
    }
    
    // Mouse camera rotation
    if (mouseMovement.x !== 0) {
      this.cameraAngle += mouseMovement.x * mouseSensitivity;
      this.updateCameraPosition();
    }
  }

  private checkCollisions(): void {
    const ball = this.gameObjects.ball;
    const paddle = this.gameObjects.paddle;
    
    if (this.physics.checkBallPaddleCollision(ball, paddle)) {
      // Ball hit paddle
    }
    
    this.gameObjects.bricks.forEach((brick, index) => {
      const collision = this.physics.checkBallBrickCollision(ball, brick);
      if (collision.hit && collision.destroy) {
        this.destroyBrick(index);
      }
    });
    
    if (this.physics.isBallBelowPaddle(ball, paddle.mesh.position.y)) {
      this.ballLost();
    }
  }

  private checkGameConditions(): void {
    // Only count normal (destructible) bricks for completion
    const remainingDestructibleBricks = this.gameObjects.bricks.filter(
      brick => !brick.destroyed && brick.type === BrickType.NORMAL
    );
    
    if (remainingDestructibleBricks.length === 0) {
      this.levelComplete();
    }
  }

  private destroyBrick(index: number): void {
    const brick = this.gameObjects.bricks[index];
    if (brick.destroyed) return;
    
    brick.destroyed = true;
    this.scene.remove(brick.mesh);
    
    this.state.score += brick.points;
    this.emit(GameEvent.SCORE_UPDATE, { score: this.state.score } as EventData[GameEvent.SCORE_UPDATE]);
    this.emit(GameEvent.BRICK_HIT, { points: brick.points, position: brick.position } as EventData[GameEvent.BRICK_HIT]);
  }

  private ballLost(): void {
    this.ballLaunched = false;
    this.state.lives--;
    
    this.emit(GameEvent.LIVES_UPDATE, { lives: this.state.lives } as EventData[GameEvent.LIVES_UPDATE]);
    this.emit(GameEvent.BALL_LOST, { livesRemaining: this.state.lives } as EventData[GameEvent.BALL_LOST]);
    
    if (this.state.lives <= 0) {
      this.gameOver();
    } else {
      this.physics.resetBallPosition(this.gameObjects.ball, this.gameObjects.paddle);
    }
  }

  private levelComplete(): void {
    const bonus = this.state.level * 100;
    this.state.score += bonus;
    this.state.level++;
    
    this.emit(GameEvent.LEVEL_COMPLETE, { level: this.state.level - 1, bonus } as EventData[GameEvent.LEVEL_COMPLETE]);
    this.emit(GameEvent.SCORE_UPDATE, { score: this.state.score } as EventData[GameEvent.SCORE_UPDATE]);
    this.emit(GameEvent.LEVEL_UPDATE, { level: this.state.level } as EventData[GameEvent.LEVEL_UPDATE]);
    
    this.nextLevel();
  }

  private gameOver(): void {
    this.state.gameOver = true;
    this.state.isRunning = false;
    
    this.emit(GameEvent.GAME_OVER, { finalScore: this.state.score } as EventData[GameEvent.GAME_OVER]);
    
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public startGame(): void {
    this.state.isRunning = true;
    this.state.isPaused = false;
    this.state.gameOver = false;
    
    this.clock.start();
  }

  public togglePause(): void {
    this.state.isPaused = !this.state.isPaused;
    
    if (this.state.isPaused) {
      this.clock.stop();
    } else {
      this.clock.start();
    }
  }

  public resetGame(): void {
    this.state = {
      score: 0,
      level: 1,
      lives: this.config.lives,
      isRunning: false,
      isPaused: false,
      gameOver: false,
      currentLevelId: this.state.currentLevelId // Keep current selected level
    };
    
    this.ballLaunched = false;
    
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    
    this.resetGameObjects();
    
    this.emit(GameEvent.SCORE_UPDATE, { score: this.state.score } as EventData[GameEvent.SCORE_UPDATE]);
    this.emit(GameEvent.LIVES_UPDATE, { lives: this.state.lives } as EventData[GameEvent.LIVES_UPDATE]);
    this.emit(GameEvent.LEVEL_UPDATE, { level: this.state.level } as EventData[GameEvent.LEVEL_UPDATE]);
  }

  private resetGameObjects(): void {
    // Clear existing bricks from scene
    this.gameObjects.bricks.forEach(brick => {
      this.scene.remove(brick.mesh);
    });
    
    // Create new bricks for current level
    const currentLevel = LevelManager.getLevel(this.state.currentLevelId);
    const newBricks = currentLevel 
      ? GameObjectFactory.createBricksFromLevel(this.config, currentLevel)
      : GameObjectFactory.createBricks(this.config);
    
    // Add new bricks to scene
    newBricks.forEach(brick => this.scene.add(brick.mesh));
    this.gameObjects.bricks = newBricks;
    
    this.gameObjects.paddle.mesh.position.set(0, -this.config.height / 2 + 1, 0);
    this.physics.resetBallPosition(this.gameObjects.ball, this.gameObjects.paddle);
  }

  public changeLevel(levelId: number): void {
    const level = LevelManager.getLevel(levelId);
    if (!level) return;
    
    this.state.currentLevelId = levelId;
    this.resetGameObjects();
    
    // Reset game state but keep current level
    this.state.score = 0;
    this.state.lives = this.config.lives;
    this.state.isRunning = false;
    this.state.isPaused = false;
    this.state.gameOver = false;
    this.ballLaunched = false;
    
    // Emit UI updates
    this.emit(GameEvent.SCORE_UPDATE, { score: this.state.score } as EventData[GameEvent.SCORE_UPDATE]);
    this.emit(GameEvent.LIVES_UPDATE, { lives: this.state.lives } as EventData[GameEvent.LIVES_UPDATE]);
  }

  private launchBall(): void {
    this.ballLaunched = true;
    const ball = this.gameObjects.ball;
    const angle = (Math.random() - 0.5) * Math.PI / 4;
    ball.velocity.set(
      Math.sin(angle) * ball.speed,
      Math.cos(angle) * ball.speed,
      0
    );
  }

  private nextLevel(): void {
    this.ballLaunched = false;
    this.config.ballSpeed += 1;
    this.gameObjects.ball.speed = this.config.ballSpeed;
    
    this.resetGameObjects();
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());
    
    this.gameLoop();
    this.render();
  }

  private render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public getState(): GameState {
    return { ...this.state };
  }

  private addCyberpunkGrid(): void {
    // Create neon grid floor
    const gridSize = 40;
    const divisions = 40;
    const gridHelper = new THREE.GridHelper(gridSize, divisions, 0x00ffff, 0x0080ff);
    gridHelper.position.y = -this.config.height / 2 - 2;
    gridHelper.material.opacity = 0.4;
    gridHelper.material.transparent = true;
    this.scene.add(gridHelper);
    
    // Add glowing grid lines with shader material
    const gridGeometry = new THREE.PlaneGeometry(gridSize, gridSize, divisions, divisions);
    const gridMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Color(0x00ffff) },
        color2: { value: new THREE.Color(0xff00ff) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color1;
        uniform vec3 color2;
        varying vec2 vUv;
        
        void main() {
          float grid = 0.02;
          vec2 coord = vUv * 40.0;
          vec2 gridCoord = abs(fract(coord) - 0.5);
          float line = smoothstep(0.0, grid, min(gridCoord.x, gridCoord.y));
          
          vec3 color = mix(color1, color2, sin(time + vUv.x * 10.0) * 0.5 + 0.5);
          float glow = 1.0 - line;
          
          gl_FragColor = vec4(color * glow * 0.3, glow * 0.3);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const gridPlane = new THREE.Mesh(gridGeometry, gridMaterial);
    gridPlane.rotation.x = -Math.PI / 2;
    gridPlane.position.y = -this.config.height / 2 - 1.9;
    this.scene.add(gridPlane);
  }

  private initBallTrail(): void {
    // Clear existing trail
    this.ballTrail.forEach(trail => this.scene.remove(trail));
    this.ballTrail = [];
    this.trailPositions = [];
  }

  private updateBallTrail(): void {
    if (!this.ballLaunched) {
      this.initBallTrail();
      return;
    }

    const ball = this.gameObjects.ball;
    const currentPos = ball.mesh.position.clone();
    
    // Add current position to trail
    this.trailPositions.unshift(currentPos);
    
    // Limit trail length
    if (this.trailPositions.length > this.maxTrailLength) {
      this.trailPositions.pop();
    }

    // Clear previous trail meshes
    this.ballTrail.forEach(trail => this.scene.remove(trail));
    this.ballTrail = [];

    if (this.trailPositions.length < 2) return;

    // Create trail points
    const positions = new Float32Array(this.trailPositions.length * 3);
    const colors = new Float32Array(this.trailPositions.length * 3);
    const sizes = new Float32Array(this.trailPositions.length);

    for (let i = 0; i < this.trailPositions.length; i++) {
      const pos = this.trailPositions[i];
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;

      // Fade trail from bright cyan to transparent
      const alpha = 1.0 - (i / this.trailPositions.length);
      colors[i * 3] = 0.0;     // R
      colors[i * 3 + 1] = 1.0; // G (cyan)
      colors[i * 3 + 2] = 1.0; // B (cyan)
      
      sizes[i] = alpha * 0.3;
    }

    const trailGeometry = new THREE.BufferGeometry();
    trailGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    trailGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    trailGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const trailMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: Date.now() * 0.001 }
      },
      vertexShader: `
        attribute float size;
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          vColor = color;
          vAlpha = size * 3.0;
          
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * 200.0 * (1.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec3 vColor;
        varying float vAlpha;
        
        void main() {
          vec2 center = gl_PointCoord - vec2(0.5);
          float dist = length(center);
          
          if (dist > 0.5) discard;
          
          float glow = 1.0 - smoothstep(0.0, 0.5, dist);
          float pulse = sin(time * 10.0) * 0.3 + 0.7;
          
          gl_FragColor = vec4(vColor * glow * pulse, vAlpha * glow);
        }
      `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending
    });

    const trailPoints = new THREE.Points(trailGeometry, trailMaterial);
    this.scene.add(trailPoints);
    this.ballTrail.push(trailPoints);
  }

  public destroy(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    // Clean up trail
    this.ballTrail.forEach(trail => this.scene.remove(trail));
    this.ballTrail = [];
    
    this.inputManager.destroy();
    this.renderer.dispose();
    this.removeAllListeners();
  }
}