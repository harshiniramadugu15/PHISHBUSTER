import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronRight, Shield, Lock } from 'lucide-react';

const INTRO_SESSION_KEY = 'phishbuster_intro_seen_v1';

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;

  // Always respect reduced-motion preference
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }

  // Allow instant replay during demos via ?intro=1
  const params = new URLSearchParams(window.location.search);
  if (params.get('intro') === '1') {
    return true;
  }

  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors (private mode / strict browsers)
  }
}

function createShieldShape(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.56 * scale);
  shape.bezierCurveTo(
    0.58 * scale,
    1.36 * scale,
    1.12 * scale,
    1.16 * scale,
    1.28 * scale,
    1.0 * scale
  );
  shape.bezierCurveTo(
    1.28 * scale,
    -0.02 * scale,
    0.92 * scale,
    -0.88 * scale,
    0,
    -1.62 * scale
  );
  shape.bezierCurveTo(
    -0.92 * scale,
    -0.88 * scale,
    -1.28 * scale,
    -0.02 * scale,
    -1.28 * scale,
    1.0 * scale
  );
  shape.bezierCurveTo(
    -1.12 * scale,
    1.16 * scale,
    -0.58 * scale,
    1.36 * scale,
    0,
    1.56 * scale
  );
  return shape;
}

