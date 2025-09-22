import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';

const App = () => {
  const canvasRef = useRef(null);
  const tunnelRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize the tunnel effect
    tunnelRef.current = new Tube(canvasRef.current);

    // Cleanup on unmount
    return () => {
      if (tunnelRef.current) {
        // Clean up Three.js resources
        tunnelRef.current.cleanup();
      }
    };
  }, []);

  return (
    <div className="demo">
      <main>
        <header>
          <h2>enlaps</h2>
          <h1>Something <b>really cool</b> is<br /> coming <b>very soon</b>.</h1>
          <p>Lorem ipsum dolor sit amet. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
          <span>Consectetur adipiscing elit, sed do eiusmod tempor incididunt !</span>
          <button>Notify me !</button>
        </header>
        <div className="overlay"></div>
        <div className="content">
          <canvas ref={canvasRef} id="scene" className="clickable"></canvas>
        </div>
      </main>
    </div>
  );
};

class Tube {
  constructor(canvas) {
    this.canvas = canvas;
    this.animationId = null;
    this.init();
    this.createMesh();
    this.handleEvents();
    this.animationId = window.requestAnimationFrame(this.render.bind(this));
  }

  init() {
    this.ww = window.innerWidth;
    this.wh = window.innerHeight;
    this.isMobile = this.ww < 500;
    
    this.speed = 1;
    this.prevTime = 0;

    this.mouse = {
      position: new THREE.Vector2(this.ww * 0.5, this.wh * 0.7),
      ratio: new THREE.Vector2(0, 0),
      target: new THREE.Vector2(this.ww * 0.5, this.wh * 0.7)
    };

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      canvas: this.canvas
    });

    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(this.ww, this.wh);

    this.camera = new THREE.PerspectiveCamera(15, this.ww / this.wh, 0.01, 100);
    this.camera.rotation.y = Math.PI;
    this.camera.position.z = 0.35;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x000d25, 0.05, 1.6);

    const light = new THREE.PointLight(0xffffff, 1, 100);
    light.position.set(0, 0, 0);
    light.castShadow = true;
    this.scene.add(light);

    this.addParticle();

      const loader = new FontLoader();
  loader.load(
    'https://threejs.org/examples/fonts/helvetiker_regular.typeface.json',
    (font) => {
      this.font = font;
      this.addParticle(); // only after font is ready
    }
  );
  }

  handleEvents() {
    this.onResize = this.onResize.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);

    window.addEventListener("resize", this.onResize, false);
    document.body.addEventListener("mousemove", this.onMouseMove, false);
    document.body.addEventListener("touchmove", this.onMouseMove, false);
    document.body.addEventListener("touchstart", this.onMouseDown, false);
    document.body.addEventListener("mousedown", this.onMouseDown, false);
    document.body.addEventListener("mouseup", this.onMouseUp, false);
    document.body.addEventListener("mouseleave", this.onMouseUp, false);
    document.body.addEventListener("touchend", this.onMouseUp, false);
    window.addEventListener("mouseout", this.onMouseUp, false);
  }

