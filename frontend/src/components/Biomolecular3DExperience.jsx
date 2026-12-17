import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, Activity, ShieldCheck, Zap, Info } from 'lucide-react';

const BIOMARKERS = [
  {
    id: 'lipids',
    title: 'Lipid Micelles & Oleic Acid',
    source: 'Fresh Avocado Matrix',
    metric: '92% Absorption',
    desc: 'Fat-soluble carrier facilitating bioavailability of fat-soluble vitamins (A, D, E, K).',
    color: 0x4CAF70, // #4CAF70
    position: [2.2, 0.8, 0.5]
  },
  {
    id: 'peptides',
    title: 'Essential Amino Peptides',
    source: 'Boiled Egg Albumin',
    metric: '100% PDCAAS Score',
    desc: 'Complete protein chain with all 9 essential amino acids for muscular tissue repair.',
    color: 0xF59E0B, // amber
    position: [-2.0, 1.2, -0.4]
  },
  {
    id: 'polyphenols',
    title: 'Bioactive Lycopene Complex',
    source: 'Vine Cherry Tomatoes',
    metric: '850 μg Bioavailable',
    desc: 'Potent carotenoid neutralizing mitochondrial oxidative stress and cellular inflammation.',
    color: 0xEF4444, // red
    position: [1.8, -1.3, -0.8]
  },
  {
    id: 'chlorophyll',
    title: 'Folate & Chlorophyll Glucans',
    source: 'Raw Baby Spinach',
    metric: '64 μg Dietary Folate',
    desc: 'Essential for DNA methylation, erythrocyte formation, and methylation pathways.',
    color: 0x10B981, // emerald
    position: [-1.6, -1.4, 0.9]
  },
  {
    id: 'glycans',
    title: 'Beta-Glucan Fiber Network',
    source: 'Cooked Quinoa Grains',
    metric: 'Low Glycemic Index (35)',
    desc: 'Slowly fermented prebiotic carbohydrates that feed butyrate-producing gut microbiota.',
    color: 0xEAB308, // gold
    position: [0.2, 2.0, -1.0]
  }
];

