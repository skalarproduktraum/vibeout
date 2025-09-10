import * as THREE from 'three';
import { Paddle, Ball, Brick, GameConfig, BrickType, LevelConfig } from '../types/game';

export class GameObjectFactory {
  static createPaddle(config: GameConfig): Paddle {
    const geometry = new THREE.BoxGeometry(2, 0.2, 1);
    const material = new THREE.MeshPhongMaterial({ 
      color: 0x00ffff,
      emissive: 0x003333,
      shininess: 100 
    });
    const mesh = new THREE.Mesh(geometry, material);
    
    mesh.position.set(0, -config.height / 2 + 1, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    return {
      mesh,
      speed: config.paddleSpeed,
      boundaries: {
        left: -config.width / 2 + 1,
        right: config.width / 2 - 1,
        front: -config.depth / 2 + 1,
        back: config.depth / 2 - 1
      }
    };
  }

  static createBall(config: GameConfig): Ball {
    const geometry = new THREE.SphereGeometry(0.2, 16, 16);
    const material = new THREE.MeshPhongMaterial({ 
      color: 0x00ffff,
      emissive: 0x006666,
      shininess: 100 
    });
    const mesh = new THREE.Mesh(geometry, material);
    
    mesh.position.set(0, -config.height / 2 + 2, 0);
    mesh.castShadow = true;
    
    // Create directional arrow
    const direction = new THREE.Vector3(0, 1, 0);
    const origin = new THREE.Vector3(0, 0, 0);
    const length = 0.6;
    const arrowColor = 0xff00ff;
    const directionArrow = new THREE.ArrowHelper(direction, origin, length, arrowColor, length * 0.3, length * 0.2);
    
    return {
      mesh,
      velocity: new THREE.Vector3(0, config.ballSpeed, 0),
      speed: config.ballSpeed,
      radius: 0.2,
      directionArrow
    };
  }

  static createBricks(config: GameConfig): Brick[] {
    const bricks: Brick[] = [];
    const brickWidth = (config.width - 2) / config.brickCols;
    const brickHeight = 0.5;
    const brickDepth = (config.depth - 2) / config.brickLayers;
    
    const colors = [
      new THREE.Color(0xff0080), // Hot Pink
      new THREE.Color(0x00ffff), // Cyan
      new THREE.Color(0xff00ff), // Magenta
      new THREE.Color(0x80ff00), // Electric Lime
      new THREE.Color(0x0080ff), // Electric Blue
      new THREE.Color(0xff8000), // Electric Orange
      new THREE.Color(0x8000ff), // Electric Purple
      new THREE.Color(0x666666), // Dark Gray (for indestructible)
    ];

    for (let layer = 0; layer < config.brickLayers; layer++) {
      for (let row = 0; row < config.brickRows; row++) {
        for (let col = 0; col < config.brickCols; col++) {
          const geometry = new THREE.BoxGeometry(brickWidth - 0.1, brickHeight, brickDepth - 0.1);
          
          // Use different colors for different layers and rows
          const colorIndex = (layer * config.brickRows + row) % (colors.length - 1); // Exclude gray
          const brickColor = colors[colorIndex];
          const material = new THREE.MeshPhongMaterial({ 
            color: brickColor,
            emissive: brickColor.clone().multiplyScalar(0.3),
            shininess: 100 
          });
          const mesh = new THREE.Mesh(geometry, material);
          
          const x = -config.width / 2 + brickWidth / 2 + col * brickWidth + 1;
          const y = config.height / 2 - 2 - row * (brickHeight + 0.2);
          const z = -config.depth / 2 + brickDepth / 2 + layer * brickDepth + 1;
          
          mesh.position.set(x, y, z);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          
          // Points based on layer depth and row height
          const points = (config.brickRows - row) * 10 + layer * 25;
          
          bricks.push({
            mesh,
            position: new THREE.Vector3(x, y, z),
            destroyed: false,
            points,
            color: colors[colorIndex].clone(),
            type: BrickType.NORMAL
          });
        }
      }
    }
    
    return bricks;
  }

  static createBricksFromLevel(config: GameConfig, levelConfig: LevelConfig): Brick[] {
    const bricks: Brick[] = [];
    const brickWidth = (config.width - 2) / config.brickCols;
    const brickHeight = 0.5;
    const brickDepth = (config.depth - 2) / levelConfig.brickLayout.length;
    
    const colors = [
      new THREE.Color(0xff0080), // Hot Pink
      new THREE.Color(0x00ffff), // Cyan
      new THREE.Color(0xff00ff), // Magenta
      new THREE.Color(0x80ff00), // Electric Lime
      new THREE.Color(0x0080ff), // Electric Blue
      new THREE.Color(0xff8000), // Electric Orange
      new THREE.Color(0x8000ff), // Electric Purple
      new THREE.Color(0x333333), // Dark gray (for indestructible)
    ];

    for (let layer = 0; layer < levelConfig.brickLayout.length; layer++) {
      const layerLayout = levelConfig.brickLayout[layer];
      for (let row = 0; row < layerLayout.length; row++) {
        const rowLayout = layerLayout[row];
        for (let col = 0; col < rowLayout.length; col++) {
          const brickConfig = rowLayout[col];
          
          const geometry = new THREE.BoxGeometry(brickWidth - 0.1, brickHeight, brickDepth - 0.1);
          
          // Different material for indestructible blocks
          const brickColor = colors[brickConfig.colorIndex];
          const material = brickConfig.type === BrickType.INDESTRUCTIBLE 
            ? new THREE.MeshPhongMaterial({ 
                color: brickColor,
                emissive: brickColor.clone().multiplyScalar(0.1),
                shininess: 150
              })
            : new THREE.MeshPhongMaterial({ 
                color: brickColor,
                emissive: brickColor.clone().multiplyScalar(0.3),
                shininess: 100 
              });
          
          const mesh = new THREE.Mesh(geometry, material);
          
          const x = -config.width / 2 + brickWidth / 2 + col * brickWidth + 1;
          const y = config.height / 2 - 2 - row * (brickHeight + 0.2);
          const z = -config.depth / 2 + brickDepth / 2 + layer * brickDepth + 1;
          
          mesh.position.set(x, y, z);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          
          bricks.push({
            mesh,
            position: new THREE.Vector3(x, y, z),
            destroyed: false,
            points: brickConfig.points,
            color: colors[brickConfig.colorIndex].clone(),
            type: brickConfig.type
          });
        }
      }
    }
    
    return bricks;
  }

  static createWalls(config: GameConfig): THREE.Mesh[] {
    const walls: THREE.Mesh[] = [];
    const wallMaterial = new THREE.MeshPhongMaterial({ 
      color: 0x00ffff,
      emissive: 0x002222,
      transparent: true,
      opacity: 0.2 
    });
    
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, config.height, config.depth),
      wallMaterial
    );
    leftWall.position.set(-config.width / 2, 0, 0);
    leftWall.receiveShadow = true;
    walls.push(leftWall);
    
    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, config.height, config.depth),
      wallMaterial
    );
    rightWall.position.set(config.width / 2, 0, 0);
    rightWall.receiveShadow = true;
    walls.push(rightWall);
    
    const topWall = new THREE.Mesh(
      new THREE.BoxGeometry(config.width, 0.2, config.depth),
      wallMaterial
    );
    topWall.position.set(0, config.height / 2, 0);
    topWall.receiveShadow = true;
    walls.push(topWall);
    
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(config.width, config.height, 0.2),
      wallMaterial
    );
    backWall.position.set(0, 0, -config.depth / 2);
    backWall.receiveShadow = true;
    walls.push(backWall);
    
    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(config.width, config.height, 0.2),
      wallMaterial
    );
    frontWall.position.set(0, 0, config.depth / 2);
    frontWall.receiveShadow = true;
    walls.push(frontWall);
    
    return walls;
  }
}