function createRoundedRectShape(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const s = new THREE.Shape();
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function CinematicIntro3D() {
  const [visible, setVisible] = useState(() => shouldPlayIntro());
  const [phase, setPhase] = useState('shield'); // 'shield' | 'title' | 'exit'
  const [webglOk, setWebglOk] = useState(true);
  const canvasHostRef = useRef(null);
  const dismissedRef = useRef(false);
  const phaseRef = useRef('shield');
  const timersRef = useRef([]);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    markIntroSeen();
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    phaseRef.current = 'exit';
    setPhase('exit');
    const hideId = window.setTimeout(() => {
      setVisible(false);
    }, 620);
    timersRef.current.push(hideId);
  }, []);

  // Choreography timeline (~5.3s total) + Escape key shortcut
  useEffect(() => {
    if (!visible) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const titleTimer = window.setTimeout(() => {
      if (dismissedRef.current) return;
      phaseRef.current = 'title';
      setPhase('title');
    }, 1800);

    const exitTimer = window.setTimeout(() => {
      if (dismissedRef.current) return;
      dismiss();
    }, 4700);

    timersRef.current.push(titleTimer, exitTimer);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [visible, dismiss]);

  // Three.js cinematic shield + padlock + golden light trails scene
  useEffect(() => {
    if (!visible) return undefined;
    const host = canvasHostRef.current;
    if (!host) return undefined;

    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglOk(false);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x111315, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    host.appendChild(renderer.domElement);

    const onLost = (e) => {
      e.preventDefault();
      setWebglOk(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x111315, 0.06);

    const camera = new THREE.PerspectiveCamera(
      44,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    camera.position.set(0, 0.25, 10.6);

    // Cinematic studio lighting for polished gold & dark titanium reflections
    scene.add(new THREE.AmbientLight(0xd9dee5, 0.65));

    const keyLight = new THREE.DirectionalLight(0xffdca0, 2.2);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const sweepLight = new THREE.PointLight(0xffc857, 30, 26);
    sweepLight.position.set(-4, 2, 5);
    scene.add(sweepLight);

    const rimAmber = new THREE.PointLight(0xf59e0b, 24, 22);
    rimAmber.position.set(4.2, -1.6, 3.8);
    scene.add(rimAmber);

    const backCool = new THREE.PointLight(0xd9dee5, 12, 20);
    backCool.position.set(0, 2.8, -3.5);
    scene.add(backCool);

    const root = new THREE.Group();
    scene.add(root);

    // 1. Futuristic golden perspective digital grid floor
    const grid = new THREE.GridHelper(48, isMobile ? 20 : 30, 0xf59e0b, 0x2c3036);
    grid.position.y = -2.85;
    grid.material.opacity = 0.28;
    grid.material.transparent = true;
    scene.add(grid);

    // 2. Hero Shield Assembly (brushed gold bezel + dark titanium armor + padlock)
    const shieldGroup = new THREE.Group();
    const shieldScale = isMobile ? 0.86 : 1.04;
    shieldGroup.scale.setScalar(shieldScale);
    root.add(shieldGroup);

    // Outer polished brushed-gold shield rim
    const goldShieldGeo = new THREE.ExtrudeGeometry(createShieldShape(1.08), {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.095,
      bevelSize: 0.07,
      bevelSegments: 4,
      curveSegments: 28,
    });
    goldShieldGeo.center();

    const brushedGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf5a623,
      emissive: 0x4b2a00,
      emissiveIntensity: 0.28,
      metalness: 0.92,
      roughness: 0.22,
    });
    const goldShieldMesh = new THREE.Mesh(goldShieldGeo, brushedGoldMat);
    shieldGroup.add(goldShieldMesh);

    const goldEdgeLines = new THREE.LineSegments(
      new THREE.EdgesGeometry(goldShieldGeo, 16),
      new THREE.LineBasicMaterial({
        color: 0xffc857,
        transparent: true,
        opacity: 0.85,
      })
    );
    shieldGroup.add(goldEdgeLines);

    // Recessed dark titanium armor plate
    const armorGeo = new THREE.ExtrudeGeometry(createShieldShape(0.86), {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 24,
    });
    armorGeo.center();

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x22272d,
      emissive: 0x16191d,
      emissiveIntensity: 0.18,
      metalness: 0.78,
      roughness: 0.34,
    });
    const armorMesh = new THREE.Mesh(armorGeo, titaniumMat);
    armorMesh.position.z = 0.035;
    shieldGroup.add(armorMesh);

    const innerRimEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(armorGeo, 20),
      new THREE.LineBasicMaterial({
        color: 0xffc857,
        transparent: true,
        opacity: 0.55,
      })
    );
    innerRimEdges.position.z = 0.04;
    shieldGroup.add(innerRimEdges);

    // 3. Central 3D Golden Padlock Symbol
    const lockGroup = new THREE.Group();
    lockGroup.position.set(0, -0.06, 0.28);
    shieldGroup.add(lockGroup);

    // Padlock body with classic keyhole cutout
    const bodyShape = createRoundedRectShape(0.76, 0.62, 0.11);
    const keyhole = new THREE.Path();
    keyhole.absarc(0, 0.07, 0.095, -Math.PI * 0.32, Math.PI * 1.32, false);
    keyhole.lineTo(-0.068, -0.175);
    keyhole.lineTo(0.068, -0.175);
    keyhole.closePath();
    bodyShape.holes.push(keyhole);

    const lockBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 16,
    });
    lockBodyGeo.center();

    const brightGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffc857,
      emissive: 0xb46200,
      emissiveIntensity: 0.48,
      metalness: 0.9,
      roughness: 0.18,
    });
    const lockBody = new THREE.Mesh(lockBodyGeo, brightGoldMat);
    lockGroup.add(lockBody);

    // Padlock shackle
    const shackleGeo = new THREE.TorusGeometry(0.24, 0.062, 16, 36, Math.PI);
    const shackle = new THREE.Mesh(shackleGeo, brightGoldMat);
    shackle.position.set(0, 0.34, 0);
    lockGroup.add(shackle);

    const shackleLegGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.22, 14);
    const leftLeg = new THREE.Mesh(shackleLegGeo, brightGoldMat);
    leftLeg.position.set(-0.24, 0.24, 0);
    const rightLeg = new THREE.Mesh(shackleLegGeo, brightGoldMat);
    rightLeg.position.set(0.24, 0.24, 0);
    lockGroup.add(leftLeg, rightLeg);

    // Subtle glowing amber disc behind padlock
    const lockGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.75, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    lockGlow.position.z = -0.07;
    lockGroup.add(lockGlow);

    // 4. Sweeping Golden Data Light Trails
    const trailMaterials = [];
    const buildTrail = (points, radius, color, opacity) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const geo = new THREE.TubeGeometry(curve, 64, radius, 8, false);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      trailMaterials.push({ mat, baseOpacity: opacity });
      return new THREE.Mesh(geo, mat);
    };

    const trailsGroup = new THREE.Group();
    trailsGroup.add(
      buildTrail(
        [
          new THREE.Vector3(-6.2, -0.5, -1.6),
          new THREE.Vector3(-3.0, 0.45, 0.6),
          new THREE.Vector3(-0.2, -0.1, 1.3),
          new THREE.Vector3(3.1, 0.85, -0.3),
          new THREE.Vector3(6.4, 0.15, -1.8),
        ],
        0.018,
        0xffc857,
        0.65
      )
    );
    trailsGroup.add(
      buildTrail(
        [
          new THREE.Vector3(-5.8, 0.65, -2.1),
          new THREE.Vector3(-2.6, -0.7, 0.4),
          new THREE.Vector3(0.4, 0.35, -0.8),
          new THREE.Vector3(3.2, -0.3, 0.5),
          new THREE.Vector3(6.0, 1.15, -1.9),
        ],
        0.014,
        0xf59e0b,
        0.5
      )
    );
    trailsGroup.add(
      buildTrail(
        [
          new THREE.Vector3(-4.8, -1.2, -1.4),
          new THREE.Vector3(-1.8, -0.25, -1.2),
          new THREE.Vector3(1.6, 0.1, -0.9),
          new THREE.Vector3(4.9, -0.75, -1.3),
        ],
        0.01,
        0xd9dee5,
        0.28
      )
    );
    root.add(trailsGroup);

    // 5. Floating Golden Particles
    const particleCount = isMobile ? 120 : 260;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0xffc857),
      new THREE.Color(0xf59e0b),
      new THREE.Color(0xd9dee5),
    ];

    for (let i = 0; i < particleCount; i += 1) {
      pPositions[i * 3] = (Math.random() - 0.5) * 18;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1;
      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: isMobile ? 0.055 : 0.068,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(particles);

    // Subtle mouse parallax
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // Phase 1 (0 -> 1.8s): Shield approaches & turns smoothly toward viewer
      // Phase 2 (1.8 -> 4.7s): Shield recedes slightly & softens behind PHISHBUSTER
      // Phase 3 (exit): Smooth zoom-out reveal
      const approach = easeOutCubic(Math.min(1, t / 1.9));
      const recede = easeInOutCubic(Math.min(1, Math.max(0, (t - 1.75) / 1.35)));
      const exiting = phaseRef.current === 'exit';

      const targetZ = exiting ? 11.8 : 10.6 - approach * 4.55 + recede * 2.1;
      camera.position.z += (targetZ - camera.position.z) * 0.08;
      camera.position.x = pointer.x * 0.35;
      camera.position.y = 0.22 + pointer.y * 0.2 - recede * 0.08;
      camera.lookAt(0, 0.02, 0);

      // Shield rotation & gentle hover
      const introSpin = (1 - approach) * -0.85;
      shieldGroup.rotation.y = introSpin + Math.sin(t * 0.85) * 0.14 + pointer.x * 0.18;
      shieldGroup.rotation.x = Math.cos(t * 0.65) * 0.05 - pointer.y * 0.1;
      shieldGroup.position.y = Math.sin(t * 1.15) * 0.08;

      // Slightly soften shield opacity/emissive when title emerges in front
      brushedGoldMat.emissiveIntensity = 0.28 + (1 - recede) * 0.2 - recede * 0.08;
      lockGlow.material.opacity = 0.16 + Math.sin(t * 3.1) * 0.04;

      // Dynamic golden sweep light crossing shield face
      sweepLight.position.x = Math.sin(t * 1.35) * 5.2;
      sweepLight.position.y = 1.6 + Math.cos(t * 0.9) * 1.1;

      // Gently animate ribbons and particles
      trailsGroup.rotation.z = Math.sin(t * 0.45) * 0.06;
      trailMaterials.forEach(({ mat, baseOpacity }, i) => {
        const fade = 1 - recede * 0.32;
        mat.opacity = baseOpacity * fade * (0.85 + Math.sin(t * 2 + i) * 0.15);
      });

      particles.rotation.y = t * 0.03;
      particles.position.y = (t * 0.14) % 1.4;
      grid.position.z = (t * 0.7) % (48 / (isMobile ? 20 : 30));

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="PhishBuster opening animation"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#111315] transition-all duration-700 ${
        phase === 'exit' ? 'intro-exit pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient Obsidian & Gold Backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_48%,rgba(245,158,11,0.16),rgba(17,19,21,0.92)_68%,#111315_100%)]" />

      {/* Three.js Canvas Layer */}
      {webglOk ? (
        <div
          ref={canvasHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        />
      ) : (
        /* Graceful fallback if WebGL is unavailable */
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="titanium-grid-overlay absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]" />
          <div
            className={`relative flex h-44 w-44 items-center justify-center rounded-full border border-[#F59E0B]/40 bg-[#1B1F23]/80 shadow-glow-amber transition-all duration-1000 ${
              phase === 'title' ? 'scale-90 opacity-45' : 'scale-100 opacity-100'
            }`}
          >
            <Shield className="h-24 w-24 text-[#F59E0B]" strokeWidth={1.5} />
            <Lock className="absolute h-9 w-9 text-[#FFC857]" strokeWidth={2} />
          </div>
        </div>
      )}

      {/* Title Launch Overlay (emerges from behind the 3D shield) */}
      <div className="pointer-events-none relative z-10 flex w-full max-w-5xl flex-col items-center px-6 text-center">
        <div
          className={`transition-all duration-1000 ease-out ${
            phase === 'title' || phase === 'exit'
              ? 'intro-title-visible'
              : 'intro-title-hidden'
          }`}
        >
          <div className="relative inline-block overflow-hidden px-2 py-1">
            <h1 className="intro-title-metallic font-cyber text-[clamp(2rem,8vw,5.4rem)] font-extrabold leading-none tracking-[0.14em] sm:tracking-[0.2em]">
              PHISHBUSTER
            </h1>
            {(phase === 'title' || phase === 'exit') && (
              <span aria-hidden="true" className="intro-light-sweep" />
            )}
          </div>

          <p
            className={`mt-4 font-display text-[clamp(0.7rem,2.1vw,1.1rem)] font-medium uppercase tracking-[0.26em] text-[#D9DEE5] transition-all duration-700 delay-300 sm:tracking-[0.34em] ${
              phase === 'title' || phase === 'exit'
                ? 'translate-y-0 opacity-100'
                : 'translate-y-4 opacity-0'
            }`}
          >
            Your Digital World. Your Security.
          </p>
        </div>
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-6 right-6 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#D9DEE5]/30 bg-[#1B1F23]/75 px-4 py-2 text-xs font-medium tracking-wide text-[#D9DEE5] backdrop-blur-md transition hover:border-[#F59E0B]/70 hover:bg-[#22272D] hover:text-[#FFC857] focus-visible:outline-[#FFC857]"
      >
        Skip Intro
        <ChevronRight className="h-3.5 w-3.5" />
      </button>

      {/* Subtle Progress Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/5">
        <div className="intro-progress-bar h-full bg-gradient-to-r from-[#F59E0B] via-[#FFC857] to-[#F59E0B]" />
      </div>
    </div>
  );
}
