import * as THREE from 'three';
import { createCamera } from './camera.js';

export function createScene() {
    const container = document.getElementById('render-target');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x777777);

    const camera = createCamera(container, scene.position);

    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2(0, 0);
    let holeMesh = null, holeRadius = 0.6;
    const consumables = [];
    let score = 0;
    let currentCity = null;

    let meshes = [];
    
    function init(city) {
        scene.clear();
        meshes = [];
        currentCity = city;
        for (let x = 0; x < city.size; x++) {
            const columns = [];
            for (let y = 0; y < city.size; y++) {
                // Grass
                const geometry = new THREE.BoxGeometry(1, 1, 1);
                const material = new THREE.MeshLambertMaterial( { color: 0x00aa00 } );
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.set(x, -0.5, y);
                scene.add(mesh);
                columns.push(mesh);

                // Building
                const tile = city.data[x][y]
                if (tile.building === 'building') {
                    const height = 1 + Math.floor(Math.random() * 4)
                    const buildingGeometry = new THREE.BoxGeometry(1, height, 1);
                    const buildingMaterial = new THREE.MeshLambertMaterial( { color: 0x777777 } );
                    const buildingMesh = new THREE.Mesh(buildingGeometry, buildingMaterial);
                    buildingMesh.position.set(x, height / 2, y);
                    scene.add(buildingMesh);
                    columns.push(buildingMesh);
                }
            }
            meshes.push(columns);
        }
        createLights();
        createHole(city);
        createBuildings(city, Math.max(20, city.size * city.size / 2));
    }

    function createLights() {
        const lights = [
            new THREE.AmbientLight(0xffffff, 0.6),
            new THREE.DirectionalLight(0xffffff, 0.8),
            new THREE.DirectionalLight(0xffffff, 0.6),
            new THREE.DirectionalLight(0xffffff, 0.4),
        ];
        lights[1].target.position.set(0, 0, 0);
        lights[2].target.position.set(0, 0, 0);
        lights[3].target.position.set(0, 0, 0);

        scene.add(...lights);
    }
    
    function createHole(city) {
        if (holeMesh) scene.remove(holeMesh);
        const geometry = new THREE.CircleGeometry(1, 32);
        geometry.rotateX(-Math.PI / 2);
        const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
        holeMesh = new THREE.Mesh(geometry, material);
        holeMesh.position.set(Math.floor(city.size / 2), 0.01, Math.floor(city.size / 2));
        holeMesh.scale.set(holeRadius, holeRadius, holeRadius);
        scene.add(holeMesh);
    }

    function createBuildings(city, numOfBuildings = 30) {
        for (const item of consumables) scene.remove(item.mesh);
        consumables.length = 0;

        for (let i = 0; i < numOfBuildings; i++) {
            const radius = 0.15 + Math.random() * 0.8;
            const x = Math.random() * city.size;
            const z = Math.random() * city.size;
            const y = radius;

            const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
            const geometry = new THREE.SphereGeometry(radius, 12, 12);
            geometry.morphAttributes = geometry.morphAttributes || {};
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(x, y - 0.5 + 0.01, z);
            scene.add(mesh);
            consumables.push({mesh, radius: radius});
        }
    }

    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseNDC.y = ((e.clientY - rect.top) / rect.height) * 2 + 1;
    });

    function updateGame(deltaTime) {
        if (!holeMesh) return;
        if (!currentCity) return;
        raycaster.setFromCamera(mouseNDC, camera.camera);
        const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const collision = new THREE.Vector3();
        const hit = raycaster.ray.intersectPlane(groundPlane, collision);
        if (hit) {
            const x = Math.min(Math.max(0, collision.x), currentCity.size - 0.01);
            const z = Math.min(Math.max(0, collision.z), currentCity.size - 0.01);
            holeMesh.position.set(x, 0.01, z);
        }

        for (let i = consumables.length - 1; i >= 0; i--) {
            const object = consumables[i];
            const dx = object.mesh.position.x - holeMesh.position.x;
            const dz = object.mesh.position.z - holeMesh.position.z;
            const distance = Math.hypot(dx, dz);

            if (distance < Math.max(0.1, holeRadius - object.radius * 0.3)) {
                scene.remove(object.mesh);
                if (object.mesh.geometry) object.mesh.geometry.dispose?.();
                if (object.mesh.material) object.mesh.material.dispose?.();

                holeRadius += object.radius * 0.25;
                holeMesh.scale.set(holeRadius, holeRadius, holeRadius);

                consumables.splice(i, 1);
                score++;

                console.log(score);
            }
        }

        // respawn a few consumables when low
        if (consumables.length < 8) {
            createBuildings(currentCity, 12);
        }
    }
    function render() {
        renderer.render(scene, camera.camera);

    }

    function start() {
        renderer.setAnimationLoop(() => {
            const dt = Math.min(0.05, (renderer.info.render.frame ? 0.016 : 0.016))
            updateGame(0.016);
            render();
        })
    }

    function stop() {
        renderer.setAnimationLoop(null);
    }

    function onMouseDown(e) {
        camera.onMouseDown(e);
    }
    
    function onMouseUp(e) {
        camera.onMouseUp(e);
    }

    function onMouseMove(e) {
        camera.onMouseMove(e);
    }

    container.addEventListener('mousedown', onMouseDown);
    container.addEventListener('mouseup', onMouseUp);
    container.addEventListener('mousemove', onMouseMove);

    return {
        init,
        start,
        stop,
        onMouseUp,
        onMouseDown,
        onMouseMove,
    }
}
const sceneController = createScene();
sceneController.start();