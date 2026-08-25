import { Player } from './Player';
import { TrackGenerator } from './TrackGenerator';
import { EntityType } from './Entities';

export interface CollisionResult {
  hitObstacle: boolean;
  coinsCollected: number;
  powerupCollected: EntityType | null;
}

export class CollisionSystem {
  public checkCollisions(player: Player, track: TrackGenerator): CollisionResult {
    const playerBox = player.getBoundingBox();
    
    let hitObstacle = false;
    let coinsCollected = 0;
    let powerupCollected: EntityType | null = null;

    for (const chunk of track.chunks) {
      for (const entity of chunk.entities) {
        if (!entity.isActive) continue;

        const entityBox = entity.getBoundingBox();

        if (playerBox.intersectsBox(entityBox)) {
          if (entity.type === EntityType.COIN) {
            entity.isActive = false;
            chunk.mesh.remove(entity.mesh);
            coinsCollected++;
          } else if (entity.type === EntityType.POWERUP_MAGNET || 
                     entity.type === EntityType.POWERUP_BOOST || 
                     entity.type === EntityType.POWERUP_SHIELD || 
                     entity.type === EntityType.POWERUP_MULTIPLIER) {
            entity.isActive = false;
            chunk.mesh.remove(entity.mesh);
            powerupCollected = entity.type;
          } else {
            // It's an obstacle
            hitObstacle = true;
          }
        }
      }
    }

    return {
      hitObstacle,
      coinsCollected,
      powerupCollected
    };
  }
}
