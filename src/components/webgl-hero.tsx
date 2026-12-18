'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const VERT = /* glsl */ `
uniform float uTime;
uniform float uScroll;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vElev;
void main() {
  vec3 p = position;
  float d = sin(p.x * 2.2 + uTime * 0.55) * cos(p.y * 1.9 + uTime * 0.45) * 0.16
          + sin(p.z * 2.7 + uTime * 0.4) * 0.11;
  d *= 1.0 + uScroll * 1.7;               // surface "breathes apart" as you scroll the hero away
  p += normal * d;
  vElev = d;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
uniform float uScroll;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vElev;
void main() {
  vec3 viewDir = normalize(-vViewPos);
  float fres = pow(1.0 - abs(dot(viewDir, normalize(vNormal))), 2.6);
  vec3 col = mix(uColorA, uColorB, clamp(vElev * 2.4 + 0.35, 0.0, 1.0));
  float bands = 0.85 + 0.3 * sin(vViewPos.y * 16.0 + uScroll * 14.0) * uScroll;
  float alpha = (0.22 + fres * 0.95) * bands;
  gl_FragColor = vec4(col * (0.65 + fres * 1.7), alpha);
}`;

/**
 * Lazy WebGL hero: a fresnel-glowing orb whose surface deformation, spin and
 * scale are driven by (a) mouse parallax and (b) the pinned hero's scroll
 * progress (custom 'hero:progress' event from hero.tsx). Falls back silently
 * if WebGL is unavailable; renders one static frame under reduced-motion.
 */
export default function WebGLHero() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // no WebGL — hero gradients still carry the design
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5.4;

    const group = new THREE.Group();
    scene.add(group);

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uColorA: { value: new THREE.Color(0x6366f1) }, // indigo
      uColorB: { value: new THREE.Color(0x22d3ee) }, // cyan
    };
    const orbGeo = new THREE.IcosahedronGeometry(1.35, 48);
    const orbMat = new THREE.ShaderMaterial({
      uniforms, vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    group.add(orb);

    // Starfield shell counter-rotating behind the orb
    const N = 900;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 2.4 + Math.random() * 2.6;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
      pos[i * 3 + 2] = r * Math.cos(ph) - 1;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x9db4ff, size: 0.02, transparent: true, opacity: 0.65,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    group.add(stars);

    const target = { x: 0, y: 0, scroll: 0 };
    const current = { x: 0, y: 0, scroll: 0 };
    let visible = true;

    const resize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      group.position.x = w / h > 1.05 ? 1.5 : 0;   // right-of-title on desktop, centred behind on mobile
      group.position.y = w / h > 1.05 ? 0.1 : 0.55;
    };
    resize();

    const onScrollEvt = (e: Event) => { target.scroll = (e as CustomEvent<number>).detail ?? 0; };
    window.addEventListener('hero:progress', onScrollEvt);

    const onMouse = (e: MouseEvent) => {
      if (!fine) return;
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.9;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.55;
    };
    window.addEventListener('mousemove', onMouse, { passive: true });

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(mount);

    let raf = 0;
    const clock = new THREE.Clock();
    const renderOnce = () => renderer.render(scene, camera);

    if (reduced) {
      uniforms.uTime.value = 1.2;
      renderOnce();
      const onResize = () => { resize(); renderOnce(); };
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        io.disconnect();
        cleanup();
      };
    }

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      current.x += (target.x - current.x) * 0.045;
      current.y += (target.y - current.y) * 0.045;
      current.scroll += (target.scroll - current.scroll) * 0.08;

      uniforms.uTime.value = t;
      uniforms.uScroll.value = current.scroll;
      orb.rotation.y = t * 0.12 + current.scroll * 2.4;
      orb.rotation.x = t * 0.05 + current.scroll * 0.9;
      const s = 1 + current.scroll * 0.38;
      orb.scale.setScalar(s);
      stars.rotation.y = -t * 0.03 - current.scroll * 1.2;
      stars.rotation.z = current.scroll * 0.5;
      starMat.size = 0.02 + current.scroll * 0.035;
      group.rotation.y = current.x;
      group.rotation.x = current.y;
      renderOnce();
    };
    raf = requestAnimationFrame(tick);

    function cleanup() {
      cancelAnimationFrame(raf);
      window.removeEventListener('hero:progress', onScrollEvt);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('resize', resize);
      orbGeo.dispose(); orbMat.dispose();
      starGeo.dispose(); starMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.parentElement?.removeChild(renderer.domElement);
    }
    window.addEventListener('resize', resize);
    return () => { io.disconnect(); cleanup(); };
  }, []);

  return <div ref={mountRef} aria-hidden className="absolute inset-0 opacity-90 md:opacity-100 [&>canvas]:block" />;
}
