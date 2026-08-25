import * as THREE from 'three';
import { GameState } from './GameState';
import { Player } from './Player';
import { TrackGenerator } from './TrackGenerator';
import { CollisionSystem } from './CollisionSystem';
import { InputManager } from './InputManager';
import { AudioManager } from './AudioManager';
import { UIManager } from '../ui/UIManager';
import { EntityType } from './Entities';

export class Game {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  
  private state: GameState = GameState.MENU;
  
  private player: Player;
  private track: TrackGenerator;
  private collisionSystem: CollisionSystem;
  private inputManager: InputManager;
  private audioManager: AudioManager;
  private uiManager: UIManager;

  private clock: THREE.Clock;
  
  // Game Stats
  private score: number = 0;
  private coins: number = 0;
  private distance: number = 0;
  private baseSpeed: number = 15;
  private currentSpeed: number = 15;
  private maxSpeed: number = 60;
  private bestScore: number = 0;
  
  // Powerups
  private activePowerup: EntityType | null = null;
  private powerupTimer: number = 0;
  private readonly powerupDuration: number = 10;
  private hasShield: boolean = false;

  // Effects
  private particles: THREE.Group;

  constructor() {
    this.initThreeJS();
    
    this.inputManager = new InputManager();
    this.audioManager = new AudioManager();
    this.uiManager = new UIManager();
    
    this.player = new Player();
    this.scene.add(this.player.mesh);
    
    this.track = new TrackGenerator(this.scene);
    this.collisionSystem = new CollisionSystem();
    
    this.clock = new THREE.Clock();
    this.particles = new THREE.Group();
    this.scene.add(this.particles);

    this.loadBestScore();
    this.setupUIBindings();
    
    this.uiManager.updateState(this.state);
    this.uiManager.updateMenuBestScore(this.bestScore);
    
    // Start Loop
    this.animate();
  }

  private initThreeJS() {
    const container = document.getElementById('game-container')!;
    
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
    this.scene.fog = new THREE.Fog(0x87CEEB, 20, 80);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 150);
    // Camera is positioned slightly behind and above the player
    this.camera.position.set(0, 4, 8);
    this.camera.lookAt(0, 2, -10);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.camera.top = 20;
    dirLight.shadow.camera.bottom = -20;
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    this.scene.add(dirLight);

    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  private setupUIBindings() {
    this.uiManager.onPlayClick = () => this.startGame();
    this.uiManager.onPauseClick = () => this.pauseGame();
    this.uiManager.onResumeClick = () => this.resumeGame();
    this.uiManager.onRestartClick = () => this.startGame();
  }

  private loadBestScore() {
    const saved = localStorage.getItem('city_dash_best_score');
    if (saved) {
      this.bestScore = parseFloat(saved);
    }
  }

