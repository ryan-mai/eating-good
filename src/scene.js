import * as THREE from 'three';

function createScene() {
    const container = document.getElementById('render-target');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x777777);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 10000);
    camera.position.z = 5;
    let cameraRadius = 4, cameraAzimuth = 0, cameraElevation = 0;
    let isMouseDown = false;
    let prevMouseX = 0, prevMouseY = 0;
    updateCameraPosition();

    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);
 
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial( { color: 0xff0000 } );
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    function animate() {
        mesh.rotation.x += 0.01
        mesh.rotation.y += 0.01

        renderer.render(scene, camera);

    }

    function start() {
        document.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseRelease);
        renderer.setAnimationLoop(animate);
    }

    function stop() {
        document.removeEventListener('mousedown', onMouseDown);
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseRelease);
        renderer.setAnimationLoop(null);
    }

    function onMouseDown(e) {
        // console.log('Mouse Click', e)
        isMouseDown = true;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
    }
    
    function onMouseRelease(e) {
        // console.log('Mouse Released!', e)
        isMouseDown = false;
    }

    function onMouseMove(e) {
        // console.log('Mouse had moved!', e)
        if (isMouseDown) {
            cameraAzimuth += ((e.clientX - prevMouseX) * 0.5);
            cameraElevation += ((e.clientY - prevMouseY) * 0.5);
            cameraElevation = Math.min(90, Math.max(0, cameraElevation));
            updateCameraPosition();
        }
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
    }

    function updateCameraPosition() {
        let rho = cameraRadius;
        const phi = THREE.MathUtils.degToRad(90 - cameraElevation);
        const theta = THREE.MathUtils.degToRad(cameraAzimuth);

        camera.position.x = rho * Math.sin(phi) * Math.cos(theta);
        camera.position.y = rho * Math.cos(phi);
        camera.position.z = rho * Math.sin(phi) * Math.sin(theta);
        camera.lookAt(scene.position);
        console.log(scene.position);
    }
    return {
        start,
        stop,
    }
}
const sceneController = createScene();
sceneController.start();