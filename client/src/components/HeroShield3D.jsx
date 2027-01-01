import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShieldCheck } from 'lucide-react';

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

function createShieldShape(scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.55 * scale);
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
    0.9 * scale,
    -0.9 * scale,
    0,
    -1.62 * scale
  );
  shape.bezierCurveTo(
    -0.9 * scale,
    -0.9 * scale,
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
    1.55 * scale
  );
  return shape;
}

function FallbackShield() {
  return (
    <div className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
      <div className="absolute inset-0 animate-spinSlow rounded-full border border-dashed border-[#F59E0B]/45" />
      <div className="absolute inset-6 rounded-full border border-[#FFC857]/35" />
      <div className="absolute inset-12 rounded-full bg-gradient-to-br from-[#F59E0B]/20 via-[#FFC857]/10 to-transparent blur-xl" />
      <div className="relative flex h-36 w-36 items-center justify-center rounded-3xl border border-[#F59E0B]/55 bg-[#22272D]/85 shadow-glow-amber">
        <ShieldCheck className="h-16 w-16 text-[#FFC857]" />
      </div>
    </div>
  );
}

export default function HeroShield3D() {
  const mountRef = useRef(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return undefined;
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglOk(false);
      return undefined;
    }

    const width = mount.clientWidth || 380;
    const height = mount.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const handleLost = (e) => {
      e.preventDefault();
      setWebglOk(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 0.08, 6.95);

    // Cinematic Titanium & Gold Lighting
    scene.add(new THREE.AmbientLight(0xd9dee5, 0.72));
    const keyLight = new THREE.PointLight(0xffc857, 26, 22);
    keyLight.position.set(3.2, 2.6, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf59e0b, 20, 20);
    rimLight.position.set(-3.6, -1.6, 3.2);
    scene.add(rimLight);

    const coolRim = new THREE.PointLight(0xd9dee5, 10, 16);
    coolRim.position.set(0, 3.5, -2.5);
    scene.add(coolRim);

    const root = new THREE.Group();
    scene.add(root);

    // Outer Dark Titanium Shield Shell
    const outerGeo = new THREE.ExtrudeGeometry(createShieldShape(1.08), {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.075,
      bevelSegments: 3,
      curveSegments: 26,
    });
    outerGeo.center();

    const outerMesh = new THREE.Mesh(
      outerGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0x22272d,
        emissive: 0x452800,
        emissiveIntensity: 0.25,
        metalness: 0.85,
        roughness: 0.26,
        transparent: true,
        opacity: 0.84,
      })
    );
    root.add(outerMesh);

    const outerEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(outerGeo, 14),
      new THREE.LineBasicMaterial({
        color: 0xffc857,
        transparent: true,
        opacity: 0.92,
      })
    );
    root.add(outerEdges);

    // Inner Amber Holographic Bezel
    const innerGeo = new THREE.ExtrudeGeometry(createShieldShape(0.76), {
      depth: 0.4,
      bevelEnabled: false,
      curveSegments: 18,
    });
    innerGeo.center();
    const innerEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(innerGeo, 16),
      new THREE.LineBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.9,
      })
    );
    root.add(innerEdges);

    // Pulsing Golden AI Core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffc857,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.55,
        metalness: 0.4,
        roughness: 0.12,
      })
    );
    core.position.z = 0.08;
    root.add(core);

    const coreWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.6, 0)),
      new THREE.LineBasicMaterial({
        color: 0xd9dee5,
        transparent: true,
        opacity: 0.72,
      })
    );
    coreWire.position.z = 0.08;
    root.add(coreWire);

    // Concentric Golden Orbital Rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.08, 0.026, 12, 88),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 })
    );
    ring1.rotation.set(Math.PI * 0.36, 0.2, 0);
    root.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.42, 0.016, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.48 })
    );
    ring2.rotation.set(-Math.PI * 0.32, Math.PI * 0.22, 0);
    root.add(ring2);

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.014, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0xd9dee5, transparent: true, opacity: 0.4 })
    );
    ring3.rotation.set(Math.PI * 0.5, 0.15, 0);
    root.add(ring3);

    // Orbiting golden & metallic telemetry nodes
    const orbitGroup = new THREE.Group();
    const orbitColors = [0xffc857, 0xf59e0b, 0xd9dee5];
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 2.08 + (i % 2) * 0.34;
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 12, 12),
        new THREE.MeshBasicMaterial({ color: orbitColors[i % orbitColors.length] })
      );
      node.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * 0.88,
        Math.sin(angle) * radius * 0.65
      );
      orbitGroup.add(node);
    }
    root.add(orbitGroup);

    // Local golden sparkle halo around shield
    const sparkCount = 70;
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i += 1) {
      const r = 1.65 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      sparkPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      sparkPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.85;
      sparkPos[i * 3 + 2] = r * Math.cos(phi) * 0.7;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparks = new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({
        color: 0xffc857,
        size: 0.055,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    root.add(sparks);

    const target = { rx: 0, ry: 0 };
    const onMove = (e) => {
      const rect = mount.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      target.ry = THREE.MathUtils.clamp(nx, -1.2, 1.2) * 0.5;
      target.rx = THREE.MathUtils.clamp(-ny, -1.2, 1.2) * 0.28;
    };
    const onLeave = () => {
      target.rx = 0;
      target.ry = 0;
    };
    mount.addEventListener('pointermove', onMove, { passive: true });
    mount.addEventListener('pointerleave', onLeave, { passive: true });

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 380;
      const h = mount.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    renderer.render(scene, camera);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      root.rotation.y += (target.ry + Math.sin(t * 0.65) * 0.28 - root.rotation.y) * 0.06;
      root.rotation.x += (target.rx + Math.cos(t * 0.48) * 0.055 - root.rotation.x) * 0.06;
      root.position.y = Math.sin(t * 1.05) * 0.14;

      core.rotation.y = t * 1.05;
      core.rotation.x = t * 0.65;
      core.scale.setScalar(1 + Math.sin(t * 2.3) * 0.09);
      coreWire.rotation.y = -t * 0.78;
      coreWire.rotation.z = t * 0.35;

      ring1.rotation.z = t * 0.32;
      ring2.rotation.z = -t * 0.26;
      ring3.rotation.z = t * 0.4;
      orbitGroup.rotation.y = t * 0.35;
      sparks.rotation.y = -t * 0.18;

      keyLight.position.x = Math.cos(t * 0.55) * 3.9;
      keyLight.position.y = 2.0 + Math.sin(t * 0.85) * 1.2;

      renderer.render(scene, camera);
    };

    if (!prefersReducedMotion) {
      animate();
    }

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      mount.removeEventListener('pointermove', onMove);
      mount.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglOk) {
    return <FallbackShield />;
  }

  return (
    <div className="relative mx-auto flex h-[320px] w-full max-w-[440px] items-center justify-center sm:h-[390px] lg:h-[430px]">
      <div className="pointer-events-none absolute inset-10 rounded-full bg-gradient-to-br from-[#F59E0B]/20 via-[#FFC857]/12 to-transparent blur-[70px]" />
      <div ref={mountRef} className="relative h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
