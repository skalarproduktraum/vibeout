# API Documentation

## GameEngine

The main game engine that controls all game systems and rendering.

### Constructor

```typescript
constructor(container: HTMLElement)
```

Creates a new game engine instance.

**Parameters:**
- `container` - The DOM element where the game will be rendered

### Methods

#### `startGame(): void`

Starts a new game or resumes from pause.

#### `togglePause(): void`

Toggles the game pause state.

#### `resetGame(): void`

Resets the game to initial state with fresh lives and score.

#### `getState(): GameState`

Returns the current game state.

**Returns:**
```typescript
{
  score: number;
  level: number;
  lives: number;
  isRunning: boolean;
  isPaused: boolean;
  gameOver: boolean;
}
```

#### `destroy(): void`

Cleans up resources and removes event listeners.

### Events

The GameEngine emits the following events:

- `scoreUpdate` - When the score changes
- `livesUpdate` - When lives count changes
- `levelUpdate` - When level advances
- `gameOver` - When the game ends
- `brickHit` - When a brick is destroyed
- `ballLost` - When the ball falls below the paddle
- `levelComplete` - When all bricks are destroyed

## PhysicsEngine

Handles collision detection and physics calculations.

### Methods

#### `checkBallPaddleCollision(ball: Ball, paddle: Paddle): boolean`

Checks for collision between ball and paddle.

**Parameters:**
- `ball` - The ball object
- `paddle` - The paddle object

**Returns:** `true` if collision detected

#### `checkBallBrickCollision(ball: Ball, brick: Brick): boolean`

Checks for collision between ball and brick.

**Parameters:**
- `ball` - The ball object
- `brick` - The brick object

**Returns:** `true` if collision detected

#### `checkBallWallCollision(ball: Ball, gameWidth: number, gameHeight: number, gameDepth: number): void`

Handles ball collisions with game boundaries.

#### `applyBallPhysics(ball: Ball, deltaTime: number): void`

Updates ball position based on velocity and time.

#### `resetBallPosition(ball: Ball, paddle: Paddle): void`

Resets ball to starting position on paddle.

## InputManager

Manages keyboard input and user interactions.

### Methods

#### `getInputState(): InputState`

Returns the current input state.

**Returns:**
```typescript
{
  left: boolean;
  right: boolean;
  space: boolean;
}
```

#### `destroy(): void`

Removes event listeners and cleans up resources.

### Events

- `spacePressed` - When space key is pressed
- `pausePressed` - When P key is pressed
- `resetPressed` - When R key is pressed
- `windowBlur` - When window loses focus

## GameObjectFactory

Static factory methods for creating game objects.

### Methods

#### `createPaddle(config: GameConfig): Paddle`

Creates a new paddle object.

#### `createBall(config: GameConfig): Ball`

Creates a new ball object.

#### `createBricks(config: GameConfig): Brick[]`

Creates an array of brick objects arranged in a grid.

#### `createWalls(config: GameConfig): THREE.Mesh[]`

Creates boundary walls for the game area.

## UIManager

Manages the user interface and visual feedback.

### Constructor

```typescript
constructor(gameEngine: GameEngine)
```

**Parameters:**
- `gameEngine` - The game engine instance to control

### Methods

#### `addAnimationStyles(): void`

Adds CSS animation styles to the document.

## EventEmitter

Custom event emitter for decoupled communication.

### Methods

#### `on(event: string, callback: Function): void`

Registers an event listener.

#### `off(event: string, callback: Function): void`

Removes an event listener.

#### `emit(event: string, ...args: any[]): void`

Emits an event with optional data.

#### `removeAllListeners(event?: string): void`

Removes all listeners for a specific event or all events.

## Type Definitions

### GameConfig

```typescript
interface GameConfig {
  width: number;        // Game area width
  height: number;       // Game area height
  depth: number;        // Game area depth
  paddleSpeed: number;  // Paddle movement speed
  ballSpeed: number;    // Ball movement speed
  brickRows: number;    // Number of brick rows
  brickCols: number;    // Number of brick columns
  brickLayers: number;  // Number of brick layers (3D depth)
  lives: number;        // Starting lives count
}
```

### GameState

```typescript
interface GameState {
  score: number;        // Current score
  level: number;        // Current level
  lives: number;        // Remaining lives
  isRunning: boolean;   // Game is active
  isPaused: boolean;    // Game is paused
  gameOver: boolean;    // Game has ended
}
```

### Paddle

```typescript
interface Paddle {
  mesh: THREE.Mesh;     // 3D mesh object
  speed: number;        // Movement speed
  boundaries: {         // Movement boundaries
    left: number;       // X-axis left boundary
    right: number;      // X-axis right boundary
    front: number;      // Z-axis front boundary
    back: number;       // Z-axis back boundary
  };
}
```

### Ball

```typescript
interface Ball {
  mesh: THREE.Mesh;     // 3D mesh object
  velocity: THREE.Vector3; // Current velocity
  speed: number;        // Base speed
  radius: number;       // Ball radius
  directionArrow: THREE.ArrowHelper; // Visual direction indicator
}
```

### Brick

```typescript
interface Brick {
  mesh: THREE.Mesh;     // 3D mesh object
  position: THREE.Vector3; // World position
  destroyed: boolean;   // Destruction state
  points: number;       // Point value
  color: THREE.Color;   // Brick color
}
```

## Error Handling

All classes implement proper error handling:

- Input validation for constructor parameters
- Graceful degradation for missing DOM elements
- Event listener error isolation
- Resource cleanup on destruction

## Performance Notes

- The game uses requestAnimationFrame for smooth 60fps animation
- Three.js objects are reused where possible to minimize garbage collection
- Event listeners are properly cleaned up to prevent memory leaks
- Delta time is used for frame-rate independent physics