  private saveBestScore() {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('city_dash_best_score', this.bestScore.toString());
      return true;
    }
    return false;
  }

  private startGame() {
    this.state = GameState.PLAYING;
    this.uiManager.updateState(this.state);
    
    this.score = 0;
    this.coins = 0;
    this.distance = 0;
    this.currentSpeed = this.baseSpeed;
    this.activePowerup = null;
    this.powerupTimer = 0;
    this.hasShield = false;
    this.uiManager.hidePowerup();
    
    this.player.reset();
    this.inputManager.resetFlags();
    
    // Clear and regenerate track
    this.track.chunks.forEach(c => {
      c.entities.forEach(e => c.mesh.remove(e.mesh));
      c.entities = [];
      this.scene.remove(c.mesh);
    });
    this.track.chunks = [];
    this.track = new TrackGenerator(this.scene);
    
    // Force update of world matrices so collision detection doesn't fail on frame 1
    this.scene.updateMatrixWorld(true);
    
    this.audioManager.playMusic();
  }

  private pauseGame() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      this.uiManager.updateState(this.state);
      this.audioManager.stopMusic();
    }
  }

  private resumeGame() {
    if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      this.uiManager.updateState(this.state);
      this.audioManager.playMusic();
      this.clock.getDelta(); // Clear accumulated time
    }
  }

  private gameOver() {
    this.state = GameState.GAME_OVER;
    const isNewBest = this.saveBestScore();
    this.uiManager.updateGameOver(this.score, this.coins, this.bestScore, isNewBest);
    this.uiManager.updateMenuBestScore(this.bestScore);
    this.uiManager.updateState(this.state);
    this.audioManager.stopMusic();
    this.audioManager.playSound('hit');
  }

  private update(dt: number) {
    if (this.state !== GameState.PLAYING) return;

    // Difficulty curve
    // Increase speed slightly over time (less aggressive scaling)
    this.currentSpeed = Math.min(this.maxSpeed, this.baseSpeed + (this.distance * 0.002));
    let speedMultiplier = 1;

    // Powerup Logic
    if (this.activePowerup !== null) {
      this.powerupTimer -= dt;
      this.uiManager.updatePowerupBar(this.powerupTimer / this.powerupDuration);
      
      if (this.powerupTimer <= 0) {
        this.activePowerup = null;
        this.uiManager.hidePowerup();
      } else {
        if (this.activePowerup === EntityType.POWERUP_BOOST) speedMultiplier = 1.5;
        if (this.activePowerup === EntityType.POWERUP_MAGNET) this.applyMagnet();
      }
    }

    const moveDistance = this.currentSpeed * speedMultiplier * dt;
    this.distance += moveDistance;
    
    let scoreMultiplier = this.activePowerup === EntityType.POWERUP_MULTIPLIER ? 2 : 1;
    this.score += moveDistance * 0.1 * scoreMultiplier;

    // Move track chunks towards the player (gives illusion of player moving forward)
    this.track.chunks.forEach(chunk => {
      chunk.mesh.position.z += moveDistance;
      // Force update world matrix so collision detection sees the new positions
      chunk.mesh.updateMatrixWorld(true);
    });

    this.player.update(dt, this.inputManager, this.currentSpeed * speedMultiplier);
    this.track.update(dt, 0); // Player Z is conceptually 0

    // Check collisions
    const result = this.collisionSystem.checkCollisions(this.player, this.track);
    
    if (result.coinsCollected > 0) {
      this.coins += result.coinsCollected;
      this.score += result.coinsCollected * 10 * scoreMultiplier;
      this.audioManager.playSound('coin');
    }

    if (result.powerupCollected !== null) {
      this.activePowerup = result.powerupCollected;
      this.powerupTimer = this.powerupDuration;
      
      let pName = 'UNKNOWN';
      if (this.activePowerup === EntityType.POWERUP_MAGNET) pName = 'MAGNET';
      if (this.activePowerup === EntityType.POWERUP_BOOST) pName = 'SPEED BOOST';
      if (this.activePowerup === EntityType.POWERUP_MULTIPLIER) pName = '2X SCORE';
      if (this.activePowerup === EntityType.POWERUP_SHIELD) {
        pName = 'SHIELD';
        this.hasShield = true;
      }
      
      this.uiManager.showPowerup(pName);
      this.audioManager.playSound('powerup');
    }

    if (result.hitObstacle) {
      if (this.hasShield) {
        // Break shield and continue
        this.hasShield = false;
        this.activePowerup = null;
        this.uiManager.hidePowerup();
        this.audioManager.playSound('hit');
      } else {
        this.gameOver();
      }
    }

    this.uiManager.updateHUD(this.score, this.coins);
    
    // Clear one-shot inputs
    this.inputManager.resetFlags();
  }

  private applyMagnet() {
    const magnetRadius = 15;
    this.track.chunks.forEach(chunk => {
      chunk.entities.forEach(entity => {
        if (entity.isActive && entity.type === EntityType.COIN) {
          // Calculate world position
          const wPos = entity.mesh.position.clone().add(chunk.mesh.position);
          if (wPos.z > -5 && wPos.z < magnetRadius) {
            // Move coin towards player (x-axis)
            const dirX = this.player.mesh.position.x - wPos.x;
            entity.mesh.position.x += dirX * 0.1;
          }
        }
      });
    });
  }

  private onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private animate = () => {
    requestAnimationFrame(this.animate);
    
    const dt = this.clock.getDelta();
    // Cap dt to prevent massive jumps when tab is inactive
    const safeDt = Math.min(dt, 0.1);
    
    this.update(safeDt);
    this.renderer.render(this.scene, this.camera);
  }
}
