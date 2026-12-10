import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { usePlayer } from '../context/PlayerContext';
import { useTheme } from '../context/ThemeContext';

export default function ThreeHeroScene() {
  const containerRef = useRef(null);
  const { isPlaying } = usePlayer();
  const { theme } = useTheme();
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 5.5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const geometry = new THREE.TorusKnotGeometry(1.15, 0.36, 128, 24);
    const material = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x38bdf8 : 0x0284c7,
      emissive: theme === 'dark' ? 0x0369a1 : 0x075985,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.85,
    });
    const knot = new THREE.Mesh(geometry, material);
    scene.add(knot);

    const wireGeo = new THREE.IcosahedronGeometry(2.1, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: theme === 'dark' ? 0x7dd3fc : 0x0ea5e9,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const cage = new THREE.Mesh(wireGeo, wireMat);
    scene.add(cage);

    const particleCount = 160;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 7.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.045,
      color: theme === 'dark' ? 0x38bdf8 : 0x0284c7,
      transparent: true,
      opacity: 0.75,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const light1 = new THREE.PointLight(0x38bdf8, 3, 20);
    light1.position.set(4, 4, 4);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x0284c7, 3, 20);
    light2.position.set(-4, -3, 3);
    scene.add(light2);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let animId;
    let clock = 0;
    const animate = () => {
      const speed = isPlayingRef.current ? 0.025 : 0.008;
      clock += speed;

      knot.rotation.x += speed * 0.9;
      knot.rotation.y += speed * 1.2;
      const pulse = isPlayingRef.current ? 1 + Math.sin(clock * 4) * 0.07 : 1;
      knot.scale.set(pulse, pulse, pulse);

      cage.rotation.y -= speed * 0.5;
      cage.rotation.z += speed * 0.3;
      particles.rotation.y += speed * 0.25;

      camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.05;
      camera.position.y += (-mouseY * 0.6 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
      aria-hidden="true"
    />
  );
}
