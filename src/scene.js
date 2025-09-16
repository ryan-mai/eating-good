import * as THREE from 'three';

function createScene() {
    const container = document.getElementById( 'render-target' );
    const scene = new THREE.Scene();
    scene.background = new THREE.Color( 0x777777 );

    const camera = new THREE.PerspectiveCamera( 60, window.innerWidth / window.innerHeight, 0.1, 10000 );
    camera.position.z = 5;
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize( window.innerWidth, window.innerHeight );
    container.appendChild( renderer.domElement );
 
    const geometry = new THREE.BoxGeometry( 1, 1, 1 );
    const material = new THREE.MeshBasicMaterial( { color: 0xff0000 } );
    const mesh = new THREE.Mesh( geometry, material );
    scene.add( mesh );
    function animate() {
        mesh.rotation.x += 0.01
        mesh.rotation.y += 0.01
        renderer.render( scene, camera );

    }

    function start() {
        renderer.setAnimationLoop( animate );
    }

    function stop() {
        renderer.setAnimationLoop( null );
    }

    function onMouseDown() {
        console.log('Mouse Click')
    }
    
    function onMouseRelease() {
        console.log('Mouse Released!')
    }

    return {
        start,
        stop,
    }
}
const sceneController = createScene();
sceneController.start();