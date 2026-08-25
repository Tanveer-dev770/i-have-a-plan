import * as THREE from 'three';

export const EntityType = {
  OBSTACLE_LOW: 'OBSTACLE_LOW',
  OBSTACLE_HIGH: 'OBSTACLE_HIGH',
  OBSTACLE_FULL: 'OBSTACLE_FULL',
  COIN: 'COIN',
  POWERUP_MAGNET: 'POWERUP_MAGNET',
  POWERUP_SHIELD: 'POWERUP_SHIELD',
  POWERUP_BOOST: 'POWERUP_BOOST',
  POWERUP_MULTIPLIER: 'POWERUP_MULTIPLIER'
} as const;

export type EntityType = typeof EntityType[keyof typeof EntityType];

export class Entity {
  public mesh: THREE.Group;
  public type: EntityType;
  public isActive: boolean = true;
  
  // Logic properties
  private innerMesh: THREE.Mesh;
  private time: number = 0;

  constructor(type: EntityType) {
    this.type = type;
    this.mesh = new THREE.Group();
    
    // Setup mesh based on type
    let geometry: THREE.BufferGeometry;
    let material: THREE.Material;

    switch (type) {
      case EntityType.OBSTACLE_LOW:
        geometry = new THREE.BoxGeometry(2.4, 0.8, 1);
        material = new THREE.MeshStandardMaterial({ color: 0xff8800 });
        this.innerMesh = new THREE.Mesh(geometry, material);
        this.innerMesh.position.y = 0.4;
        break;
      case EntityType.OBSTACLE_HIGH:
        // A barrier with space underneath
        geometry = new THREE.BoxGeometry(2.4, 1.5, 1);
        material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
        this.innerMesh = new THREE.Mesh(geometry, material);
        this.innerMesh.position.y = 1.8; // High up
        
        // Add supports
        const suppGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.8);
        const suppMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
        const suppL = new THREE.Mesh(suppGeo, suppMat);
        suppL.position.set(-1, 0.9, 0);
        const suppR = new THREE.Mesh(suppGeo, suppMat);
        suppR.position.set(1, 0.9, 0);
        this.mesh.add(suppL, suppR);
        break;
      case EntityType.OBSTACLE_FULL:
        geometry = new THREE.BoxGeometry(2.4, 3, 2);
        material = new THREE.MeshStandardMaterial({ color: 0x4444aa });
        this.innerMesh = new THREE.Mesh(geometry, material);
        this.innerMesh.position.y = 1.5;
        break;
      case EntityType.COIN:
        geometry = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
        material = new THREE.MeshStandardMaterial({ 
          color: 0xffd700, 
          metalness: 0.8, 
          roughness: 0.2,
          emissive: 0x665500
        });
        this.innerMesh = new THREE.Mesh(geometry, material);
        this.innerMesh.rotation.x = Math.PI / 2;
        this.innerMesh.position.y = 0.6;
        break;
      case EntityType.POWERUP_MAGNET:
        geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
        material = new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0x550055 });
        this.innerMesh = new THREE.Mesh(geometry, material);
        this.innerMesh.position.y = 0.8;
        break;
      default:
        geometry = new THREE.BoxGeometry(1, 1, 1);
        material = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.innerMesh = new THREE.Mesh(geometry, material);
        break;
    }

    this.innerMesh.castShadow = true;
    this.innerMesh.receiveShadow = true;
    this.mesh.add(this.innerMesh);
  }

  public update(dt: number) {
    if (!this.isActive) return;
    this.time += dt;

    if (this.type === EntityType.COIN) {
      this.innerMesh.rotation.z += 3 * dt;
      this.innerMesh.position.y = 0.6 + Math.sin(this.time * 5) * 0.2;
    } else if (this.type === EntityType.POWERUP_MAGNET) {
      this.innerMesh.rotation.x += 2 * dt;
      this.innerMesh.rotation.y += 2 * dt;
      this.innerMesh.position.y = 0.8 + Math.sin(this.time * 3) * 0.2;
    }
  }

  public getBoundingBox(): THREE.Box3 {
    // Generate an accurate bounding box based on world position
    const box = new THREE.Box3().setFromObject(this.innerMesh);
    // Expand a bit to be forgiving for coins
    if (this.type === EntityType.COIN) {
      box.expandByScalar(0.5);
    } else if (this.type === EntityType.OBSTACLE_HIGH) {
       // Reduce high obstacle box so sliding definitely works
       box.min.y += 0.2;
    }
    return box;
  }
}