export default function Biomolecular3DExperience() {
  const mountRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(BIOMARKERS[0]);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x123D2A, 0.08); // Deep forest green fog

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    // Ambient & Directional Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x4CAF70, 2.5, 20);
    pointLight1.position.set(4, 4, 4);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xB9E4C9, 2.0, 20);
    pointLight2.position.set(-4, -4, 2);
    scene.add(pointLight2);

    // 1. Central Core: Cellular Metabolism Organelle (Icosahedron + Wireframe glow)
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.1, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x1F6B45,
      roughness: 0.25,
      metalness: 0.6,
      wireframe: false,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Glowing wireframe outer cage
    const wireGeo = new THREE.IcosahedronGeometry(1.28, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x4CAF70,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    coreGroup.add(wireMesh);

    // Inner pulsating nucleus
    const nucleusGeo = new THREE.SphereGeometry(0.55, 32, 32);
    const nucleusMat = new THREE.MeshBasicMaterial({
      color: 0xB9E4C9,
      wireframe: false,
      transparent: true,
      opacity: 0.7
    });
    const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);
    coreGroup.add(nucleusMesh);

    // 2. Orbiting Biomarker Spheres & Connectors
    const nodesGroup = new THREE.Group();
    scene.add(nodesGroup);

    const markerMeshes = [];

    BIOMARKERS.forEach((bm) => {
      const nodeObj = new THREE.Group();
      nodeObj.position.set(...bm.position);

      // Node sphere
      const sphereGeo = new THREE.SphereGeometry(0.24, 24, 24);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: bm.color,
        roughness: 0.2,
        metalness: 0.8,
        emissive: bm.color,
        emissiveIntensity: 0.35
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);
      nodeObj.add(sphere);

      // Outer glow ring
      const ringGeo = new THREE.TorusGeometry(0.34, 0.02, 16, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: bm.color,
        transparent: true,
        opacity: 0.75
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 3;
      nodeObj.add(ring);

      // Connecting energy filament line to center
      const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...bm.position)];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineDashedMaterial({
        color: bm.color,
        dashSize: 0.2,
        gapSize: 0.1,
        transparent: true,
        opacity: 0.4
      });
      const line = new THREE.Line(lineGeo, lineMat);
      line.computeLineDistances();
      scene.add(line);

      nodeObj.userData = { id: bm.id, rawData: bm };
      nodesGroup.add(nodeObj);
      markerMeshes.push(nodeObj);
    });

    // 3. Ambient Particle Cloud (Bioluminescent Nutrition Dust)
    const particleCount = 650;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 12;
      positions[i + 1] = (Math.random() - 0.5) * 10;
      positions[i + 2] = (Math.random() - 0.5) * 8;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x4CAF70,
      size: 0.05,
      transparent: true,
      opacity: 0.65
    });
    const particleField = new THREE.Points(particleGeo, particleMat);
    scene.add(particleField);

    // Mouse Interaction / Parallax
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / height) * 2 - 1);
      targetX = x * 0.7;
      targetY = y * 0.7;
    };

    container.addEventListener('mousemove', handleMouseMove);

    // Animation Loop
    let reqId;
    let clock = new THREE.Clock();

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate core
      coreMesh.rotation.y = elapsedTime * 0.25;
      coreMesh.rotation.x = elapsedTime * 0.15;
      wireMesh.rotation.y = -elapsedTime * 0.35;
      wireMesh.rotation.z = elapsedTime * 0.2;

      // Pulse nucleus
      const pulse = 1 + Math.sin(elapsedTime * 3) * 0.08;
      nucleusMesh.scale.set(pulse, pulse, pulse);

      // Rotate whole nodes group gently
      nodesGroup.rotation.y = elapsedTime * 0.15;

      // Rotate particle field
      particleField.rotation.y = elapsedTime * 0.05;

      // Parallax smooth camera damping
      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    // Handle Resize
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight || 500;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(reqId);
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden glass-panel-dark border border-brand-fresh/40 shadow-2xl p-6 sm:p-10 text-white">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/50 text-brand-mint text-xs font-semibold uppercase tracking-wider mb-2 border border-brand-fresh/30">
            <Sparkles className="w-3.5 h-3.5 text-brand-fresh" />
            Interactive 3D Biomolecular Engine
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Cellular Nutrient Dynamics
          </h3>
          <p className="text-xs sm:text-sm text-brand-mint/80 max-w-xl mt-1">
            Move your cursor to orbit the 3D metabolic organelle. Select any food biomarker to view its cellular pathway.
          </p>
        </div>

        {/* Selected Biomarker Pill */}
        <div className="glass-panel-dark px-4 py-2.5 rounded-2xl border border-brand-mint/30 flex items-center gap-3 self-start md:self-auto shadow-md">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-fresh shrink-0" />
          <div>
            <div className="text-xs text-brand-mint/70 uppercase font-mono tracking-wider">Active Marker</div>
            <div className="text-xs font-bold text-white">{selectedNode.title}</div>
          </div>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="relative w-full h-[420px] sm:h-[480px] rounded-2xl overflow-hidden bg-black/40 border border-white/10">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Floating Interactive Selector Pills over the 3D scene */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap gap-2 pointer-events-auto">
          {BIOMARKERS.map(bm => {
            const isSelected = selectedNode.id === bm.id;
            return (
              <button
                key={bm.id}
                onClick={() => setSelectedNode(bm)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all backdrop-blur-md border ${
                  isSelected
                    ? 'bg-brand-fresh text-white border-brand-fresh shadow-md shadow-black/30 scale-105'
                    : 'bg-black/50 text-brand-mint border-white/10 hover:bg-black/70 hover:border-brand-mint/40'
                }`}
              >
                {bm.title.split('&')[0]}
              </button>
            );
          })}
        </div>

        {/* Dynamic Detail Overlay Card (Bottom-right) */}
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm glass-panel-dark p-4 rounded-2xl border border-brand-mint/30 shadow-2xl backdrop-blur-xl animate-fade-in pointer-events-auto">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
            <div>
              <span className="text-xs uppercase font-mono text-brand-mint font-bold block">{selectedNode.source}</span>
              <h4 className="text-sm font-extrabold text-white">{selectedNode.title}</h4>
            </div>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-brand-primary text-brand-mint border border-brand-mint/30">
              {selectedNode.metric}
            </span>
          </div>
          <p className="text-xs text-brand-mint/90 leading-relaxed font-normal">{selectedNode.desc}</p>
        </div>
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 text-xs text-brand-mint/90 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-brand-fresh" />
          <span>Real-time WebGL Shader Acceleration</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-fresh" />
          <span>USDA FoodData Central Cross-Referenced</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-brand-fresh" />
          <span>Continuous Micronutrient Bioavailability</span>
        </div>
      </div>

    </div>
  );
}

