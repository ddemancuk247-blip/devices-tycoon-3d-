/* NexTech: Hardware Tycoon - Game Engine & 3D Manager */

// 1. Ігровий стан
const GameState = {
    cash: 2500000,
    monthlyProfit: 45000,
    fans: 12500,
    speed: 1,
    date: new Date(2026, 9, 15),
    
    // Поточна конфігурація смартфона
    currentPhone: {
        chassis: 'titanium',
        soc: 'flagship',
        camera: 'triple_pro',
        battery: '5000mah',
        cost: 385,
        weight: 198,
        thickness: 7.8,
        score: 1420000
    }
};

// 2. Каталог доступних компонентів
const PartsDB = {
    chassis: [
        { id: 'titanium', name: 'Титановий Grade 5', cost: 120, weight: 65, thick: 7.8 },
        { id: 'aluminum', name: 'Авіаційний Алюміній', cost: 65, weight: 58, thick: 7.6 },
        { id: 'ceramic', name: 'Нано-Кераміка', cost: 140, weight: 82, thick: 8.1 }
    ],
    soc: [
        { id: 'flagship', name: 'Quantum Bionic X1 (3нм)', cost: 160, score: 1420000 },
        { id: 'midrange', name: 'SnapMatrix 870 (5нм)', cost: 85, score: 980000 }
    ],
    camera: [
        { id: 'triple_pro', name: 'Triple Matrix 200MP + OIS', cost: 95, thick: 1.8 },
        { id: 'dual', name: 'Dual Core 50MP Wide', cost: 45, thick: 1.1 }
    ],
    battery: [
        { id: '5000mah', name: '5000 мА·год Li-Po + 100W', cost: 40, weight: 72, thick: 4.2 },
        { id: '4000mah', name: '4000 мА·год Slim + 65W', cost: 28, weight: 55, thick: 3.5 }
    ]
};

// 3. Three.js Сцена для Конструктора Смартфона
let builderScene, builderCamera, builderRenderer, builderControls;
let phoneGroup = new THREE.Group();
const gltfLoader = new THREE.GLTFLoader();
const loadedModels = {};

// Шляхи до згенерованих GLB моделей (покладіть їх у папку models/)
const MODEL_PATHS = {
    chassis: 'models/chassis.glb',
    camera: 'models/camera.glb',
    motherboard: 'models/motherboard.glb',
    battery: 'models/battery.glb'
};

function initBuilder3D() {
    const container = document.getElementById('builder-3d-canvas');
    if (!container) return;

    builderScene = new THREE.Scene();
    builderScene.background = new THREE.Color(0x0c1017);

    builderCamera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    builderCamera.position.set(0, 0, 5);

    builderRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    builderRenderer.setSize(container.clientWidth, container.clientHeight);
    builderRenderer.setPixelRatio(window.devicePixelRatio);
    builderRenderer.shadowMap.enabled = true;
    container.appendChild(builderRenderer.domElement);

    builderControls = new THREE.OrbitControls(builderCamera, builderRenderer.domElement);
    builderControls.enableDamping = true;

    // Студійне PBR освітлення
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    builderScene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(5, 5, 5);
    builderScene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    rimLight.position.set(-5, -2, -3);
    builderScene.add(rimLight);

    builderScene.add(phoneGroup);

    // Спроба завантажити справжні моделі GLB або створення процедурного концепту
    loadGLBOrFallback('chassis', MODEL_PATHS.chassis, new THREE.Vector3(0, 0, 0));
    loadGLBOrFallback('camera', MODEL_PATHS.camera, new THREE.Vector3(0.4, 0.7, 0.08));
    loadGLBOrFallback('motherboard', MODEL_PATHS.motherboard, new THREE.Vector3(0, 0.3, 0.02));
    loadGLBOrFallback('battery', MODEL_PATHS.battery, new THREE.Vector3(0, -0.4, 0.02));

    animateBuilder();
}

function loadGLBOrFallback(key, path, defaultPos) {
    gltfLoader.load(
        path,
        (gltf) => {
            const model = gltf.scene;
            model.position.copy(defaultPos);
            loadedModels[key] = model;
            phoneGroup.add(model);
        },
        undefined,
        (err) => {
            console.warn(`Файл ${path} не знайдено в папці models/. Використовуємо процедурний блок.`);
            // Створення запасного геометричного блоку, якщо GLB ще не завантажили в папку
            const geom = key === 'chassis' ? new THREE.BoxGeometry(1.2, 2.5, 0.12) : new THREE.BoxGeometry(0.5, 0.5, 0.06);
            const mat = new THREE.MeshStandardMaterial({ 
                color: key === 'chassis' ? 0x22262d : 0x0284c7, 
                metalness: 0.8, 
                roughness: 0.3 
            });
            const mesh = new THREE.Mesh(geom, mat);
            mesh.position.copy(defaultPos);
            loadedModels[key] = mesh;
            phoneGroup.add(mesh);
        }
    );
}

