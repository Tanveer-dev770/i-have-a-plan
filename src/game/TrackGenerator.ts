import * as THREE from 'three';
import { Entity, EntityType } from './Entities';

export class TrackChunk {
  public mesh: THREE.Group;
  public entities: Entity[] = [];
  public zOffset: number;

  constructor(zOffset: number) {
    this.zOffset = zOffset;
    this.mesh = new THREE.Group();
    this.mesh.position.z = zOffset;

    // Create Floor
    const floorGeo = new THREE.PlaneGeometry(15, 40);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.mesh.add(floor);

    // Create Lane Markers
    const markerGeo = new THREE.PlaneGeometry(0.2, 4);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let z = -15; z < 20; z += 8) {
      const ml = new THREE.Mesh(markerGeo, markerMat);
      ml.rotation.x = -Math.PI / 2;
      ml.position.set(-1.25, 0.01, z);
      this.mesh.add(ml);

      const mr = new THREE.Mesh(markerGeo, markerMat);
      mr.rotation.x = -Math.PI / 2;
      mr.position.set(1.25, 0.01, z);
      this.mesh.add(mr);
    }

    // Buildings on the sides
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x222233 });
    for (let i = 0; i < 2; i++) {
      const bldgGeo = new THREE.BoxGeometry(4, 10 + Math.random() * 20, 10);
      
      const bldgL = new THREE.Mesh(bldgGeo, bldgMat);
      bldgL.position.set(-10, bldgGeo.parameters.height / 2, (Math.random() - 0.5) * 20);
      bldgL.castShadow = true;
      this.mesh.add(bldgL);

      const bldgR = new THREE.Mesh(bldgGeo, bldgMat);
      bldgR.position.set(10, bldgGeo.parameters.height / 2, (Math.random() - 0.5) * 20);
      bldgR.castShadow = true;
      this.mesh.add(bldgR);
    }
  }

  public generateEntities() {
    // Clear existing entities
    this.entities.forEach(e => this.mesh.remove(e.mesh));
    this.entities = [];

    // Simple procedural generation
    const lanes = [-2.5, 0, 2.5];
    const zPositions = [-10, 0, 10];

    zPositions.forEach(z => {
      // Chance to spawn an obstacle row (lowered for easier gameplay)
      if (Math.random() > 0.7) {
        // Leave at least one lane open
        const emptyLane = Math.floor(Math.random() * 3);
        
        for (let i = 0; i < 3; i++) {
          if (i === emptyLane) {
            // Spawn coins in the empty lane
            if (Math.random() > 0.3) {
              const coin = new Entity(EntityType.COIN);
              coin.mesh.position.set(lanes[i], 0, z);
              this.entities.push(coin);
              this.mesh.add(coin.mesh);
            }
          } else {
            // Spawn obstacle
            const obsType = Math.random() > 0.5 ? EntityType.OBSTACLE_LOW : (Math.random() > 0.5 ? EntityType.OBSTACLE_HIGH : EntityType.OBSTACLE_FULL);
            const obs = new Entity(obsType);
            obs.mesh.position.set(lanes[i], 0, z);
            this.entities.push(obs);
            this.mesh.add(obs.mesh);
          }
        }
      } else {
        // Just coins or powerups
        if (Math.random() > 0.8) {
          const powerup = new Entity(EntityType.POWERUP_MAGNET);
          powerup.mesh.position.set(lanes[Math.floor(Math.random() * 3)], 0, z);
          this.entities.push(powerup);
          this.mesh.add(powerup.mesh);
        } else {
          // Line of coins
          const lane = lanes[Math.floor(Math.random() * 3)];
          for (let c = -2; c <= 2; c++) {
            const coin = new Entity(EntityType.COIN);
            coin.mesh.position.set(lane, 0, z + c * 2);
            this.entities.push(coin);
            this.mesh.add(coin.mesh);
          }
        }
      }
    });
  }

  public update(dt: number) {
    this.entities.forEach(e => e.update(dt));
  }
}

export class TrackGenerator {
  public chunks: TrackChunk[] = [];
  private readonly numChunks = 5;
  private readonly chunkLength = 40;

  constructor(scene: THREE.Scene) {
    for (let i = 0; i < this.numChunks; i++) {
      // Spawn chunks ahead of the player (starts at z=0 and goes negative)
      const chunk = new TrackChunk(-i * this.chunkLength);
      // Don't put obstacles on the very first chunk so player has time to react
      if (i > 1) {
        chunk.generateEntities();
      }
      this.chunks.push(chunk);
      scene.add(chunk.mesh);
    }
  }

  public update(dt: number, playerZ: number) {
    this.chunks.forEach(chunk => {
      chunk.update(dt);

      // If chunk is completely behind player, move it to the front
      if (chunk.mesh.position.z > playerZ + this.chunkLength) {
        chunk.mesh.position.z -= this.numChunks * this.chunkLength;
        chunk.generateEntities();
        chunk.mesh.updateMatrixWorld(true);
      }
    });
  }
}
