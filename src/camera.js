import  * as THREE from 'three';
export function createCamera(container, target = new THREE.Vector3(0, 0, 0)) {
    const LEFT_MOUSE_BUTTON = 0, MIDDLE_MOUSE_BUTTON = 1, RIGHT_MOUSE_BUTTON = 2;
    const MIN_CAMERA_RADIUS = 10, MAX_CAMERA_RADIUS = 20;
    const MIN_CAMERA_ELEVATION = 30, MAX_CAMERA_ELEVATIION = 90;
    const ROTATION_SENSITIVITY = 0.5, ZOOM_SENSITIVITY = 0.02, PAN_SENSITIVITY = -0.01;
    const Y_AXIS = new THREE.Vector3(0, 1, 0);
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 10000);
    camera.position.z = 5;
    let cameraOrigin = new THREE.Vector3();
    let cameraRadius = (MIN_CAMERA_RADIUS + MAX_CAMERA_RADIUS), cameraAzimuth = 135, cameraElevation = 45;
    let isLeftMouseDown = false, isRightMouseDown = false, isMiddleMouseDown = false;

    let prevMouseX = 0, prevMouseY = 0;

    updateCameraPosition();

    function onMouseDown(e) {
        // console.log('Mouse Click', e)
        if (e.button === LEFT_MOUSE_BUTTON) {
            isLeftMouseDown = true;
        }
        if (e.button === MIDDLE_MOUSE_BUTTON) {
            isMiddleMouseDown = true;
        }
        if (e.button === RIGHT_MOUSE_BUTTON) {
            isRightMouseDown = true;
        }
        
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
    }
    
    function onMouseUp(e) {
        // console.log('Mouse Released!', e)
        if (e.button === LEFT_MOUSE_BUTTON) {
            isLeftMouseDown = false;
        }
        if (e.button === MIDDLE_MOUSE_BUTTON) {
            isMiddleMouseDown = false;
        }
        if (e.button === RIGHT_MOUSE_BUTTON) {
            isRightMouseDown = false;
        }
    }

    function onMouseMove(e) {
        // Movement
        const deltaX = (e.clientX - prevMouseX);
        const deltaY = (e.clientY - prevMouseY);

        if (isLeftMouseDown && !isMiddleMouseDown && !isRightMouseDown) {
            cameraAzimuth += (deltaX * ROTATION_SENSITIVITY);
            cameraElevation += (deltaY * ROTATION_SENSITIVITY);
            cameraElevation = Math.min(MAX_CAMERA_ELEVATIION, Math.max(MIN_CAMERA_ELEVATION, cameraElevation));
            updateCameraPosition();
        }

        // Panning
        if (isMiddleMouseDown && !isLeftMouseDown && !isRightMouseDown) {
            const forward = new THREE.Vector3(0, 1, 0).applyAxisAngle(Y_AXIS, cameraAzimuth * cameraRadius / 180) 
            camera.getWorldDirection(forward).normalize();         
            const left = new THREE.Vector3(1, 0, 0).crossVectors(camera.up, forward).normalize();          
            cameraOrigin.add(forward.clone().multiplyScalar(PAN_SENSITIVITY * deltaY));
            cameraOrigin.add(left.clone().multiplyScalar(PAN_SENSITIVITY * deltaX));
            updateCameraPosition();

        }

        // Zoom
        if (isRightMouseDown && !isLeftMouseDown && !isMiddleMouseDown) {
            cameraRadius += deltaY * ZOOM_SENSITIVITY;
            cameraRadius = Math.min(MAX_CAMERA_RADIUS, Math.max(MIN_CAMERA_RADIUS, cameraRadius));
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
        camera.position.add(cameraOrigin);
        camera.lookAt(cameraOrigin);
        // console.log(target);

        
    }

    return {
        camera,
        onMouseDown,
        onMouseMove,
        onMouseUp,
    }
}