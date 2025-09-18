import * as THREE from 'three';
import { createCamera } from './camera.js';

function createScene() {
    const container = document.getElementById('render-target');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x777777);

    const camera = createCamera(container, scene.position);

    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);
 
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial( { color: 0xff0000 } );
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    function animate() {
        renderer.render(scene, camera.camera);

    }

    function start() {
        renderer.setAnimationLoop(animate);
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
        start,
        stop,
        onMouseUp,
        onMouseDown,
        onMouseMove,
    }
}
const sceneController = createScene();
sceneController.start();