addParticle() {
  this.particles = [];
  for (let i = 0; i < (this.isMobile ? 70 : 150); i++) {
    this.particles.push(new Particule(this.scene, false, this.font));
  }
}


  createMesh() {
    const points = [];
    
    this.scene.remove(this.tubeMesh);

    for (let i = 0; i < 5; i += 1) {
      points.push(new THREE.Vector3(0, 0, 2.5 * (i / 4)));
    }
    points[4].y = -0.06;

    this.curve = new THREE.CatmullRomCurve3(points);
    this.curve.type = "catmullrom";

    // Create spline mesh for reference
    const splineGeometry = new THREE.BufferGeometry().setFromPoints(this.curve.getPoints(70));
    this.splineMesh = new THREE.Line(splineGeometry, new THREE.LineBasicMaterial());

    this.tubeMaterial = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      color: 0xffffff
    });

    this.tubeGeometry = new THREE.TubeGeometry(this.curve, 70, 0.02, 30, false);
    this.tubeMesh = new THREE.Mesh(this.tubeGeometry, this.tubeMaterial);

    this.scene.add(this.tubeMesh);
  }

  onMouseDown() {
    this.mousedown = true;
  }

  onMouseUp() {
    this.mousedown = false;
  }

  onResize() {
    this.ww = window.innerWidth;
    this.wh = window.innerHeight;
    this.isMobile = this.ww < 500;

    this.camera.aspect = this.ww / this.wh;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.ww, this.wh);
  }

  onMouseMove(e) {
    if (e.type === "mousemove") {
      this.mouse.target.x = e.clientX;
      this.mouse.target.y = e.clientY;
    } else {
      this.mouse.target.x = e.touches[0].clientX;
      this.mouse.target.y = e.touches[0].clientY;
    }
  }

  updateCameraPosition() {
    this.mouse.position.x += (this.mouse.target.x - this.mouse.position.x) / 30;
    this.mouse.position.y += (this.mouse.target.y - this.mouse.position.y) / 30;

    this.mouse.ratio.x = this.mouse.position.x / this.ww;
    this.mouse.ratio.y = this.mouse.position.y / this.wh;

    this.camera.rotation.z = this.mouse.ratio.x * 1 - 0.05;
    this.camera.rotation.y = Math.PI - (this.mouse.ratio.x * 0.3 - 0.15);
    this.camera.position.x = this.mouse.ratio.x * 0.044 - 0.025;
    this.camera.position.y = this.mouse.ratio.y * 0.044 - 0.025;
  }

  updateCurve() {
    // Update curve points based on mouse position first
    this.curve.points[2].x = 0.6 * (1 - this.mouse.ratio.x) - 0.3;
    this.curve.points[3].x = 0;
    this.curve.points[4].x = 0.6 * (1 - this.mouse.ratio.x) - 0.3;

    this.curve.points[2].y = 0.6 * (1 - this.mouse.ratio.y) - 0.3;
    this.curve.points[3].y = 0;
    this.curve.points[4].y = 0.6 * (1 - this.mouse.ratio.y) - 0.3;

    // Recreate the tube geometry with the updated curve
    this.scene.remove(this.tubeMesh);
    this.tubeGeometry.dispose();
    
    this.tubeGeometry = new THREE.TubeGeometry(this.curve, 70, 0.02, 30, false);
    this.tubeMesh = new THREE.Mesh(this.tubeGeometry, this.tubeMaterial);
    this.scene.add(this.tubeMesh);

    // Update spline mesh for particle reference
    const newSplinePoints = this.curve.getPoints(70);
    this.splineMesh.geometry.setFromPoints(newSplinePoints);
  }

  render(time) {
    this.updateCameraPosition();
    this.updateCurve();

    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].update(this);
      if (this.particles[i].burst && this.particles[i].percent > 1) {
        this.particles.splice(i, 1);
        i--;
      }
    }

    // When mouse down, add particles
