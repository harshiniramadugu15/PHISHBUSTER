import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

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
    0.55 * scale,
    1.38 * scale,
    1.1 * scale,
    1.18 * scale,
    1.28 * scale,
    1.05 * scale
  );
  shape.bezierCurveTo(
    1.28 * scale,
    0.05 * scale,
    0.92 * scale,
    -0.88 * scale,
    0,
    -1.6 * scale
  );
  shape.bezierCurveTo(
    -0.92 * scale,
    -0.88 * scale,
    -1.28 * scale,
    0.05 * scale,
    -1.28 * scale,
    1.05 * scale
  );
  shape.bezierCurveTo(
    -1.1 * scale,
    1.18 * scale,
    -0.55 * scale,
    1.38 * scale,
    0,
    1.55 * scale
  );
  return shape;
}

function FallbackBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#111315]"
    >
      <div className="titanium-grid-overlay absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_22%,transparent_80%)]" />
      <div className="absolute -left-24 top-8 h-96 w-96 rounded-full bg-[#F59E0B]/10 blur-[130px]" />
      <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-[#FFC857]/8 blur-[140px]" />
      <div className="absolute bottom-0 left-1/3 h-80 w-[34rem] rounded-full bg-[#D9DEE5]/5 blur-[130px]" />
    </div>
  );
}

