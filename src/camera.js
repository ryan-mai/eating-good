import  * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


export function createCamera(container, target = new THREE.Vector3(0, 0, 0), distance = 60) {
    const frumstumSize = 30;
    const aspect = window.innerWidth / window.innerHeight;
    const camera = new THREE.OrthographicCamera(
        (-frumstumSize * aspect) / 2,
        (frumstumSize * aspect) / 2,
        frumstumSize / 2,
        -frumstumSize / 2,
        0.1,
        1000
    );
    const dist = distance;
    camera.position.set(target.x + dist, dist, target.z + dist);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);

    const controls = new OrbitControls(camera, container);
    controls.target.copy(target);
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.panSpeed = 1.0;

    function onWindowResize() {
        const aspect = window.innerWidth / window.innerHeight;
        camera.left = (-frumstumSize * aspect) / 2;
        camera.right = (frumstumSize * aspect) / 2;
        camera.top = frumstumSize / 2;
        camera.bottom = -frumstumSize / 2;
        camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', onWindowResize, false);

    return {
        camera
    }
}