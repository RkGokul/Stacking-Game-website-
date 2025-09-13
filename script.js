let scene, camera, renderer;
let blocks = [], score = 0, speed = 0.05;
let movingBlock, direction = 1;
let blockSize = 8, blockHeight = 1;
let baseY = 0;

function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 10, 20);
    renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    let ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    let light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 10, 5).normalize();
    scene.add(light);

    addBaseBlock();
    addMovingBlock();
    animate();

    window.addEventListener("resize", onWindowResize);
    document.addEventListener("keydown", (e) => { if (e.code === "Space") placeBlock(); });
    document.addEventListener("touchstart", () => placeBlock());
}

function addMovingBlock() {
    let lastBlock = blocks[blocks.length - 1];
    let geometry = new THREE.BoxGeometry(blockSize, blockHeight, blockSize);
    let material = new THREE.MeshPhongMaterial({ color: getRandomColor() });
    movingBlock = new THREE.Mesh(geometry, material);
    movingBlock.position.set(-5, lastBlock.position.y + blockHeight, 0);
    scene.add(movingBlock);
}

function animate() {
    requestAnimationFrame(animate);
    if (movingBlock) {
        movingBlock.position.x += speed * direction;
        if (movingBlock.position.x > 5 || movingBlock.position.x < -5) {
            direction *= -1;
        }
    }
    camera.position.y = blocks[blocks.length - 1].position.y + 8;
    camera.lookAt(0, camera.position.y - 8, 0);
    renderer.render(scene, camera);
}

function placeBlock() {
    let lastBlock = blocks[blocks.length - 1];
    let overlap = blockSize - Math.abs(movingBlock.position.x - lastBlock.position.x);

    if (overlap > 0) {
        let excessSize = blockSize - overlap;
        let newBlockSize = overlap;
        
        let newBlock = movingBlock.clone();
        newBlock.scale.x = newBlockSize / blockSize;
        newBlock.position.x = (movingBlock.position.x + lastBlock.position.x) / 2;
        
        scene.add(newBlock);
        blocks.push(newBlock);
        blockSize = newBlockSize; 
        
        score++;
        document.getElementById("score").innerText = "Score: " + score;
        
        if (excessSize > 0) {
            sliceBlock(movingBlock, excessSize, lastBlock);
            scene.remove(movingBlock);
        }
        
        speed = 0.05 + (8 - blockSize) * 0.01; // Adjust speed dynamically based on block size
        addMovingBlock();
    } else {
        alert("Game Over! Score: " + score);
        location.reload();
    }
}
