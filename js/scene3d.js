import { brandPlaques } from './brand-plaques.js?v=20261209-brands1';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const EXEC_PROFILES = [
  { id: 'exec_1', name: '博士主管', img: './assets/chibi/exec_1.png', lines: ["大家今年辛苦了！聖誕快樂🎄", "願你平安、健康、天天有好心情✨"] },
  { id: 'exec_2', name: '氣質主管', img: './assets/chibi/exec_2.png', lines: ["把想說的感謝掛在聖誕樹上吧💌", "謝謝一路上互相照顧的大家✨"] },
  { id: 'exec_3', name: '暖心主管', img: './assets/chibi/exec_3.png', lines: ["願新的一年有更多小小的快樂🌟", "啟新夥伴，聖誕快樂💚"] },
  { id: 'exec_4', name: '溫柔主管', img: './assets/chibi/exec_4.png', lines: ["去看看樹上的祝福吧💌", "祝你度過一個溫暖的聖誕節⛄"] },
  { id: 'exec_5', name: '活力主管', img: './assets/chibi/exec_5.png', lines: ["一起迎接新的開始🎅", "願每個努力都被看見✨"] },
  { id: 'exec_6', name: '歡樂主管', img: './assets/chibi/exec_6.png', lines: ["叮叮噹～聖誕快樂🔔", "今天也記得對自己好一點🎄"] },
  { id: 'exec_7', name: '親切主管', img: './assets/chibi/exec_7.png', lines: ["謝謝每位在崗位上發光的夥伴✨", "把溫暖留給身邊的人💚"] },
  { id: 'exec_8', name: '型男主管', img: './assets/chibi/exec_8.png', lines: ["翡翠聖誕廣場下雪了❄️", "Merry Christmas 2026! 🎄"] },
  { id: 'exec_9', name: '星光主管', img: './assets/chibi/exec_9.png', lines: ["點亮心裡的光，迎接新一年🌟", "祝啟新大家庭聖誕快樂🎅"] },
];

const CARD_THEME_PALETTES = {
  gold: { bg: '#fff5d1', border: '#e5b34b', accent: '#99640b', text: '#2a2210' },
  emerald: { bg: '#e3f9ee', border: '#46a87f', accent: '#0e4d3a', text: '#112c22' },
  crimson: { bg: '#ffeaec', border: '#e0646c', accent: '#a8232d', text: '#351317' },
  cream: { bg: '#fffdf7', border: '#d9ccb2', accent: '#5e4f36', text: '#26231e' },
  lavender: { bg: '#f2eaff', border: '#a483e0', accent: '#53358a', text: '#221736' },
};

export class ChristmasPlazaScene {
  constructor(canvas, bubblesLayer, callbacks = {}) {
    this.canvas = canvas;
    this.bubblesLayer = bubblesLayer;
    this.callbacks = callbacks;

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this.snowEnabled = true;
    this.walkEnabled = true;
    this.cameraMode = 'overview';
    this.userInteracting = false;
    this.cameraTransition = null;

    this.walkers = []; // 9 chibi executives + Santa + Reindeer + Snowman
    this.followIndex = 0;
    this.cardMeshes = [];
    this.giftMeshes = [];
    this.sparkleBursts = [];
    this.fairyLights = [];
    this.chimneySmokes = [];
    this.activeBubbles = new Map();
    this.hoveredObject = null;

    this.initRendererAndScene();
    this.buildSkyAndAurora();
    this.buildGroundPlaza();
    this.buildVillageCottages();
    this.buildStreetLamps();
    this.buildChristmasTree();
    this.buildGiftBoxes();
    this.build3DMascots();
    this.buildChibiExecutives();
    this.buildSnowfall();
    this.bindEvents();

    this.setCameraMode('overview', true);
    this.animate();
  }

  initRendererAndScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x286778);
    this.scene.fog = new THREE.FogExp2(0x347482, 0.0085);

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 160);
    this.camera.position.set(0, 5.2, 16.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.38;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minPolarAngle = 0.18;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 30;
    this.controls.target.set(0, 3.2, 0);

    // Bright, joyful Disney-Pixar golden-twilight lighting rig
    const ambientLight = new THREE.AmbientLight(0xe6f7f4, 0.72);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xd8f3ff, 0x6f9e93, 1.35);
    this.scene.add(hemiLight);

    const moonLight = new THREE.DirectionalLight(0xfff5e0, 1.55);
    moonLight.position.set(-12, 22, 14);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.near = 2;
    moonLight.shadow.camera.far = 52;
    const d = 17;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0005;
    this.scene.add(moonLight);

    // Warm golden front fill light so tree cards, cottages, and characters sparkle brightly
    const frontFill = new THREE.DirectionalLight(0xffe8bd, 0.85);
    frontFill.position.set(10, 11, 16);
    this.scene.add(frontFill);

    // Warm golden glow emanating from the Christmas tree
    this.treeLight = new THREE.PointLight(0xffda7a, 4.2, 28, 1.25);
    this.treeLight.position.set(0, 5.2, 0);
    this.scene.add(this.treeLight);

    const warmFill = new THREE.PointLight(0xffc97a, 2.2, 26, 1.4);
    warmFill.position.set(0, 2.8, 8.2);
    this.scene.add(warmFill);
  }

  buildSkyAndAurora() {
    // Luminous alpine twilight sky dome with fresh emerald & golden horizon glow
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 1024;
    skyCanvas.height = 512;
    const ctx = skyCanvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#184266');
    grad.addColorStop(0.32, '#256482');
    grad.addColorStop(0.62, '#3a8c8b');
    grad.addColorStop(0.84, '#63b39f');
    grad.addColorStop(1.0, '#a3d9c8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Vibrant emerald-lime & warm gold aurora ribbons (echoing 啟新 logo light-beam)
    for (let i = 0; i < 4; i++) {
      const ag = ctx.createRadialGradient(220 + i * 210, 175 + (i % 2) * 32, 10, 220 + i * 210, 175, 250);
      ag.addColorStop(0, i % 2 === 0 ? 'rgba(130, 232, 140, 0.34)' : 'rgba(255, 228, 145, 0.28)');
      ag.addColorStop(0.45, 'rgba(92, 222, 175, 0.16)');
      ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ag;
      ctx.fillRect(0, 0, 1024, 512);
    }

    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(75, 32, 24),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    this.scene.add(skyDome);

    // Animated 3D Aurora Ribbons
    this.auroraMeshes = [];
    for (let i = 0; i < 2; i++) {
      const geo = new THREE.CylinderGeometry(36 + i * 6, 36 + i * 6, 12, 48, 1, true, i * 2.1, Math.PI * 0.95);
      const aCanvas = document.createElement('canvas');
      aCanvas.width = 256;
      aCanvas.height = 128;
      const actx = aCanvas.getContext('2d');
      const g = actx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, 'rgba(114,225,130,0)');
      g.addColorStop(0.45, i === 0 ? 'rgba(114,218,125,0.34)' : 'rgba(255,222,130,0.28)');
      g.addColorStop(1, 'rgba(114,225,130,0)');
      actx.fillStyle = g;
      actx.fillRect(0, 0, 256, 128);
      const aTex = new THREE.CanvasTexture(aCanvas);
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          map: aTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      mesh.position.y = 22 + i * 3;
      this.scene.add(mesh);
      this.auroraMeshes.push(mesh);
    }

    // Twinkling Starfield
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.4;
      const r = 64;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfff8dc,
      size: 0.46,
      transparent: true,
      opacity: 0.9,
      fog: false,
    });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);
  }

  buildGroundPlaza() {
    // Crisp bright powdery snowy ground
    const outerSnow = new THREE.Mesh(
      new THREE.CircleGeometry(65, 64),
      new THREE.MeshStandardMaterial({ color: 0xf1f8fb, roughness: 0.82, metalness: 0.02 })
    );
    outerSnow.rotation.x = -Math.PI / 2;
    outerSnow.position.y = -0.02;
    outerSnow.receiveShadow = true;
    this.scene.add(outerSnow);

    // Bright circular limestone cobblestone plaza with powdery snow rings
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e5f0f5';
    ctx.fillRect(0, 0, 1024, 1024);

    const cx = 512;
    const cy = 512;
    for (let ring = 3; ring < 26; ring++) {
      const radius = ring * 18.5;
      const count = Math.floor((2 * Math.PI * radius) / 24);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (ring % 2) * 0.1;
        const x = cx + Math.cos(ang) * radius;
        const y = cy + Math.sin(ang) * radius;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang + Math.PI / 2);
        const shade = 166 + ((ring * 17 + i * 29) % 42);
        ctx.fillStyle = `rgb(${shade + 4}, ${shade + 8}, ${shade + 14})`;
        ctx.beginPath();
        ctx.roundRect(-10, -7, 20, 14, 4);
        ctx.fill();
        ctx.restore();
      }
    }

    const snowEdge = ctx.createRadialGradient(cx, cy, 340, cx, cy, 512);
    snowEdge.addColorStop(0, 'rgba(244,251,255,0)');
    snowEdge.addColorStop(0.7, 'rgba(244,251,255,0.55)');
    snowEdge.addColorStop(1, 'rgba(246,252,255,0.99)');
    ctx.fillStyle = snowEdge;
    ctx.fillRect(0, 0, 1024, 1024);

    const centerSnow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 138);
    centerSnow.addColorStop(0, 'rgba(250,254,255,0.95)');
    centerSnow.addColorStop(0.7, 'rgba(250,254,255,0.52)');
    centerSnow.addColorStop(1, 'rgba(250,254,255,0)');
    ctx.fillStyle = centerSnow;
    ctx.fillRect(0, 0, 1024, 1024);

    const plazaTex = new THREE.CanvasTexture(c);
    plazaTex.colorSpace = THREE.SRGBColorSpace;
    plazaTex.anisotropy = 8;

    const plaza = new THREE.Mesh(
      new THREE.CircleGeometry(13.2, 64),
      new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.72, metalness: 0.05 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    // Bright powdery snow mounds around perimeter
    const moundMat = new THREE.MeshStandardMaterial({ color: 0xf4faff, roughness: 0.85 });
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + 0.15;
      const dist = 12.6 + (i % 3) * 1.4;
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.6 + (i % 3) * 0.55, 16, 12), moundMat);
      m.scale.set(1.5, 0.36, 1.3);
      m.position.set(Math.cos(ang) * dist, 0.05, Math.sin(ang) * dist);
      m.receiveShadow = true;
      this.scene.add(m);
    }

    this.logoPlaques = brandPlaques.map(brand => this.buildLogoPlaque(brand));
    this.layoutLogoPlaques();
  }

  buildLogoPlaque(brand) {
    const g = new THREE.Group();
    g.name = 'Logo plaque: ' + brand.name;
    const postMat = new THREE.MeshStandardMaterial({ color: 0x224b44, roughness: 0.45, metalness: 0.35 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c76b, roughness: 0.3, metalness: 0.55 });

    // Wooden/emerald frame posts
    for (const sx of [-1.22, 1.22]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.15, 10), postMat);
      post.position.set(sx, 0.57, 0);
      post.castShadow = true;
      g.add(post);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), goldMat);
      finial.position.set(sx, 1.18, 0);
      g.add(finial);
    }

    // Shared snowy gold frame, with each official logo shown at its own aspect ratio.
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.94, 0.1), goldMat);
    frame.position.set(0, 0.78, 0);
    frame.castShadow = true;
    g.add(frame);

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.84, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: !brand.crop })
    );
    backing.position.set(0, 0.78, 0);
    g.add(backing);

    const logoTex = new THREE.TextureLoader().load(brand.asset);
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    let width = 2.3, height = 0.63;
    if (brand.crop) {
      const [x, y, w, h] = brand.crop;
      const [iw, ih] = brand.imageSize;
      logoTex.repeat.set(w / iw, h / ih);
      logoTex.offset.set(x / iw, 1 - (y + h) / ih);
      width = Math.min(2.32, 0.76 * w / h);
      height = width * h / w;
    }
    const logoFace = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: logoTex, transparent: !brand.crop, toneMapped: !brand.crop })
    );
    logoFace.position.set(0, 0.78, 0.068);
    g.add(logoFace);

    const logoBack = logoFace.clone();
    logoBack.rotation.y = Math.PI;
    logoBack.position.z = -0.068;
    g.add(logoBack);

    // Little snow cap on top of sign
    const snowCap = new THREE.Mesh(
      new THREE.BoxGeometry(2.76, 0.1, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xf7fcff, roughness: 0.8 })
    );
    snowCap.position.set(0, 1.28, 0);
    g.add(snowCap);

    this.scene.add(g);
    return g;
  }

  layoutLogoPlaques() {
    // Keep the whole row in the entrance camera's frame on portrait screens as well.
    const scale = Math.min(1, this.camera.aspect * 0.98);
    this.logoPlaques.forEach((plaque, index) => {
      const side = index - 1;
      plaque.scale.setScalar(scale);
      plaque.position.set(side * 2.93 * scale, 0, 4.9 - Math.abs(side) * 0.22);
      plaque.rotation.y = -side * 0.15;
    });
  }

  buildVillageCottages() {
    const cottageAngles = [-2.55, -1.85, -1.12, -0.42, 0.42, 1.15, 2.05, 2.75];
    const wallColors = [0xc97b63, 0xe0c8a8, 0xbf6c5e, 0x79a693, 0xd48e6a, 0xd9c2a3, 0xc77766, 0x6ea18d];

    cottageAngles.forEach((ang, idx) => {
      const dist = 16.8 + (idx % 2) * 2.2;
      const group = new THREE.Group();
      const w = 4.2 + (idx % 2) * 0.9;
      const h = 3.6 + (idx % 3) * 0.65;
      const d = 3.8;

      // Cheerful storybook house body
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: wallColors[idx % wallColors.length], roughness: 0.78 })
      );
      wall.position.y = h / 2;
      wall.castShadow = true;
      wall.receiveShadow = true;
      group.add(wall);

      // Bright crisp snow-covered roof
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(w, d) * 0.82, 2.4, 4),
        new THREE.MeshStandardMaterial({ color: 0xf7fcff, roughness: 0.72 })
      );
      roof.position.y = h + 1.15;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      group.add(roof);

      // Chimney
      const chimney = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 1.4, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x8f5349, roughness: 0.85 })
      );
      chimney.position.set(w * 0.22, h + 1.4, -0.4);
      group.add(chimney);

      // Bright warm golden glowing windows facing the plaza
      const winMat = new THREE.MeshBasicMaterial({ color: 0xffe599 });
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x4a332a, roughness: 0.65 });
      const rows = h > 4 ? 2 : 1;
      for (let r = 0; r < rows; r++) {
        for (let c = -1; c <= 1; c += 2) {
          const wx = c * (w * 0.24);
          const wy = 1.45 + r * 1.65;
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.98), winMat);
          win.position.set(wx, wy, d / 2 + 0.02);
          group.add(win);

          const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.05), frameMat);
          mullionV.position.set(wx, wy, d / 2 + 0.03);
          group.add(mullionV);
          const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.05), frameMat);
          mullionH.position.set(wx, wy, d / 2 + 0.03);
          group.add(mullionH);
        }
      }

      // Festive striped storefront awning
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.86, 0.16, 0.75),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xd94148 : 0x1e7d5d, roughness: 0.6 })
      );
      awning.position.set(0, 2.25, d / 2 + 0.34);
      awning.rotation.x = 0.25;
      group.add(awning);

      // Festive pine wreath on house front
      const wreath = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.09, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0x1d7a58, roughness: 0.72 })
      );
      wreath.position.set(0, h - 0.55, d / 2 + 0.08);
      group.add(wreath);

      const bow = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xe6454d, roughness: 0.38 })
      );
      bow.position.set(0, h - 0.82, d / 2 + 0.14);
      group.add(bow);

      group.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
      group.lookAt(0, 0, 0);
      this.scene.add(group);

      // Soft background pines near cottages
      const pineAng = ang + 0.25;
      this.addBackgroundPine(Math.cos(pineAng) * (dist - 1.5), Math.sin(pineAng) * (dist - 1.5), 0.85 + (idx % 3) * 0.25);
    });
  }

  addBackgroundPine(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0x6b4530, roughness: 0.85 })
    );
    trunk.position.y = 0.45;
    g.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1c7356, roughness: 0.75 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.78 });
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45 - i * 0.35, 1.55, 10), leafMat);
      cone.position.y = 1.45 + i * 0.95;
      cone.castShadow = true;
      g.add(cone);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95 - i * 0.22, 0.55, 10), snowMat);
      cap.position.y = 1.98 + i * 0.95;
      g.add(cap);
    }
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    this.scene.add(g);
  }

  buildStreetLamps() {
    const lampCount = 6;
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1a2623, roughness: 0.45, metalness: 0.6 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe299 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xd94148, roughness: 0.45 });

    for (let i = 0; i < lampCount; i++) {
      const ang = (i / lampCount) * Math.PI * 2 + Math.PI / 6;
      const dist = 11.4;
      const g = new THREE.Group();

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.65, 10), poleMat);
      base.position.y = 0.32;
      g.add(base);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.8, 10), poleMat);
      pole.position.y = 2.2;
      pole.castShadow = true;
      g.add(pole);

      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.62, 6), glowMat);
      lantern.position.y = 4.32;
      g.add(lantern);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 6), poleMat);
      roof.position.y = 4.78;
      g.add(roof);

      // Festive red ribbon bow on lamp post
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.055, 8, 12), redMat);
      bow.position.y = 3.55;
      bow.rotation.x = Math.PI / 2;
      g.add(bow);

      // Warm lamp pool light (only 3 real point lights to keep FPS buttery smooth)
      if (i % 2 === 0) {
        const pt = new THREE.PointLight(0xffcb74, 1.3, 12, 1.8);
        pt.position.y = 4.2;
        g.add(pt);
      }

      g.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist);
      this.scene.add(g);
    }
  }

  buildChristmasTree() {
    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    // Tree trunk
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.68, 1.8, 14),
      new THREE.MeshStandardMaterial({ color: 0x4d2e1b, roughness: 0.92 })
    );
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    this.treeGroup.add(trunk);

    // 6 lush sculpted emerald bough tiers (bright vibrant festive emerald)
    const tiers = [
      { y: 2.35, r: 3.15, h: 2.25, color: 0x166b50 },
      { y: 3.65, r: 2.7, h: 2.1, color: 0x1a7859 },
      { y: 4.85, r: 2.25, h: 1.95, color: 0x1e8462 },
      { y: 5.95, r: 1.78, h: 1.75, color: 0x22916c },
      { y: 6.95, r: 1.3, h: 1.55, color: 0x279e76 },
      { y: 7.82, r: 0.8, h: 1.35, color: 0x2fae82 },
    ];

    tiers.forEach((t, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: t.color,
        roughness: 0.68,
        metalness: 0.04,
        emissive: new THREE.Color(0x0b3526),
        emissiveIntensity: 0.35,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 16), mat);
      cone.position.y = t.y;
      cone.rotation.y = idx * 0.4;
      cone.castShadow = true;
      cone.receiveShadow = true;
      this.treeGroup.add(cone);

      // Crisp powdery snow tips along outer boughs
      const tipCount = 12 - idx;
      const frostMat = new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.78 });
      for (let k = 0; k < tipCount; k++) {
        const ang = (k / tipCount) * Math.PI * 2 + idx * 0.5;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18 - idx * 0.014, 8, 8), frostMat);
        puff.scale.set(1.2, 0.55, 1.2);
        puff.position.set(
          Math.cos(ang) * (t.r * 0.92),
          t.y - t.h * 0.44,
          Math.sin(ang) * (t.r * 0.92)
        );
        this.treeGroup.add(puff);
      }
    });

    // Spiraled golden fairy lights + glossy ornaments
    const ornamentPalette = [0xf5c76b, 0xd94148, 0xffe9ad, 0x2ca57d, 0xf28d52];
    const bulbGeo = new THREE.SphereGeometry(0.068, 8, 8);
    const orbGeo = new THREE.SphereGeometry(0.16, 14, 14);

    for (let i = 0; i < 92; i++) {
      const t = i / 92;
      const y = 1.65 + t * 6.45;
      const r = THREE.MathUtils.lerp(2.98, 0.35, t);
      const angle = t * Math.PI * 12;

      const isGold = i % 3 !== 0;
      const bMat = new THREE.MeshBasicMaterial({ color: isGold ? 0xffe49e : 0xffaa66 });
      const bulb = new THREE.Mesh(bulbGeo, bMat);
      bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      bulb.userData.phase = i * 0.45;
      this.treeGroup.add(bulb);
      this.fairyLights.push(bulb);

      if (i % 3 === 0 && t < 0.92) {
        const orbMat = new THREE.MeshStandardMaterial({
          color: ornamentPalette[i % ornamentPalette.length],
          roughness: 0.2,
          metalness: 0.65,
          emissive: ornamentPalette[i % ornamentPalette.length],
          emissiveIntensity: 0.14,
        });
        const orb = new THREE.Mesh(orbGeo, orbMat);
        const oAng = angle + 0.35;
        orb.position.set(Math.cos(oAng) * (r + 0.08), y - 0.12, Math.sin(oAng) * (r + 0.08));
        this.treeGroup.add(orb);
      }
    }

    // Radiant 3D Golden Top Star
    const starShape = new THREE.Shape();
    const outerR = 0.62;
    const innerR = 0.27;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 2,
    });
    starGeo.center();
    this.topStar = new THREE.Mesh(
      starGeo,
      new THREE.MeshStandardMaterial({
        color: 0xffe594,
        emissive: 0xffc645,
        emissiveIntensity: 0.95,
        roughness: 0.2,
        metalness: 0.7,
      })
    );
    this.topStar.position.y = 8.88;
    this.treeGroup.add(this.topStar);

    // Signature 啟新「光束」Volumetric Golden Light Beam Cone shining down from the star!
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 128;
    beamCanvas.height = 256;
    const bctx = beamCanvas.getContext('2d');
    const bg = bctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0.0, 'rgba(255, 232, 165, 0.34)');
    bg.addColorStop(0.45, 'rgba(245, 199, 107, 0.12)');
    bg.addColorStop(1.0, 'rgba(245, 199, 107, 0.0)');
    bctx.fillStyle = bg;
    bctx.fillRect(0, 0, 128, 256);
    const beamTex = new THREE.CanvasTexture(beamCanvas);

    this.lightBeam = new THREE.Mesh(
      new THREE.ConeGeometry(4.8, 9.6, 32, 1, true),
      new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    this.lightBeam.position.y = 4.6;
    this.treeGroup.add(this.lightBeam);

    // Rising golden dust particles around the tree
    const dustCount = 90;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.8 + Math.random() * 3.4;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = 0.5 + Math.random() * 8.5;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    this.goldenDust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: 0xffe49e,
        size: 0.14,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.treeGroup.add(this.goldenDust);

    // Group holding all pinned thank-you cards
    this.cardsGroup = new THREE.Group();
    this.treeGroup.add(this.cardsGroup);
  }

  // Create crisp high-res canvas texture for each thank-you card pinned on the tree
  createCardTexture(card, onImageReady) {
    const pal = CARD_THEME_PALETTES[card.theme] || CARD_THEME_PALETTES.gold;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 310;
    const ctx = canvas.getContext('2d');

    const drawCardBody = (uploadedImg = null) => {
      ctx.clearRect(0, 0, 256, 310);

      // Paper background with rounded corners
      ctx.fillStyle = pal.bg;
      ctx.beginPath();
      ctx.roundRect(8, 16, 240, 286, 18);
      ctx.fill();

      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 6;
      ctx.stroke();

      // Golden pushpin circle at top center
      ctx.fillStyle = '#e5a33b';
      ctx.beginPath();
      ctx.arc(128, 22, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(124, 18, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Header To:
      ctx.fillStyle = pal.accent;
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      const toText = `To: ${card.recipient}`.slice(0, 11);
      ctx.fillText(toText, 24, 62);

      // Sticker top-right
      ctx.font = '24px sans-serif';
      ctx.fillText(card.sticker || '🎄', 206, 62);

      // Divider
      ctx.strokeStyle = 'rgba(14, 77, 58, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, 74);
      ctx.lineTo(232, 74);
      ctx.stroke();

      if (uploadedImg) {
        // Draw uploaded handwritten card thumbnail neatly inside frame
        const boxX = 24;
        const boxY = 86;
        const boxW = 208;
        const boxH = 152;
        const scale = Math.min(boxW / uploadedImg.width, boxH / uploadedImg.height);
        const dw = uploadedImg.width * scale;
        const dh = uploadedImg.height * scale;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.drawImage(uploadedImg, boxX + (boxW - dw) / 2, boxY + (boxH - dh) / 2, dw, dh);
      } else {
        // Wrap message lines nicely
        ctx.fillStyle = pal.text;
        ctx.font = '18px "Noto Sans TC", sans-serif';
        const chars = Array.from(card.message || '');
        let line = '';
        let y = 108;
        const maxLines = 5;
        let lineCount = 0;
        for (const ch of chars) {
          const test = line + ch;
          if (ctx.measureText(test).width > 204) {
            ctx.fillText(line, 24, y);
            line = ch;
            y += 28;
            lineCount++;
            if (lineCount >= maxLines) break;
          } else {
            line = test;
          }
        }
        if (lineCount < maxLines && line) {
          ctx.fillText(line, 24, y);
        }
      }

      // Footer From + Employee ID
      ctx.fillStyle = pal.accent;
      ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
      const fromText = `From: ${card.senderName}`.slice(0, 18);
      ctx.fillText(fromText, 24, 280);
    };

    drawCardBody(null);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    if (card.imageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        drawCardBody(img);
        tex.needsUpdate = true;
        if (onImageReady) onImageReady();
      };
      img.src = card.imageUrl;
    }

    return tex;
  }

  // Render all cards onto the Christmas tree in a lush spiral
  setCards(cards) {
    // Dispose old meshes
    for (const m of this.cardMeshes) {
      this.cardsGroup.remove(m);
      if (m.material.map) m.material.map.dispose();
      m.material.dispose();
      m.geometry.dispose();
    }
    this.cardMeshes = [];

    const total = cards.length;
    const goldenAngle = 2.3999632;

    cards.forEach((card, idx) => {
      const t = total <= 1 ? 0.5 : idx / Math.max(total - 1, 1);
      // Place cards nicely across middle-to-upper tiers (y: 1.95 to 7.45)
      const y = 2.0 + t * 5.35;
      const treeRadiusAtY = THREE.MathUtils.lerp(2.95, 0.72, (y - 1.6) / 6.6);
      const radius = treeRadiusAtY + 0.16;
      const angle = idx * goldenAngle + 0.4;

      const tex = this.createCardTexture(card);
      const geo = new THREE.BoxGeometry(0.68, 0.82, 0.035);
      const frontMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.55,
        metalness: 0.05,
        emissive: new THREE.Color(0xfff1c9),
        emissiveIntensity: 0.12,
      });
      const backMat = new THREE.MeshStandardMaterial({ color: 0xf4e8cb, roughness: 0.8 });

      const mesh = new THREE.Mesh(geo, [backMat, backMat, backMat, backMat, frontMat, backMat]);
      mesh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      mesh.lookAt(Math.cos(angle) * (radius + 3), y + 0.35, Math.sin(angle) * (radius + 3));
      mesh.rotateZ((idx % 2 === 0 ? 1 : -1) * 0.08);
      mesh.castShadow = true;

      mesh.userData = {
        interactiveType: 'card',
        card,
        baseRotZ: mesh.rotation.z,
        phase: idx * 0.8,
        angle,
        radius,
        y,
      };

      this.cardsGroup.add(mesh);
      this.cardMeshes.push(mesh);
    });
  }

  // Smoothly focus camera on a specific card on the tree
  focusCardById(cardId, burst = false) {
    const mesh = this.cardMeshes.find((m) => m.userData.card.id === cardId);
    if (!mesh) return;
    const worldPos = new THREE.Vector3();
    mesh.getWorldPosition(worldPos);
    const outDir = new THREE.Vector3(worldPos.x, 0, worldPos.z).normalize();
    const camPos = worldPos.clone().addScaledVector(outDir, 3.6).add(new THREE.Vector3(0, 0.35, 0));

    this.cameraMode = 'custom';
    this.transitionCameraTo(camPos, worldPos, 1.0);
    if (burst) {
      this.spawnSparkleBurst(worldPos, 0xffe49e, 26);
    }
  }

  buildGiftBoxes() {
    const giftSpecs = [
      { x: -2.2, z: 2.3, s: 0.85, c: 0xd94148, r: 0xf5c76b },
      { x: -1.25, z: 2.95, s: 0.65, c: 0x0e5e46, r: 0xf5c76b },
      { x: 1.65, z: 2.75, s: 0.9, c: 0xf5c76b, r: 0xd94148 },
      { x: 2.65, z: 2.0, s: 0.72, c: 0x166b51, r: 0xffe8a6 },
      { x: -2.95, z: -1.1, s: 0.82, c: 0xc93840, r: 0xffffff },
      { x: 2.8, z: -1.5, s: 0.78, c: 0x0f5841, r: 0xd94148 },
      { x: 0.35, z: 3.15, s: 0.62, c: 0xd94148, r: 0xffe599 },
      { x: -0.7, z: -3.0, s: 0.88, c: 0xe6a83e, r: 0x0e4d3a },
      { x: 1.4, z: -2.8, s: 0.68, c: 0xd94148, r: 0xf5c76b },
      { x: -8.2, z: 6.2, s: 0.95, c: 0x13664c, r: 0xf5c76b },
      { x: 8.5, z: 5.8, s: 0.92, c: 0xd94148, r: 0xf5c76b },
    ];

    giftSpecs.forEach((spec, i) => {
      const g = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(spec.s, spec.s * 0.85, spec.s),
        new THREE.MeshStandardMaterial({ color: spec.c, roughness: 0.38, metalness: 0.12 })
      );
      box.position.y = (spec.s * 0.85) / 2;
      box.castShadow = true;
      box.receiveShadow = true;
      g.add(box);

      const ribMat = new THREE.MeshStandardMaterial({ color: spec.r, roughness: 0.25, metalness: 0.45 });
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(spec.s * 1.04, spec.s * 0.88, spec.s * 0.18), ribMat);
      rib1.position.y = (spec.s * 0.85) / 2;
      g.add(rib1);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(spec.s * 0.18, spec.s * 0.88, spec.s * 1.04), ribMat);
      rib2.position.y = (spec.s * 0.85) / 2;
      g.add(rib2);

      // Cute double bow on top
      const bow1 = new THREE.Mesh(new THREE.TorusGeometry(spec.s * 0.16, spec.s * 0.05, 8, 14), ribMat);
      bow1.position.set(-spec.s * 0.11, spec.s * 0.92, 0);
      bow1.rotation.y = 0.5;
      g.add(bow1);
      const bow2 = bow1.clone();
      bow2.position.x = spec.s * 0.11;
      bow2.rotation.y = -0.5;
      g.add(bow2);

      g.position.set(spec.x, 0, spec.z);
      g.rotation.y = i * 0.7;
      g.userData = {
        interactiveType: 'gift',
        baseY: 0,
        phase: i * 1.15,
        excitedUntil: 0,
      };
      this.scene.add(g);
      this.giftMeshes.push(g);
    });
  }

  // Sculpted Pixar-proportion 3D Santa, Reindeer, and Snowman — all autonomously walking!
  build3DMascots() {
    // 1. 3D Santa Claus
    const santa = this.createSantaMesh();
    this.registerWalker({
      id: 'santa',
      name: '聖誕老公公 🎅',
      mesh: santa.group,
      rig: santa.rig,
      kind: 'sculpted_santa',
      radius: 6.2,
      speed: 1.35,
      angle: 2.35,
      lines: ['HoHoHo～聖誕快樂！快來寫小卡抽禮券🎅', '60 份超商禮券等你帶回家喔🎁', '大家今年都超棒的！HoHoHo🔔'],
    });

    // 2. 3D Adorable Reindeer
    const reindeer = this.createReindeerMesh();
    this.registerWalker({
      id: 'reindeer',
      name: '紅鼻子麋鹿 🦌',
      mesh: reindeer.group,
      rig: reindeer.rig,
      kind: 'sculpted_reindeer',
      radius: 7.4,
      speed: 1.95,
      angle: 2.7,
      lines: ['叮叮噹～我的紅鼻子亮晶晶✨', '快來把祝福別在聖誕樹上吧🦌', '12/24 聖誕同樂會不見不散🎄'],
    });

    // 3. 3D Cheerful Snowman (with 啟新 Emerald Scarf!)
    const snowman = this.createSnowmanMesh();
    this.registerWalker({
      id: 'snowman',
      name: '翡翠圍巾雪人 ⛄',
      mesh: snowman.group,
      rig: snowman.rig,
      kind: 'sculpted_snowman',
      radius: 6.8,
      speed: 1.15,
      angle: 0.48,
      lines: ['我的墨綠圍巾是不是很帥氣呀⛄', '下雪啦～一起在廣場散步吧❄️', '祝啟新大家庭平安順心💚'],
    });
  }

  createSantaMesh() {
    const g = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({ color: 0xd6333b, roughness: 0.48 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.72 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcfb3, roughness: 0.55 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.35 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c76b, roughness: 0.25, metalness: 0.7 });

    // Legs (animated)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.22, 0.45, 0);
    const bootL = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.22, 6, 10), blackMat);
    bootL.position.y = -0.22;
    leftLeg.add(bootL);
    g.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.22, 0.45, 0);
    const bootR = bootL.clone();
    rightLeg.add(bootR);
    g.add(rightLeg);

    // Chubby body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 16), redMat);
    body.scale.set(1, 1.08, 0.95);
    body.position.y = 0.98;
    body.castShadow = true;
    g.add(body);

    // Coat fur hem & belt
    const furHem = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.1, 10, 20), whiteMat);
    furHem.rotation.x = Math.PI / 2;
    furHem.position.y = 0.54;
    g.add(furHem);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.065, 8, 20), blackMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.92;
    g.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.08), goldMat);
    buckle.position.set(0, 0.92, 0.61);
    g.add(buckle);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), skinMat);
    head.position.y = 1.78;
    head.castShadow = true;
    g.add(head);

    // Fluffy Beard
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), whiteMat);
    beard.scale.set(1.05, 0.95, 0.72);
    beard.position.set(0, 1.54, 0.22);
    g.add(beard);

    // Cute Nose & Eyes
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf4887c, roughness: 0.4 }));
    nose.position.set(0, 1.77, 0.41);
    g.add(nose);

    for (const sx of [-0.14, 0.14]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), blackMat);
      eye.position.set(sx, 1.86, 0.36);
      g.add(eye);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      shine.position.set(sx + 0.015, 1.88, 0.405);
      g.add(shine);
    }

    // Santa Hat
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.1, 10, 18), whiteMat);
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.position.y = 2.08;
    g.add(hatBrim);

    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.78, 14), redMat);
    hatCone.position.set(-0.08, 2.42, -0.05);
    hatCone.rotation.z = 0.28;
    g.add(hatCone);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), whiteMat);
    pom.position.set(-0.24, 2.75, -0.06);
    g.add(pom);

    // Animated Arms + Golden Bell
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.56, 1.28, 0);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.34, 6, 10), redMat);
    armL.position.y = -0.18;
    leftArm.add(armL);
    const mittenL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), whiteMat);
    mittenL.position.y = -0.4;
    leftArm.add(mittenL);
    g.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.56, 1.28, 0);
    const armR = armL.clone();
    rightArm.add(armR);
    const mittenR = mittenL.clone();
    rightArm.add(mittenR);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 10), goldMat);
    bell.position.set(0, -0.5, 0.08);
    rightArm.add(bell);
    g.add(rightArm);

    return { group: g, rig: { leftLeg, rightLeg, leftArm, rightArm, head } };
  }

  createReindeerMesh() {
    const g = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xa66a3c, roughness: 0.65 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6c79c, roughness: 0.7 });
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0x5c3b24, roughness: 0.75 });
    const hoofMat = new THREE.MeshStandardMaterial({ color: 0x2c1d14, roughness: 0.45 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xd94148, roughness: 0.55 });

    // Body
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.62, 10, 16), furMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.88, 0);
    body.castShadow = true;
    g.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), bellyMat);
    belly.position.set(0, 0.84, 0.36);
    g.add(belly);

    // Red festive collar with golden bell
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 8, 16), scarfMat);
    collar.position.set(0, 1.12, 0.34);
    collar.rotation.x = 0.65;
    g.add(collar);

    // Head group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.46, 0.48);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), furMat);
    head.castShadow = true;
    headGroup.add(head);

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), bellyMat);
    snout.scale.set(1.05, 0.85, 1.1);
    snout.position.set(0, -0.06, 0.28);
    headGroup.add(snout);

    // Glowing Red Rudolph Nose!
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xff2b38, emissive: 0xff2233, emissiveIntensity: 0.85, roughness: 0.2 })
    );
    nose.position.set(0, 0.0, 0.46);
    headGroup.add(nose);

    // Big Pixar Eyes + Ears + Antlers
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.1 }));
      eye.position.set(sx * 0.15, 0.08, 0.28);
      headGroup.add(eye);
      const spec = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      spec.position.set(sx * 0.15 + 0.02, 0.1, 0.335);
      headGroup.add(spec);

      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), furMat);
      ear.scale.set(1.4, 0.6, 0.6);
      ear.position.set(sx * 0.34, 0.14, -0.02);
      ear.rotation.z = sx * 0.35;
      headGroup.add(ear);

      const antlerMain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.55, 8), antlerMat);
      antlerMain.position.set(sx * 0.16, 0.46, -0.02);
      antlerMain.rotation.z = -sx * 0.28;
      headGroup.add(antlerMain);

      const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.26, 6), antlerMat);
      tine.position.set(sx * 0.28, 0.56, 0.05);
      tine.rotation.z = -sx * 0.85;
      headGroup.add(tine);
    }
    g.add(headGroup);

    // Tail
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bellyMat);
    tail.position.set(0, 1.05, -0.56);
    g.add(tail);

    // 4 Animated Legs
    const legCoords = [
      [-0.2, 0.62, 0.34],
      [0.2, 0.62, 0.34],
      [-0.2, 0.62, -0.34],
      [0.2, 0.62, -0.34],
    ];
    const legs = legCoords.map(([lx, ly, lz]) => {
      const lg = new THREE.Group();
      lg.position.set(lx, ly, lz);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.52, 8), furMat);
      upper.position.y = -0.26;
      lg.add(upper);
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.12, 8), hoofMat);
      hoof.position.y = -0.54;
      lg.add(hoof);
      g.add(lg);
      return lg;
    });

    return { group: g, rig: { legs, headGroup, tail } };
  }

  createSnowmanMesh() {
    const g = new THREE.Group();
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f9fc, roughness: 0.55 });
    const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x0e5e46, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c76b, roughness: 0.4 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x1b2220, roughness: 0.4 });
    const carrotMat = new THREE.MeshStandardMaterial({ color: 0xf27824, roughness: 0.45 });
    const twigMat = new THREE.MeshStandardMaterial({ color: 0x5c3b24, roughness: 0.85 });

    const bodyGroup = new THREE.Group();
    g.add(bodyGroup);

    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 16), snowMat);
    bot.position.y = 0.52;
    bot.castShadow = true;
    bodyGroup.add(bot);

    const mid = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), snowMat);
    mid.position.y = 1.24;
    mid.castShadow = true;
    bodyGroup.add(mid);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), snowMat);
    head.position.y = 1.84;
    head.castShadow = true;
    bodyGroup.add(head);

    // 啟新 Deep Emerald Scarf!
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 10, 18), emeraldMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.56;
    bodyGroup.add(scarf);

    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.06), emeraldMat);
    scarfTail.position.set(0.22, 1.35, 0.28);
    scarfTail.rotation.z = 0.22;
    bodyGroup.add(scarfTail);

    // Coal buttons & Eyes & Carrot Nose
    for (let i = 0; i < 3; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), blackMat);
      btn.position.set(0, 1.04 + i * 0.16, 0.41 - Math.abs(i - 1) * 0.03);
      bodyGroup.add(btn);
    }

    for (const sx of [-0.11, 0.11]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), blackMat);
      eye.position.set(sx, 1.9, 0.28);
      bodyGroup.add(eye);
    }

    const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 10), carrotMat);
    carrot.rotation.x = Math.PI / 2;
    carrot.position.set(0, 1.83, 0.42);
    bodyGroup.add(carrot);

    // Top Hat
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 16), blackMat);
    hatBrim.position.y = 2.13;
    bodyGroup.add(hatBrim);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.38, 16), blackMat);
    hatCrown.position.y = 2.34;
    bodyGroup.add(hatCrown);
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.07, 16), goldMat);
    hatBand.position.y = 2.19;
    bodyGroup.add(hatBand);

    // Twig Arms
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.38, 1.3, 0);
    const twigL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.55, 6), twigMat);
    twigL.rotation.z = 0.9;
    twigL.position.x = -0.22;
    leftArm.add(twigL);
    bodyGroup.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.38, 1.3, 0);
    const twigR = twigL.clone();
    twigR.rotation.z = -0.9;
    twigR.position.x = 0.22;
    rightArm.add(twigR);
    bodyGroup.add(rightArm);

    return { group: g, rig: { bodyGroup, leftArm, rightArm } };
  }

  // Load ALL 9 Disney/Pixar 3D Chibi Executives as lively walking characters!
  buildChibiExecutives() {
    const loader = new THREE.TextureLoader();

    // Soft circular contact shadow texture
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 128;
    sCanvas.height = 128;
    const sctx = sCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    sg.addColorStop(0, 'rgba(6, 20, 16, 0.52)');
    sg.addColorStop(0.65, 'rgba(6, 20, 16, 0.22)');
    sg.addColorStop(1, 'rgba(6, 20, 16, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(sCanvas);

    EXEC_PROFILES.forEach((profile, idx) => {
      const root = new THREE.Group();

      // Contact shadow on snow ground
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.55, 1.55),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.03;
      root.add(shadow);

      // Subtle glowing golden foot ring when hovered/followed
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.58, 0.72, 24),
        new THREE.MeshBasicMaterial({
          color: 0xf5c76b,
          transparent: true,
          opacity: 0.0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      root.add(ring);

      // Upright Pixar Chibi Character Plane (cylindrical billboard + hop/waddle animation!)
      const spritePivot = new THREE.Group();
      root.add(spritePivot);

      const tex = loader.load(profile.img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;

      const charPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.25, 2.25),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.12,
          side: THREE.DoubleSide,
        })
      );
      charPlane.position.y = 1.1;
      spritePivot.add(charPlane);

      const startAngle = (idx / EXEC_PROFILES.length) * Math.PI * 2 + 0.3;
      const startRadius = 4.6 + (idx % 3) * 1.9;

      this.registerWalker({
        id: profile.id,
        name: profile.name,
        mesh: root,
        rig: { spritePivot, charPlane, shadow, ring },
        kind: 'chibi_exec',
        radius: startRadius,
        speed: 1.05 + (idx % 3) * 0.24,
        angle: startAngle,
        lines: profile.lines,
      });
    });
  }

  registerWalker(config) {
    const startX = Math.cos(config.angle) * config.radius;
    const startZ = Math.sin(config.angle) * config.radius;
    config.mesh.position.set(startX, 0, startZ);

    const walker = {
      ...config,
      target: this.pickRandomPlazaWaypoint(startX, startZ),
      pauseTimer: Math.random() * 2.2,
      walkPhase: Math.random() * Math.PI * 2,
      facingSign: 1,
      jumpBoost: 0,
      bubbleCooldown: 3 + Math.random() * 14,
      velocity: new THREE.Vector3(),
    };

    // Tag all child meshes for raycast clicking
    config.mesh.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactiveType = 'walker';
        child.userData.walker = walker;
      }
    });

    this.scene.add(config.mesh);
    this.walkers.push(walker);
  }

  pickRandomPlazaWaypoint(curX = 0, curZ = 0) {
    // Pick a pleasant snowy plaza point avoiding tree trunk (r > 4.2) and cottages (r < 10.2)
    for (let tries = 0; tries < 10; tries++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 4.4 + Math.random() * 5.6;
      const tx = Math.cos(ang) * r;
      const tz = Math.sin(ang) * r;
      if (Math.hypot(tx - curX, tz - curZ) > 3.2) {
        return new THREE.Vector3(tx, 0, tz);
      }
    }
    return new THREE.Vector3(5.5, 0, 5.5);
  }

  showSpeechBubble(walker, text, duration = 4.2) {
    // Keep at most 2 ambient bubbles at once so the scene stays clean & uncluttered
    if (this.activeBubbles.size >= 2 && !this.activeBubbles.has(walker.id)) {
      const oldestKey = this.activeBubbles.keys().next().value;
      const old = this.activeBubbles.get(oldestKey);
      if (old && old.el.parentNode) old.el.parentNode.removeChild(old.el);
      this.activeBubbles.delete(oldestKey);
    }

    let entry = this.activeBubbles.get(walker.id);
    if (!entry) {
      const el = document.createElement('div');
      el.className = 'speech-bubble';
      this.bubblesLayer.appendChild(el);
      entry = { el, walker, expiresAt: 0 };
      this.activeBubbles.set(walker.id, entry);
    }
    const speaker = document.createElement('span');
    speaker.className = 'speaker-tag';
    speaker.textContent = walker.name;
    entry.el.replaceChildren(speaker, document.createTextNode(text));
    entry.el.style.opacity = '1';
    entry.expiresAt = this.clock.getElapsedTime() + duration;
  }

  updateSpeechBubbles(elapsed) {
    const temp = new THREE.Vector3();
    for (const [id, entry] of this.activeBubbles.entries()) {
      if (elapsed > entry.expiresAt) {
        entry.el.style.opacity = '0';
        if (elapsed > entry.expiresAt + 0.35) {
          if (entry.el.parentNode) entry.el.parentNode.removeChild(entry.el);
          this.activeBubbles.delete(id);
        }
        continue;
      }

      entry.walker.mesh.getWorldPosition(temp);
      temp.y += entry.walker.kind === 'chibi_exec' ? 2.45 : 2.85;
      temp.project(this.camera);

      if (temp.z > 1) {
        entry.el.style.display = 'none';
      } else {
        entry.el.style.display = 'block';
        const x = (temp.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-temp.y * 0.5 + 0.5) * window.innerHeight;
        entry.el.style.left = `${x}px`;
        entry.el.style.top = `${y}px`;
      }
    }
  }

  buildSnowfall() {
    const snowCount = 1100;
    const positions = new Float32Array(snowCount * 3);
    this.snowVelocities = new Float32Array(snowCount * 3);

    for (let i = 0; i < snowCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
      this.snowVelocities[i * 3] = (Math.random() - 0.5) * 0.35;
      this.snowVelocities[i * 3 + 1] = 0.75 + Math.random() * 0.95;
      this.snowVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
    }

    // Soft round snowflake sprite
    const sc = document.createElement('canvas');
    sc.width = 64;
    sc.height = 64;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    sg.addColorStop(0, 'rgba(255,255,255,1)');
    sg.addColorStop(0.45, 'rgba(235,248,255,0.75)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);
    const snowTex = new THREE.CanvasTexture(sc);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.snowSystem = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: snowTex,
        size: 0.28,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.scene.add(this.snowSystem);
  }

  spawnSparkleBurst(origin, colorHex = 0xffe49e, count = 20) {
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;
      const a = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.4;
      velocities.push(new THREE.Vector3(Math.cos(a) * speed, 1.8 + Math.random() * 2.5, Math.sin(a) * speed));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: colorHex,
      size: 0.22,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    this.sparkleBursts.push({ pts, velocities, age: 0, maxAge: 1.15 });
  }

  // Camera Presets
  setCameraMode(mode, instant = false) {
    this.cameraMode = mode;
    if (mode === 'overview') {
      const pos = new THREE.Vector3(0, 4.9, 15.8);
      const tgt = new THREE.Vector3(0, 3.3, 0);
      if (instant) {
        this.camera.position.copy(pos);
        this.controls.target.copy(tgt);
      } else {
        this.transitionCameraTo(pos, tgt, 1.0);
      }
    } else if (mode === 'tree') {
      this.transitionCameraTo(new THREE.Vector3(4.5, 4.6, 7.6), new THREE.Vector3(0, 4.3, 0), 1.0);
    } else if (mode === 'top') {
      this.transitionCameraTo(new THREE.Vector3(0, 17.5, 13.5), new THREE.Vector3(0, 1.5, 0), 1.1);
    } else if (mode === 'follow') {
      const target = this.walkers[this.followIndex];
      if (target && this.callbacks.onFollowChange) {
        this.callbacks.onFollowChange(target.name);
      }
    }
  }

  setExecutiveNames(names) {
    for (const w of this.walkers) {
      const label = names[w.id];
      if (/^exec_[1-9]$/.test(w.id) && typeof label === 'string' && label.trim()) w.name = label.trim();
    }
    if (this.cameraMode === 'follow' && this.walkers[this.followIndex]) this.onFollowChange?.(this.walkers[this.followIndex].name);
  }

  nextFollowTarget() {
    this.followIndex = (this.followIndex + 1) % this.walkers.length;
    const w = this.walkers[this.followIndex];
    if (w) {
      w.jumpBoost = 1.0;
      this.spawnSparkleBurst(w.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xffe49e, 16);
      const line = w.lines[Math.floor(Math.random() * w.lines.length)];
      this.showSpeechBubble(w, line, 4.0);
      if (this.callbacks.onFollowChange) this.callbacks.onFollowChange(w.name);
    }
  }

  transitionCameraTo(endPos, endTarget, duration = 0.9) {
    this.cameraTransition = {
      startPos: this.camera.position.clone(),
      endPos: endPos.clone(),
      startTarget: this.controls.target.clone(),
      endTarget: endTarget.clone(),
      elapsed: 0,
      duration,
    };
  }

  setSnowEnabled(val) {
    this.snowEnabled = val;
    this.snowSystem.visible = val;
  }

  setWalkEnabled(val) {
    this.walkEnabled = val;
  }

  // Event Binding
  bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.layoutLogoPlaques();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.controls.addEventListener('start', () => {
      this.userInteracting = true;
      this.cameraTransition = null;
    });
    this.controls.addEventListener('end', () => {
      this.userInteracting = false;
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this._lastHoverCheck = 0;
    this.canvas.addEventListener('pointermove', (e) => {
      if (this.userInteracting) return;
      const now = performance.now();
      if (now - this._lastHoverCheck < 60) return;
      this._lastHoverCheck = now;
      this.updatePointer(e);
      const hit = this.raycastInteractive();
      this.canvas.style.cursor = hit ? 'pointer' : 'grab';
      this.hoveredObject = hit ? hit.object : null;
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 7) return; // Was a drag, not a click
      this.updatePointer(e);
      const hit = this.raycastInteractive();
      if (!hit) return;

      const ud = hit.object.userData;
      if (ud.interactiveType === 'card' && ud.card) {
        this.focusCardById(ud.card.id, true);
        if (this.callbacks.onCardClick) this.callbacks.onCardClick(ud.card);
      } else if (ud.interactiveType === 'walker' && ud.walker) {
        const w = ud.walker;
        w.jumpBoost = 1.0;
        w.pauseTimer = 1.6;
        this.spawnSparkleBurst(w.mesh.position.clone().add(new THREE.Vector3(0, 1.35, 0)), 0xffe49e, 22);
        const line = w.lines[Math.floor(Math.random() * w.lines.length)];
        this.showSpeechBubble(w, line, 4.5);
        if (this.callbacks.onWalkerClick) this.callbacks.onWalkerClick(w);
      } else if (ud.interactiveType === 'gift' || (hit.object.parent && hit.object.parent.userData.interactiveType === 'gift')) {
        const g = hit.object.userData.interactiveType === 'gift' ? hit.object : hit.object.parent;
        g.userData.excitedUntil = this.clock.getElapsedTime() + 1.2;
        this.spawnSparkleBurst(g.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0xff6b72, 24);
      }
    });
  }

  updatePointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  raycastInteractive() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const targets = [
      ...this.cardMeshes,
      ...this.walkers.map((w) => w.mesh),
      ...this.giftMeshes,
    ];
    const hits = this.raycaster.intersectObjects(targets, true);
    return hits.length > 0 ? hits[0] : null;
  }

  // Main Update Loop
  updateWalkers(dt, elapsed) {
    const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const followedWalker = this.cameraMode === 'follow' ? this.walkers[this.followIndex] : null;

    for (let i = 0; i < this.walkers.length; i++) {
      const w = this.walkers[i];
      let isMoving = false;

      if (this.walkEnabled) {
        if (w.pauseTimer > 0) {
          w.pauseTimer -= dt;
        } else {
          const toTarget = w.target.clone().sub(w.mesh.position);
          toTarget.y = 0;
          const dist = toTarget.length();

          if (dist < 0.45) {
            w.pauseTimer = 1.0 + Math.random() * 2.4;
            w.target = this.pickRandomPlazaWaypoint(w.mesh.position.x, w.mesh.position.z);
          } else {
            isMoving = true;
            toTarget.normalize();

            // Gentle repulsion from Christmas tree center & other walkers
            const fromCenter = new THREE.Vector3(w.mesh.position.x, 0, w.mesh.position.z);
            const centerDist = fromCenter.length();
            if (centerDist < 4.1 && centerDist > 0.01) {
              toTarget.addScaledVector(fromCenter.normalize(), 1.4);
            }
            for (let j = 0; j < this.walkers.length; j++) {
              if (i === j) continue;
              const diff = w.mesh.position.clone().sub(this.walkers[j].mesh.position);
              diff.y = 0;
              const d = diff.length();
              if (d < 1.65 && d > 0.01) {
                toTarget.addScaledVector(diff.normalize(), (1.65 - d) * 1.1);
              }
            }
            toTarget.normalize();

            const step = w.speed * dt;
            w.velocity.lerp(toTarget.multiplyScalar(w.speed), Math.min(1, dt * 4.5));
            w.mesh.position.x += w.velocity.x * dt;
            w.mesh.position.z += w.velocity.z * dt;

            // Clamp inside plaza ring
            const r = Math.hypot(w.mesh.position.x, w.mesh.position.z);
            if (r > 10.6) {
              w.mesh.position.x *= 10.6 / r;
              w.mesh.position.z *= 10.6 / r;
            }
          }
        }
      }

      // Trigger occasional spontaneous friendly greeting bubble
      w.bubbleCooldown -= dt;
      if (w.bubbleCooldown <= 0) {
        w.bubbleCooldown = 14 + Math.random() * 22;
        if (Math.random() < 0.55) {
          const line = w.lines[Math.floor(Math.random() * w.lines.length)];
          this.showSpeechBubble(w, line, 3.6);
        }
      }

      // Decay click jump boost
      let extraJump = 0;
      if (w.jumpBoost > 0) {
        w.jumpBoost = Math.max(0, w.jumpBoost - dt * 2.2);
        extraJump = Math.sin(w.jumpBoost * Math.PI) * 0.72;
      }

      // Animate character according to type
      if (w.kind === 'chibi_exec') {
        // Cylindrical upright billboard facing camera horizontally
        const dx = this.camera.position.x - w.mesh.position.x;
        const dz = this.camera.position.z - w.mesh.position.z;
        w.rig.spritePivot.rotation.y = Math.atan2(dx, dz);

        if (isMoving) {
          w.walkPhase += dt * (6.8 + w.speed * 1.6);
          const hop = Math.abs(Math.sin(w.walkPhase)) * 0.19;
          const waddle = Math.sin(w.walkPhase) * 0.085;
          const squash = 1 + Math.cos(w.walkPhase * 2) * 0.035;

          w.rig.spritePivot.position.y = hop + extraJump;
          w.rig.charPlane.rotation.z = waddle;
          // Flip gently based on screen-space horizontal movement direction
          const screenMoveX = w.velocity.dot(camRight);
          if (Math.abs(screenMoveX) > 0.15) {
            w.facingSign = screenMoveX >= 0 ? 1 : -1;
          }
          w.rig.charPlane.scale.set(w.facingSign * (2 - squash), squash, 1);
          const shadowScale = Math.max(0.65, 1 - (hop + extraJump) * 0.45);
          w.rig.shadow.scale.setScalar(shadowScale);
        } else {
          // Cute idle breathing + slight joyful bounce
          w.walkPhase += dt * 2.4;
          const idleBob = Math.sin(w.walkPhase) * 0.035;
          w.rig.spritePivot.position.y = Math.max(0, idleBob) + extraJump;
          w.rig.charPlane.rotation.z = Math.sin(w.walkPhase * 0.7) * 0.028;
          w.rig.charPlane.scale.set(w.facingSign, 1 + Math.sin(w.walkPhase) * 0.018, 1);
          w.rig.shadow.scale.setScalar(Math.max(0.65, 1 - extraJump * 0.45));
        }

        // Golden indicator ring if hovered or followed
        const highlight =
          followedWalker === w || (this.hoveredObject && this.hoveredObject.userData.walker === w);
        w.rig.ring.material.opacity = THREE.MathUtils.lerp(
          w.rig.ring.material.opacity,
          highlight ? 0.85 : 0.0,
          dt * 8
        );
      } else {
        // Sculpted 3D Mascots smoothly turn toward their walking velocity!
        if (isMoving && w.velocity.lengthSq() > 0.02) {
          const desiredYaw = Math.atan2(w.velocity.x, w.velocity.z);
          let diff = desiredYaw - w.mesh.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          w.mesh.rotation.y += diff * Math.min(1, dt * 6);
        }

        const speedFactor = isMoving ? 7.8 : 2.6;
        w.walkPhase += dt * speedFactor;

        if (w.kind === 'sculpted_santa') {
          const swing = isMoving ? Math.sin(w.walkPhase) * 0.55 : 0;
          w.rig.leftLeg.rotation.x = swing;
          w.rig.rightLeg.rotation.x = -swing;
          w.rig.leftArm.rotation.x = -swing * 0.7;
          w.rig.rightArm.rotation.z = 0.55 + Math.sin(elapsed * 5.2) * 0.35; // Waving bell!
          w.mesh.position.y = (isMoving ? Math.abs(Math.sin(w.walkPhase)) * 0.12 : 0) + extraJump;
        } else if (w.kind === 'sculpted_reindeer') {
          const trot = isMoving ? Math.sin(w.walkPhase * 1.15) * 0.65 : 0;
          w.rig.legs[0].rotation.x = trot;
          w.rig.legs[3].rotation.x = trot;
          w.rig.legs[1].rotation.x = -trot;
          w.rig.legs[2].rotation.x = -trot;
          w.rig.headGroup.rotation.x = Math.sin(elapsed * 3.0) * 0.09;
          w.rig.tail.rotation.y = Math.sin(elapsed * 9.0) * 0.35;
          w.mesh.position.y = (isMoving ? Math.abs(Math.sin(w.walkPhase * 1.15)) * 0.24 : 0) + extraJump;
        } else if (w.kind === 'sculpted_snowman') {
          const hop = isMoving ? Math.abs(Math.sin(w.walkPhase * 0.85)) * 0.26 : Math.abs(Math.sin(elapsed * 2.2)) * 0.05;
          w.rig.bodyGroup.position.y = hop + extraJump;
          w.rig.bodyGroup.rotation.z = Math.sin(w.walkPhase * 0.85) * (isMoving ? 0.14 : 0.06);
          w.rig.leftArm.rotation.z = Math.sin(elapsed * 4.5) * 0.28;
          w.rig.rightArm.rotation.z = -Math.sin(elapsed * 4.5) * 0.28;
        }
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // Rotate golden star & pulse golden light beam (啟新光束)
    if (this.topStar) {
      this.topStar.rotation.y = elapsed * 0.75;
      this.topStar.scale.setScalar(1 + Math.sin(elapsed * 2.6) * 0.06);
    }
    if (this.lightBeam) {
      this.lightBeam.rotation.y = elapsed * 0.14;
      this.lightBeam.material.opacity = 0.78 + Math.sin(elapsed * 1.7) * 0.18;
    }
    if (this.treeLight) {
      this.treeLight.intensity = 3.0 + Math.sin(elapsed * 3.1) * 0.35;
    }

    // Gentle aurora drift
    this.auroraMeshes.forEach((m, i) => {
      m.rotation.y = elapsed * (i === 0 ? 0.018 : -0.012);
    });

    // Twinkle fairy lights
    for (let i = 0; i < this.fairyLights.length; i++) {
      const b = this.fairyLights[i];
      const s = 0.82 + Math.sin(elapsed * 3.2 + b.userData.phase) * 0.28;
      b.scale.setScalar(s);
    }

    // Rising golden dust around tree
    if (this.goldenDust) {
      const pos = this.goldenDust.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += dt * 0.42;
        if (pos[i + 1] > 9.2) pos[i + 1] = 0.4;
      }
      this.goldenDust.geometry.attributes.position.needsUpdate = true;
      this.goldenDust.rotation.y = elapsed * 0.12;
    }

    // Swaying pinned thank-you cards + hover highlight
    for (const cardMesh of this.cardMeshes) {
      cardMesh.rotation.z = cardMesh.userData.baseRotZ + Math.sin(elapsed * 1.9 + cardMesh.userData.phase) * 0.055;
      const isHovered = this.hoveredObject === cardMesh;
      const targetScale = isHovered ? 1.22 : 1.0;
      cardMesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), dt * 10);
    }

    // Animated gift boxes (subtle playful bounce + click excitement)
    for (const g of this.giftMeshes) {
      const excited = elapsed < g.userData.excitedUntil;
      const freq = excited ? 12 : 2.1;
      const amp = excited ? 0.32 : 0.035;
      const pulse = Math.max(0, Math.sin(elapsed * freq + g.userData.phase));
      g.position.y = pulse * amp;
      g.rotation.z = excited ? Math.sin(elapsed * 18) * 0.16 : Math.sin(elapsed * 1.5 + g.userData.phase) * 0.02;
    }

    // Update all 12 walking characters (9 executives + Santa + Reindeer + Snowman)
    this.updateWalkers(dt, elapsed);

    // Update falling snow
    if (this.snowEnabled && this.snowSystem) {
      const pos = this.snowSystem.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += (this.snowVelocities[i] + Math.sin(elapsed * 0.6 + i) * 0.18) * dt;
        pos[i + 1] -= this.snowVelocities[i + 1] * dt;
        pos[i + 2] += (this.snowVelocities[i + 2] + Math.cos(elapsed * 0.5 + i) * 0.16) * dt;
        if (pos[i + 1] < 0) {
          pos[i + 1] = 22 + Math.random() * 2;
          pos[i] = (Math.random() - 0.5) * 44;
          pos[i + 2] = (Math.random() - 0.5) * 44;
        }
      }
      this.snowSystem.geometry.attributes.position.needsUpdate = true;
    }

    // Update sparkle bursts
    for (let i = this.sparkleBursts.length - 1; i >= 0; i--) {
      const b = this.sparkleBursts[i];
      b.age += dt;
      if (b.age >= b.maxAge) {
        this.scene.remove(b.pts);
        b.pts.geometry.dispose();
        b.pts.material.dispose();
        this.sparkleBursts.splice(i, 1);
        continue;
      }
      const pos = b.pts.geometry.attributes.position.array;
      for (let j = 0; j < b.velocities.length; j++) {
        b.velocities[j].y -= 4.5 * dt;
        pos[j * 3] += b.velocities[j].x * dt;
        pos[j * 3 + 1] += b.velocities[j].y * dt;
        pos[j * 3 + 2] += b.velocities[j].z * dt;
      }
      b.pts.geometry.attributes.position.needsUpdate = true;
      b.pts.material.opacity = 1 - b.age / b.maxAge;
    }

    // Camera transitions & modes
    if (this.cameraTransition) {
      const tr = this.cameraTransition;
      tr.elapsed += dt;
      const t = Math.min(1, tr.elapsed / tr.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(tr.startPos, tr.endPos, ease);
      this.controls.target.lerpVectors(tr.startTarget, tr.endTarget, ease);
      if (t >= 1) this.cameraTransition = null;
    } else if (!this.userInteracting) {
      if (this.cameraMode === 'tree') {
        const ang = elapsed * 0.22;
        const desired = new THREE.Vector3(Math.sin(ang) * 8.4, 4.7 + Math.sin(elapsed * 0.5) * 0.4, Math.cos(ang) * 8.4);
        this.camera.position.lerp(desired, dt * 1.8);
        this.controls.target.lerp(new THREE.Vector3(0, 4.3, 0), dt * 2.5);
      } else if (this.cameraMode === 'follow') {
        const target = this.walkers[this.followIndex];
        if (target) {
          const wp = target.mesh.position;
          const lookAt = new THREE.Vector3(wp.x, 1.45, wp.z);
          const radial = new THREE.Vector3(wp.x, 0, wp.z).normalize();
          const desiredCam = new THREE.Vector3(
            wp.x + radial.x * 4.8 + 1.2,
            2.95,
            wp.z + radial.z * 4.8 + 1.2
          );
          this.camera.position.lerp(desiredCam, dt * 2.2);
          this.controls.target.lerp(lookAt, dt * 4.0);
        }
      }
    }

    this.controls.update();
    this.updateSpeechBubbles(elapsed);
    this.renderer.render(this.scene, this.camera);
  }
}