export default function CyberBackground3D() {
  const containerRef = useRef(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return undefined;
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isMobile = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglOk(false);
      return undefined;
    }

    const dprCap = isMobile ? 1.25 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x111315, 0);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e) => {
      e.preventDefault();
      setWebglOk(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x111315, 0.044);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );
    camera.position.set(0, 0.6, 14);

    // Titanium & Golden Ambient Lighting
    const ambientLight = new THREE.AmbientLight(0xd9dee5, 0.42);
    scene.add(ambientLight);

    const amberLight = new THREE.PointLight(0xf59e0b, 18, 38);
    amberLight.position.set(-5, 4, 8);
    scene.add(amberLight);

    const goldLight = new THREE.PointLight(0xffc857, 13, 34);
    goldLight.position.set(6, -1.5, 7);
    scene.add(goldLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Subtle Titanium & Amber perspective digital grid
    const grid = new THREE.GridHelper(54, isMobile ? 20 : 32, 0xf59e0b, 0x2d333b);
    grid.position.y = -6.2;
    grid.material.opacity = 0.22;
    grid.material.transparent = true;
    worldGroup.add(grid);

    // 2. Subtle rotating background Titanium Shield silhouette
    const bgShieldGroup = new THREE.Group();
    bgShieldGroup.position.set(isMobile ? 0 : 4.4, 0.25, -5.8);
    const shieldGeo = new THREE.ExtrudeGeometry(createShieldShape(1.95), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 18,
    });
    shieldGeo.center();

    const shieldEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(shieldGeo, 20),
      new THREE.LineBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: isMobile ? 0.09 : 0.14,
      })
    );
    bgShieldGroup.add(shieldEdges);

    const shieldMesh = new THREE.Mesh(
      shieldGeo,
      new THREE.MeshPhongMaterial({
        color: 0x1b1f23,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.08,
        transparent: true,
        opacity: isMobile ? 0.08 : 0.16,
        shininess: 110,
      })
    );
    bgShieldGroup.add(shieldMesh);

    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(4.3, 0.022, 12, 72),
      new THREE.MeshBasicMaterial({
        color: 0xffc857,
        transparent: true,
        opacity: 0.13,
      })
    );
    haloRing.rotation.x = Math.PI * 0.43;
    bgShieldGroup.add(haloRing);
    worldGroup.add(bgShieldGroup);

    // 3. Connected Network Nodes + Golden Lines
    const nodeCount = isMobile ? 22 : 44;
    const nodePositions = new Float32Array(nodeCount * 3);
    const nodeVelocities = [];
    const bounds = { x: 15, y: 8.5, z: 10 };

    for (let i = 0; i < nodeCount; i += 1) {
      nodePositions[i * 3] = (Math.random() - 0.5) * bounds.x * 2;
      nodePositions[i * 3 + 1] = (Math.random() - 0.5) * bounds.y * 2;
      nodePositions[i * 3 + 2] = (Math.random() - 0.5) * bounds.z - 2.5;
      nodeVelocities.push({
        x: (Math.random() - 0.5) * 0.011,
        y: (Math.random() - 0.5) * 0.009,
        z: (Math.random() - 0.5) * 0.007,
      });
    }

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: 0xffc857,
      size: isMobile ? 0.15 : 0.18,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const nodePoints = new THREE.Points(nodeGeo, nodeMat);
    worldGroup.add(nodePoints);

    const maxSegments = (nodeCount * (nodeCount - 1)) / 2;
    const linePositions = new Float32Array(maxSegments * 6);
    const lineColors = new Float32Array(maxSegments * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const networkLines = new THREE.LineSegments(lineGeo, lineMat);
    worldGroup.add(networkLines);

    // 4. Floating Golden & Metallic Digital Particles
    const particleCount = isMobile ? 100 : 220;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0xf59e0b),
      new THREE.Color(0xffc857),
      new THREE.Color(0xd9dee5),
    ];

    for (let i = 0; i < particleCount; i += 1) {
      pPositions[i * 3] = (Math.random() - 0.5) * 34;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 3;
      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.06 : 0.072,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    worldGroup.add(particles);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const connectDistance = isMobile ? 4.3 : 4.55;
    const cAmber = new THREE.Color(0xf59e0b);
    const cGold = new THREE.Color(0xffc857);

    const updateConnections = () => {
      let ptr = 0;
      for (let i = 0; i < nodeCount; i += 1) {
        const ix = nodePositions[i * 3];
        const iy = nodePositions[i * 3 + 1];
        const iz = nodePositions[i * 3 + 2];

        for (let j = i + 1; j < nodeCount; j += 1) {
          const jx = nodePositions[j * 3];
          const jy = nodePositions[j * 3 + 1];
          const jz = nodePositions[j * 3 + 2];

          const dx = ix - jx;
          const dy = iy - jy;
          const dz = iz - jz;
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < connectDistance * connectDistance) {
            const strength = 1 - Math.sqrt(distSq) / connectDistance;
            const col = j % 3 === 0 ? cGold : cAmber;

            linePositions[ptr] = ix;
            linePositions[ptr + 1] = iy;
            linePositions[ptr + 2] = iz;
            linePositions[ptr + 3] = jx;
            linePositions[ptr + 4] = jy;
            linePositions[ptr + 5] = jz;

            lineColors[ptr] = col.r * strength;
            lineColors[ptr + 1] = col.g * strength;
            lineColors[ptr + 2] = col.b * strength;
            lineColors[ptr + 3] = col.r * strength * 0.6;
            lineColors[ptr + 4] = col.g * strength * 0.6;
            lineColors[ptr + 5] = col.b * strength * 0.6;

            ptr += 6;
          }
        }
      }
      lineGeo.setDrawRange(0, ptr / 3);
      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;
    };

    updateConnections();
    renderer.render(scene, camera);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      worldGroup.rotation.y = pointer.x * 0.08;
      worldGroup.rotation.x = -pointer.y * 0.05;

      amberLight.position.x = -4 + pointer.x * 6;
      amberLight.position.y = 3 + pointer.y * 3.5;

      bgShieldGroup.rotation.y = elapsed * 0.13 + pointer.x * 0.22;
      bgShieldGroup.position.y = 0.25 + Math.sin(elapsed * 0.68) * 0.34;
      haloRing.rotation.z = -elapsed * 0.2;

      particles.rotation.y = elapsed * 0.015;
      particles.position.y = Math.sin(elapsed * 0.24) * 0.22;

      for (let i = 0; i < nodeCount; i += 1) {
        const idx = i * 3;
        const v = nodeVelocities[i];
        nodePositions[idx] += v.x;
        nodePositions[idx + 1] += v.y;
        nodePositions[idx + 2] += v.z;

        if (Math.abs(nodePositions[idx]) > bounds.x) v.x *= -1;
        if (Math.abs(nodePositions[idx + 1]) > bounds.y) v.y *= -1;
        if (nodePositions[idx + 2] > bounds.z * 0.45 || nodePositions[idx + 2] < -bounds.z) {
          v.z *= -1;
        }
      }
      nodeGeo.attributes.position.needsUpdate = true;
      updateConnections();

      grid.position.z = (elapsed * 0.35) % (54 / (isMobile ? 20 : 32));

      renderer.render(scene, camera);
    };

    if (!prefersReducedMotion) {
      animate();
    }

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglOk) {
    return <FallbackBackground />;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