function animateBuilder() {
    requestAnimationFrame(animateBuilder);
    if (builderControls) builderControls.update();
    if (phoneGroup && !document.getElementById('exploded-view-chk').checked) {
        phoneGroup.rotation.y += 0.003; // плавний повільний оберт
    }
    if (builderRenderer && builderScene && builderCamera) {
        builderRenderer.render(builderScene, builderCamera);
    }
}

// 4. Логіка Exploded View (вибухової схеми)
document.getElementById('exploded-view-chk')?.addEventListener('change', (e) => {
    const exploded = e.target.checked;
    if (exploded) {
        if (loadedModels.camera) loadedModels.camera.position.z = 0.8;
        if (loadedModels.motherboard) loadedModels.motherboard.position.z = 0.3;
        if (loadedModels.battery) loadedModels.battery.position.z = -0.4;
        if (loadedModels.chassis) loadedModels.chassis.position.z = 0.0;
    } else {
        if (loadedModels.camera) loadedModels.camera.position.z = 0.08;
        if (loadedModels.motherboard) loadedModels.motherboard.position.z = 0.02;
        if (loadedModels.battery) loadedModels.battery.position.z = 0.02;
        if (loadedModels.chassis) loadedModels.chassis.position.z = 0.0;
    }
});

// 5. Керування UI та Конструктором
document.addEventListener('DOMContentLoaded', () => {
    const fabBtn = document.getElementById('fab-main-btn');
    const radialMenu = document.getElementById('radial-menu');
    const builderModal = document.getElementById('device-builder-modal');
    const closeBuilderBtn = document.getElementById('close-builder-btn');

    // Відкриття / закриття радіального меню
    fabBtn.addEventListener('click', () => {
        radialMenu.classList.toggle('hidden');
    });

    // Вибір "Смартфон" у радіальному меню
    document.querySelectorAll('.radial-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = btn.dataset.type;
            radialMenu.classList.add('hidden');
            if (type === 'phone') {
                builderModal.classList.remove('hidden');
                if (!builderRenderer) initBuilder3D();
                renderCatalog('chassis');
            } else {
                alert(`Конструктор категорії "${type}" відкриється на наступному рівні R&D!`);
            }
        });
    });

    closeBuilderBtn.addEventListener('click', () => {
        builderModal.classList.add('hidden');
    });

    // Навігація по вузлах у конструкторі
    document.querySelectorAll('.nav-tree li').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.nav-tree li').forEach(li => li.classList.remove('active'));
            item.classList.add('active');
            renderCatalog(item.dataset.cat);
        });
    });

    // Запуск у виробництво
    document.getElementById('btn-start-production').addEventListener('click', () => {
        alert('Смартфон успішно відправлено до інженерного відділу для QA-тестів!');
        builderModal.classList.add('hidden');
    });
});

function renderCatalog(category) {
    const catalog = document.getElementById('parts-catalog');
    const title = document.getElementById('right-col-title');
    catalog.innerHTML = '';
    title.innerText = `Доступні: ${category.toUpperCase()}`;

    const items = PartsDB[category] || [];
    items.forEach(part => {
        const card = document.createElement('div');
        card.className = `part-card ${GameState.currentPhone[category] === part.id ? 'selected' : ''}`;
        card.innerHTML = `
            <h4>${part.name}</h4>
            <div class="part-meta">
                <span>Ціна: $${part.cost}</span>
                ${part.score ? `<span>Score: ${part.score}</span>` : ''}
            </div>
        `;
        card.addEventListener('click', () => {
            GameState.currentPhone[category] = part.id;
            updateTelemetry();
            renderCatalog(category);
        });
        catalog.appendChild(card);
    });
}

function updateTelemetry() {
    // Оновлення інженерних розрахунків
    document.getElementById('tel-cost').innerText = `$${GameState.currentPhone.cost}`;
    document.getElementById('tel-weight').innerText = `${GameState.currentPhone.weight} г`;
    document.getElementById('tel-thick').innerText = `${GameState.currentPhone.thickness} мм`;
    document.getElementById('tel-score').innerText = GameState.currentPhone.score.toLocaleString();
}
