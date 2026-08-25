import * as THREE from 'three';
import { InputManager } from './InputManager';

export class Player {
  public mesh: THREE.Group;
  
  // 0 = center, -1 = left, 1 = right
  private currentLane: number = 0;
  private targetX: number = 0;
  private readonly laneWidth: number = 2.5;

  // Movement physics
  private yVelocity: number = 0;
  private readonly gravity: number = -40;
  private readonly jumpForce: number = 15;
  private isJumping: boolean = false;
  private isSliding: boolean = false;
  private slideTimer: number = 0;
  private readonly slideDuration: number = 0.8;
  
  private baseHeight: number = 1.5;

  // Body parts for simple procedural animation
  private bodyMesh: THREE.Mesh;
  private runTime: number = 0;
  private lookTimer: number = 0;
  private currentLookRotation: number = 0;
  private targetLookRotation: number = 0;

  // Text Sprite
  private textSprite: THREE.Sprite;
  private textTime: number = 0;

  constructor() {
    this.mesh = new THREE.Group();
    
    // Create player character using the image as a texture
    const textureLoader = new THREE.TextureLoader();
    const playerTexture = textureLoader.load('./player.png');
    
    // Create a flattened box (cardboard cutout style)
    const bodyGeometry = new THREE.BoxGeometry(1.2, 3.0, 0.2);
    
    const sideMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x222222,
      roughness: 0.7,
      metalness: 0.1
    });
    
    const frontMaterial = new THREE.MeshStandardMaterial({ 
      map: playerTexture,
      roughness: 0.7,
      metalness: 0.1,
      transparent: true,
      alphaTest: 0.1
    });
    
    // Right, Left, Top, Bottom, Front, Back
    const materials = [
      sideMaterial,
      sideMaterial,
      sideMaterial,
      sideMaterial,
      frontMaterial,
      frontMaterial
    ];
    
    this.bodyMesh = new THREE.Mesh(bodyGeometry, materials);
    this.bodyMesh.position.y = this.baseHeight;
    this.bodyMesh.castShadow = true;
    this.bodyMesh.receiveShadow = true;
    
    this.mesh.add(this.bodyMesh);

    // Add jumping text sprite
    this.textSprite = this.createTextSprite("i have a plan");
    this.textSprite.position.set(0, 4.0, 2.0); // Behind the player (closer to camera)
    this.mesh.add(this.textSprite);
  }

  private createTextSprite(text: string): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (context) {
      context.font = 'bold 54px Arial';
      context.fillStyle = '#ffeb3b';
      context.strokeStyle = 'black';
      context.lineWidth = 6;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.strokeText(text, 256, 64);
      context.fillText(text, 256, 64);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(6, 1.5, 1);
    return sprite;
  }

  public update(dt: number, input: InputManager, speed: number) {
    // Handle Lane Changing
    if (input.leftPressed && this.currentLane > -1) {
      this.currentLane--;
    } else if (input.rightPressed && this.currentLane < 1) {
      this.currentLane++;
    }

    // Set target X based on lane
    this.targetX = this.currentLane * this.laneWidth;
    
    // Smooth lane transition
    this.mesh.position.x += (this.targetX - this.mesh.position.x) * 15 * dt;

    // Handle Jump
    if (input.jumpPressed && !this.isJumping && !this.isSliding) {
      this.isJumping = true;
      this.yVelocity = this.jumpForce;
    }

    // Handle Slide
    if (input.slidePressed && !this.isSliding && !this.isJumping) {
      this.isSliding = true;
      this.slideTimer = this.slideDuration;
      // Shrink body height
      this.bodyMesh.scale.y = 0.5;
      this.bodyMesh.position.y = this.baseHeight * 0.5;
    }

    // Apply gravity and jumping
    if (this.isJumping) {
      this.yVelocity += this.gravity * dt;
      this.mesh.position.y += this.yVelocity * dt;

      if (this.mesh.position.y <= 0) {
        this.mesh.position.y = 0;
        this.isJumping = false;
        this.yVelocity = 0;
      }
    }

    // Update Slide
    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
        // Restore body height
        this.bodyMesh.scale.y = 1.0;
        this.bodyMesh.position.y = this.baseHeight;
      }
    }

    // Handle random looking around
    this.lookTimer -= dt;
    if (this.lookTimer <= 0) {
      this.lookTimer = 1.5 + Math.random() * 3.0; // Every 1.5 to 4.5 seconds
      
      const rand = Math.random();
      if (rand < 0.15) {
        this.targetLookRotation = Math.PI; // Look back
      } else if (rand < 0.35) {
        this.targetLookRotation = Math.PI / 4; // Look right
      } else if (rand < 0.55) {
        this.targetLookRotation = -Math.PI / 4; // Look left
      } else {
        this.targetLookRotation = 0; // Look forward
      }
    }
    
    // Smoothly interpolate look rotation
    this.currentLookRotation += (this.targetLookRotation - this.currentLookRotation) * 10 * dt;

    // Simple running animation (bobbing)
    if (!this.isJumping && !this.isSliding) {
      this.runTime += dt * speed * 0.2;
      this.bodyMesh.position.y = this.baseHeight + Math.abs(Math.sin(this.runTime)) * 0.2;
      
      // Slight rotation for running effect + looking
      this.bodyMesh.rotation.z = Math.sin(this.runTime) * 0.1;
      this.bodyMesh.rotation.y = this.currentLookRotation + Math.sin(this.runTime * 0.5) * 0.1;
    } else {
      // Keep looking rotation even when jumping/sliding
      this.bodyMesh.rotation.z = 0;
      this.bodyMesh.rotation.y = this.currentLookRotation;
    }

    // Animate the text jumping
    this.textTime += dt * 8; // Adjust speed of text jumping
    this.textSprite.position.y = 4.0 + Math.abs(Math.sin(this.textTime)) * 0.8;
  }

  public reset() {
    this.currentLane = 0;
    this.targetX = 0;
    this.mesh.position.set(0, 0, 0);
    this.isJumping = false;
    this.isSliding = false;
    this.yVelocity = 0;
    this.bodyMesh.scale.y = 1.0;
    this.bodyMesh.position.y = this.baseHeight;
  }

  // Gets Axis-Aligned Bounding Box for collision detection
  public getBoundingBox(): THREE.Box3 {
    return new THREE.Box3().setFromObject(this.bodyMesh);
  }
}
