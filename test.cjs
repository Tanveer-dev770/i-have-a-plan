const THREE = require('three');

const scene = new THREE.Scene();

const chunkMesh = new THREE.Group();
chunkMesh.position.z = -80;
scene.add(chunkMesh);

const obsMesh = new THREE.Group();
obsMesh.position.set(0, 0, -10);
chunkMesh.add(obsMesh);

const geometry = new THREE.BoxGeometry(2.4, 0.8, 1);
const innerMesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
innerMesh.position.y = 0.4;
obsMesh.add(innerMesh);

// Before update
let box1 = new THREE.Box3().setFromObject(innerMesh);
console.log("Before update:", box1);

// Update scene
scene.updateMatrixWorld(true);

// After update
let box2 = new THREE.Box3().setFromObject(innerMesh);
console.log("After update:", box2);

const playerBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.2), new THREE.MeshBasicMaterial());
playerBody.position.y = 1.0;
scene.add(playerBody);

scene.updateMatrixWorld(true);

let playerBox = new THREE.Box3().setFromObject(playerBody);
console.log("Player box:", playerBox);

console.log("Intersects:", playerBox.intersectsBox(box2));
