import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';

export interface ParticleConfig {
  color: string;
  count: number;
  motionType: 'chains' | 'game' | 'disillusionment' | 'alienation' | 'intoxication' | 'decay' | 'projection' | 'objectification' | 'none';
  gestureScale: number; // 0 to 1
  handPos: { x: number; y: number } | null;
  modelUrl?: string;
}

interface ParticleSystemProps {
  config: ParticleConfig;
}

const ParticleSystem: React.FC<ParticleSystemProps> = React.memo(({ config }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const materialRef = useRef<THREE.PointsMaterial | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const configRef = useRef(config);
  const transitionPhaseRef = useRef(0);
  const smoothXRef = useRef(0);
  const smoothYRef = useRef(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const customModelPositionsRef = useRef<Float32Array | null>(null);

  // Update config ref whenever config changes
  useEffect(() => {
    if (config.motionType !== configRef.current.motionType || config.modelUrl !== configRef.current.modelUrl) {
      console.log("ParticleSystem Motion/Model Changed");
      transitionPhaseRef.current = 1.0;
    }
    configRef.current = config;
  }, [config]);

  // Load 3D model if modelUrl is provided
  useEffect(() => {
    if (config.modelUrl) {
      console.log("Loading custom model:", config.modelUrl);
      const loader = new GLTFLoader();
      loader.load(config.modelUrl, (gltf) => {
        let targetMesh: THREE.Mesh | null = null;
        
        gltf.scene.traverse((child) => {
          if (child instanceof THREE.Mesh && !targetMesh) {
            targetMesh = child;
          }
        });

        if (targetMesh) {
          try {
            const sampler = new MeshSurfaceSampler(targetMesh).build();
            const newPositions = new Float32Array(config.count * 3);
            const tempPosition = new THREE.Vector3();
            const box = new THREE.Box3();
            
            for (let i = 0; i < config.count; i++) {
              sampler.sample(tempPosition);
              newPositions[i * 3] = tempPosition.x;
              newPositions[i * 3 + 1] = tempPosition.y;
              newPositions[i * 3 + 2] = tempPosition.z;
              box.expandByPoint(tempPosition);
            }
            
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 10 / maxDim; // Scale to ~10 units wide

            for (let i = 0; i < config.count; i++) {
              newPositions[i * 3] = (newPositions[i * 3] - center.x) * scale;
              newPositions[i * 3 + 1] = (newPositions[i * 3 + 1] - center.y) * scale;
              newPositions[i * 3 + 2] = (newPositions[i * 3 + 2] - center.z) * scale;
            }
            
            customModelPositionsRef.current = newPositions;
            console.log("Custom model loaded and sampled.");
            // Trigger a re-burst transition
            transitionPhaseRef.current = 1.0;
          } catch (e) {
             console.error("Error sampling mesh", e);
             customModelPositionsRef.current = null;
          }
        }
      }, undefined, (error) => {
        console.error("Error loading model:", error);
        customModelPositionsRef.current = null;
      });
    } else {
      customModelPositionsRef.current = null;
    }
  }, [config.modelUrl, config.count]);

  // Initial positions and velocities
  const positionsRef = useRef<Float32Array | null>(null);
  const colorsRef = useRef<Float32Array | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Create a circular texture for particles
    const createCircleTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d')!;
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
      gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(canvas);
    };

    // Geometry
    const count = config.count;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 15;
      colors[i] = 1.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometryRef.current = geometry;
    positionsRef.current = positions;
    colorsRef.current = colors;

    // Material
    const material = new THREE.PointsMaterial({
      size: 0.12,
      map: createCircleTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    materialRef.current = material;

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    particlesRef.current = particles;

    // Hand Light and Glow
    const handLight = new THREE.PointLight(0xffffff, 0, 10);
    scene.add(handLight);

    const glowGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending
    });
    const handGlow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(handGlow);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    const getDeterministicRandom = (index: number, seed: number) => {
      const x = Math.sin(index + seed) * 10000;
      return x - Math.floor(x);
    };

    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      frameCountRef.current++;

      if (!sceneRef.current || !cameraRef.current || !rendererRef.current || !particlesRef.current) return;

      const particles = particlesRef.current;
      const geometry = particles.geometry;
      const posAttr = geometry.attributes.position;
      const colAttr = geometry.attributes.color;
      
      const positions = posAttr.array as Float32Array;
      const colors = colAttr.array as Float32Array;
      const now = performance.now();
      let deltaTime = (now - lastTimeRef.current) * 0.001;
      if (deltaTime > 0.1) deltaTime = 0.016;
      lastTimeRef.current = now;
      const time = now * 0.001;

      const currentConfig = configRef.current;
      const count = currentConfig.count;
      const gestureScale = isNaN(currentConfig.gestureScale) ? 0 : currentConfig.gestureScale;
      const hPos = currentConfig.handPos;

      // Smooth hand tracking
      const targetX_offset = hPos ? (0.5 - hPos.x) * 14 : 0;
      const targetY_offset = hPos ? (0.5 - hPos.y) * 10 : 0;
      smoothXRef.current += (targetX_offset - smoothXRef.current) * 0.1;
      smoothYRef.current += (targetY_offset - smoothYRef.current) * 0.1;
      const offsetX = smoothXRef.current;
      const offsetY = smoothYRef.current;

      // Update Hand Feedback
      if (hPos) {
        handLight.position.set(offsetX, offsetY, 1);
        handLight.intensity = 5 + (1 - gestureScale) * 15;
        handLight.color.set(currentConfig.color);
        handGlow.position.set(offsetX, offsetY, 0.5);
        glowMaterial.opacity = 0.2 + (1 - gestureScale) * 0.5;
        glowMaterial.color.set(currentConfig.color);
        handGlow.scale.setScalar(1 + (1 - gestureScale) * 4);
      } else {
        handLight.intensity = 0;
        glowMaterial.opacity = 0;
      }

      // Motion Logic
      const lerpSpeed = Math.max(0.01, 1.0 - Math.pow(0.001, deltaTime));
      const goldenAngle = 2.39996323;
      
      // Update entry transition phase
      if (transitionPhaseRef.current > 0.01) {
        transitionPhaseRef.current *= Math.pow(0.1, deltaTime);
      } else {
        transitionPhaseRef.current = 0;
      }
      const transitionBurst = transitionPhaseRef.current;

      const targetColor = new THREE.Color(currentConfig.color);
      const hasCustomModel = customModelPositionsRef.current !== null && customModelPositionsRef.current.length >= count * 3;

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const iz = i * 3 + 2;

        let tx = 0, ty = 0, tz = 0;
        let rCol = 1, gCol = 1, bCol = 1;
        const pIdx = i / count;

        if (hasCustomModel) {
            tx = customModelPositionsRef.current![ix];
            ty = customModelPositionsRef.current![iy];
            tz = customModelPositionsRef.current![iz];
            
            // Slow rotation for the custom model
            const modelAngle = time * 0.2;
            const s = Math.sin(modelAngle);
            const c = Math.cos(modelAngle);
            const rx = tx * c - tz * s;
            const rz = tx * s + tz * c;
            tx = rx;
            tz = rz;

            // Inherit config color
            rCol = targetColor.r;
            gCol = targetColor.g;
            bCol = targetColor.b;
        } else {
          switch (currentConfig.motionType) {
          case 'none': {
            // Swirling Nebula
            const angle = i * goldenAngle + time * 0.2;
            const r = Math.sqrt(pIdx) * 5 + Math.sin(time * 0.5 + i * 0.1) * 0.5;
            tx = Math.cos(angle) * r;
            ty = Math.sin(angle * 0.5) * r * 0.5;
            tz = Math.sin(angle) * r;
            rCol = 0.3; gCol = 0.3; bCol = 0.5;
            break;
          }
          case 'chains': { // Clematis - Tangled, 6 petals
            const angle = i * goldenAngle;
            const rBase = Math.sqrt(pIdx) * 4.5;
            const petals = 6;
            const petalShape = Math.abs(Math.sin(angle * petals / 2));
            const r = rBase * (0.2 + petalShape * 0.8) * (1 + gestureScale * 0.3);
            tx = Math.cos(angle) * r;
            ty = Math.sin(angle) * r;
            tz = Math.sin(angle * 3 + time) * 0.5;
            rCol = 0.9; gCol = 0.8; bCol = 0.2;
            break;
          }
          case 'game': { // Poppy - Bold, 4 petals
            const angle = i * goldenAngle;
            const rBase = Math.sqrt(pIdx) * 4;
            const petals = 4;
            const petalShape = Math.abs(Math.sin(angle * petals / 2));
            const r = rBase * (0.4 + petalShape * 0.6) * (1 + gestureScale * 0.2);
            tx = Math.cos(angle) * r;
            ty = Math.sin(angle) * r;
            tz = Math.cos(angle * 2 + time * 0.5) * 0.5;
            rCol = 1.0; gCol = 0.1; bCol = 0.1;
            break;
          }
          case 'disillusionment': { // Rose - Spiral, 5 overlapping petals
            const angle = i * goldenAngle + time * 0.1;
            const rBase = Math.sqrt(pIdx) * 4;
            const petals = 5;
            const petalShape = Math.pow(Math.abs(Math.sin(angle * petals / 2)), 0.5);
            const r = rBase * (0.5 + petalShape * 0.5) * (1 + gestureScale * 0.2);
            tx = Math.cos(angle) * r;
            ty = Math.sin(angle) * r;
            tz = pIdx * 3 - 1.5; // Depth to form a cone/spiral
            rCol = 1.0; gCol = 0.2; bCol = 0.4;
            break;
          }
          case 'alienation': { // Epiphyllum - Ethereal, sharp radiating petals
            const angle = i * goldenAngle + time * 0.05;
            const rBase = Math.sqrt(pIdx) * 6;
            const petals = 12;
            const petalShape = Math.pow(Math.abs(Math.sin(angle * petals / 2)), 4); // Very sharp
            const r = rBase * (0.2 + petalShape * 0.8) * (1 + gestureScale * 0.4);
            tx = Math.cos(angle) * r;
            ty = Math.sin(angle) * r;
            tz = Math.sin(time * 2 + pIdx * 10) * 0.2;
            rCol = 0.5; gCol = 0.8; bCol = 1.0;
            break;
          }
          case 'intoxication': { // Datura - Funnel/Trumpet shape
            const angle = i * goldenAngle + time * 0.2;
            const h = pIdx * 6 - 3; // -3 to 3
            const rBase = Math.pow(pIdx, 2) * 4 + 0.5; // Funnel shape
            const petals = 5;
            const petalShape = Math.abs(Math.sin(angle * petals / 2));
            const r = rBase * (0.8 + petalShape * 0.2) * (1 + gestureScale * 0.2);
            tx = Math.cos(angle) * r;
            ty = h;
            tz = Math.sin(angle) * r;
            rCol = 0.7; gCol = 0.4; bCol = 1.0;
            break;
          }
          case 'decay': { // Chrysanthemum - Many thin petals
            const angle = i * goldenAngle;
            const rBase = Math.sqrt(pIdx) * 5;
            const petals = 24;
            const petalShape = Math.pow(Math.abs(Math.sin(angle * petals / 2)), 0.2);
            const r = rBase * (0.3 + petalShape * 0.7) * (1 + gestureScale * 0.3);
            tx = Math.cos(angle) * r;
            ty = Math.sin(angle) * r;
            tz = Math.sin(r * 2 - time) * 0.5;
            rCol = 1.0; gCol = 0.6; bCol = 0.1;
            break;
          }
          case 'projection': { // Narcissus - 6 flat petals + central cup
            const angle = i * goldenAngle + time * 0.1;
            if (pIdx < 0.6) {
              const p = pIdx / 0.6;
              const rBase = Math.sqrt(p) * 4.5;
              const petals = 6;
              const petalShape = Math.abs(Math.sin(angle * petals / 2));
              const r = rBase * (0.3 + petalShape * 0.7) * (1 + gestureScale * 0.15);
              tx = Math.cos(angle) * r;
              ty = Math.sin(angle) * r;
              tz = Math.sin(r * 2) * 0.2;
              rCol = 1.0; gCol = 0.98; bCol = 0.9; // White petals
            } else {
              const p = (pIdx - 0.6) / 0.4;
              const rBase = Math.pow(p, 0.5) * 1.5;
              const h = p * 1.2;
              const petals = 6;
              const petalShape = Math.abs(Math.sin(angle * petals / 2)) * 0.1;
              const r = (rBase + petalShape) * (1 + gestureScale * 0.1);
              tx = Math.cos(angle) * r;
              ty = Math.sin(angle) * r;
              tz = h;
              rCol = 1.0; gCol = 0.9; bCol = 0.2; // Yellow cup
            }
            break;
          }
          case 'objectification': { // Porcelain Rose - Geometric, rigid layers
            const rings = 10;
            const ringIdx = Math.floor(pIdx * rings);
            const angle = i * goldenAngle + time * 0.05 * (ringIdx % 2 === 0 ? 1 : -1);
            const rBase = (ringIdx / rings) * 4 + 0.5;
            const petals = 8;
            const petalShape = Math.abs(Math.sin(angle * petals / 2));
            const r = rBase * (0.5 + petalShape * 0.5) * (1 + gestureScale * 0.1);
            tx = Math.cos(angle) * r;
            ty = Math.sin(angle) * r;
            tz = ringIdx * 0.3 - 1.5;
            rCol = 0.3; gCol = 0.5; bCol = 1.0;
            break;
          }
        }
        } // End of else

        // Apply Entrance Burst
        if (transitionBurst > 0) {
          const burstAngle = i * goldenAngle * 3.14;
          const burstRadius = transitionBurst * (10 + (i % 5));
          tx += Math.cos(burstAngle) * burstRadius;
          ty += Math.sin(burstAngle) * burstRadius;
          tz += Math.sin(burstAngle * 2) * burstRadius;
        }

        // Apply Interaction Force
        if (hPos) {
          const dx = tx - offsetX;
          const dy = ty - offsetY;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          
          let forceX = 0;
          let forceY = 0;
          let forceZ = 0;

          switch (currentConfig.motionType) {
            case 'chains': {
              // Heavy drag - hard to pull apart, but snaps back
              const pull = (gestureScale < 0.3) ? -8.0 : 3.0; 
              const influence = Math.exp(-dist * 0.3);
              forceX = (dx / dist) * pull * influence;
              forceY = (dy / dist) * pull * influence;
              break;
            }
            case 'game': {
              // Swirling vortex - playful and evasive
              const swirlPhase = Math.sin(time * 2.0);
              const swirlSpeed = (gestureScale - 0.4) * 20.0 * swirlPhase;
              const influence = Math.exp(-dist * 0.4);
              forceX = (dy / dist) * swirlSpeed * influence; // Perpendicular force
              forceY = (-dx / dist) * swirlSpeed * influence;
              break;
            }
            case 'disillusionment': {
              // Shattering - repels violently if hand opens near it
              const burst = (gestureScale > 0.6 && dist < 4.0) ? 15.0 : -0.5;
              const influence = Math.exp(-dist * (burst > 0 ? 0.2 : 0.6));
              forceX = (dx / dist) * burst * influence;
              forceY = (dy / dist) * burst * influence;
              break;
            }
            case 'alienation': {
              // Active dodging - always stays away
              const dodge = 8.0 / (dist * dist + 0.5);
              forceX = (dx / dist) * dodge;
              forceY = (dy / dist) * dodge;
              break;
            }
            case 'intoxication': {
              // Black hole - inescapable pull when pinched
              const attract = (gestureScale < 0.3) ? -20.0 : -1.0;
              const influence = Math.exp(-dist * 0.15);
              forceX = (dx / dist) * attract * influence;
              forceY = (dy / dist) * attract * influence;
              forceZ = (gestureScale < 0.3) ? Math.sin(i * 0.1 + time) * 5.0 : 0; // Chaotic swirling inside
              break;
            }
            case 'decay': {
               // Gravity drain - hand pulls them downward like falling leaves
               const drainForce = (dist < 5.0) ? 8.0 * (1.0 - gestureScale) : 0;
               forceY = -drainForce * Math.exp(-dist * 0.3);
               forceX = (dx / dist) * 2.0 * Math.exp(-dist * 0.5); // Slight spread
               break;
            }
            case 'projection': {
               // Polarized - repels outer layers, attracts inner layers
               const polarity = (pIdx > 0.5) ? 6.0 : -6.0;
               const scaleEffect = gestureScale < 0.3 ? 2.0 : 0.5;
               const influence = Math.exp(-dist * 0.4);
               forceX = (dx / dist) * polarity * scaleEffect * influence;
               forceY = (dy / dist) * polarity * scaleEffect * influence;
               break;
            }
            case 'objectification': {
               // Rigid crystallization - forces particles into a strict grid structure near the hand
               if (dist < 6.0) {
                 const strength = Math.exp(-dist * 0.3) * (1.0 - gestureScale);
                 const gridSize = 1.5;
                 const targetGridX = Math.round((tx - offsetX) / gridSize) * gridSize + offsetX;
                 const targetGridY = Math.round((ty - offsetY) / gridSize) * gridSize + offsetY;
                 forceX = (targetGridX - tx) * strength * 2.0;
                 forceY = (targetGridY - ty) * strength * 2.0;
                 forceZ = (Math.round(tz / gridSize) * gridSize - tz) * strength * 2.0;
               }
               break;
            }
            default: {
              const force = (gestureScale - 0.3) * 6.0; 
              const influence = Math.exp(-dist * 0.4);
              forceX = (dx / dist) * force * influence;
              forceY = (dy / dist) * force * influence;
            }
          }

          tx += forceX;
          ty += forceY;
          tz += forceZ;
        }

        // Update Position and Color
        positions[ix] += (tx - positions[ix]) * lerpSpeed;
        positions[iy] += (ty - positions[iy]) * lerpSpeed;
        positions[iz] += (tz - positions[iz]) * lerpSpeed;

        colors[ix] += (rCol - colors[ix]) * 0.05;
        colors[iy] += (gCol - colors[iy]) * 0.05;
        colors[iz] += (bCol - colors[iz]) * 0.05;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      particles.rotation.y += 0.002;

      rendererRef.current.render(sceneRef.current, cameraRef.current);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (rendererRef.current && mountRef.current) mountRef.current.removeChild(rendererRef.current.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  // Update material color
  useEffect(() => {
    if (materialRef.current) {
      // Set to white so vertex colors can shine without being multiplied by a dark color
      materialRef.current.color.set('#ffffff');
    }
  }, [config.color]);

  return <div ref={mountRef} className="fixed inset-0 z-0" />;
});

export default ParticleSystem;