if (this.mousedown) {
  if (time - this.prevTime > 20) {
    this.prevTime = time;
    this.particles.push(new Particule(this.scene, true, this.font));

    if (!this.isMobile) {
      this.particles.push(new Particule(this.scene, true, this.font));
      this.particles.push(new Particule(this.scene, true, this.font));
    }
  }
}


    this.renderer.render(this.scene, this.camera);
    this.animationId = window.requestAnimationFrame(this.render.bind(this));
  }

  cleanup() {
    if (this.animationId) {
      window.cancelAnimationFrame(this.animationId);
    }
    
    // Remove event listeners
    window.removeEventListener("resize", this.onResize);
    document.body.removeEventListener("mousemove", this.onMouseMove);
    document.body.removeEventListener("touchmove", this.onMouseMove);
    document.body.removeEventListener("touchstart", this.onMouseDown);
    document.body.removeEventListener("mousedown", this.onMouseDown);
    document.body.removeEventListener("mouseup", this.onMouseUp);
    document.body.removeEventListener("mouseleave", this.onMouseUp);
    document.body.removeEventListener("touchend", this.onMouseUp);
    window.removeEventListener("mouseout", this.onMouseUp);

    // Dispose of Three.js resources
    if (this.renderer) {
      this.renderer.dispose();
    }
    
    if (this.scene) {
      this.scene.traverse((child) => {
        if (child.geometry) {
          child.geometry.dispose();
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(material => material.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    }
  }
}

class Particule {
  constructor(scene, burst, font) {
    const radius = Math.random() * 0.002 + 0.0003;
    this.group = new THREE.Group();

    const textsArray = [
      // Capital letters
      "A","B","C","D","E","F","G","H","I","J","K","L","M",
      "N","O","P","Q","R","S","T","U","V","W","X","Y","Z",
      // Small letters
      "a","b","c","d","e","f","g","h","i","j","k","l","m",
      "n","o","p","q","r","s","t","u","v","w","x","y","z",
      // Texts
      "Hello", "World", "Website", "Portfolio", "3D", "Text", "UI", "Design",
      "UX", "Frontend", "HTML", "CSS", "JavaScript",
      "TypeScript", "React", "Vue", "Angular", "Svelte", "NextJS", "Vite",
      "Web", "Tailwind", "Bootstrap",
      "Component", "Layout", "Grid", "Flexbox", "Responsive", "Animation",
      "Canvas", "SVG", "ThreeJS", "WebGL", "Shader", "Prototype", "Wireframe",
      "Figma", "Color", "Typography", "Icon", "Button",
      "Form", "Input", "Navbar", "Footer", "Card", "Dashboard", "Landing",
       "Background", "Gradient",
    ];
    const randomText = textsArray[Math.floor(Math.random() * textsArray.length)];

    // buildText will use TextGeometry when font is provided, otherwise fallback to sprite
    this.buildText(randomText, font);

    this.group.scale.set(radius, radius, 0.00001);
    this.group.position.set(0, 0, 1.5);
    this.percent = burst ? 0.2 : Math.random();
    this.burst = !!burst;

    this.offset = new THREE.Vector3(
      (Math.random() - 0.5) * 0.025,
      (Math.random() - 0.5) * 0.025,
      0
    );

    this.speed = Math.random() * 0.0004 + 0.0001;
    if (this.burst) {
      this.speed += 0.003;
      this.group.scale.multiplyScalar(1.4);
    }

    this.rotate = new THREE.Vector3(
      -Math.random() * 0.1 + 0.01,
      0,
      Math.random() * 0.01
    );

    this.pos = new THREE.Vector3(0, 0, 0);
    scene.add(this.group);
  }

  buildText(text, font) {
    if (!font) {
      // if user forgot to pass the font, fallback to canvas sprite (see option B code).
      console.warn('No font passed to Particule — falling back to canvas sprite.');
      this.buildTextSprite(text);
      return;
    }

    // Create geometry using imported TextGeometry (NOT THREE.TextGeometry)
    const geom = new TextGeometry(text, {
      font: font,
      size: 1.0,        // world units (tweak to taste)
      height: 0.12,
      curveSegments: 6,
      bevelEnabled: false
    });

    // Center the geometry (use geom.center() if available)
    if (geom.center) {
      geom.center();
    } else {
      geom.computeBoundingBox();
      const b = geom.boundingBox.getCenter(new THREE.Vector3());
      geom.translate(-b.x, -b.y, -b.z);
    }

    const mat = new THREE.MeshPhongMaterial({
      color: new THREE.Color(Math.random(), Math.random(), Math.random()),
      flatShading: true
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
  }

  // lightweight canvas-to-texture fallback (see option B for full class alternative)
buildTextSprite(text) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 256;
  canvas.height = 128;

  ctx.fillStyle = `hsl(${Math.random() * 360}, 70%, 60%)`;
  ctx.font = '64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.2, 0.1, 1); // adjust to taste
  this.group.add(sprite);
}


  update(tunnel) {
    this.percent += this.speed * (this.burst ? 1 : tunnel.speed);
    this.pos = tunnel.curve.getPoint(1 - (this.percent % 1)).add(this.offset);
    this.group.position.copy(this.pos);
    this.group.rotation.x += this.rotate.x;
    this.group.rotation.y += this.rotate.y;
    this.group.rotation.z += this.rotate.z;
  }
}


export default App;