import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SiLeetcode } from "react-icons/si";
import { FaExternalLinkAlt, FaFire, FaTrophy } from "react-icons/fa";
import { API_BASE } from "../config/api";
import "./styles/LeetCodeStats.css";

interface LeetCodeData {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  ranking: number;
}

const DEFAULT_LEETCODE: LeetCodeData = {
  username: "Coder_2006_24",
  totalSolved: 261,
  easySolved: 199,
  mediumSolved: 56,
  hardSolved: 6,
  ranking: 646692,
};

interface DifficultyCardProps {
  label: "Easy" | "Medium" | "Hard";
  count: number;
  total: number;
  color: string;
  glow: string;
}

const DifficultyCard3D: React.FC<DifficultyCardProps> = ({
  label,
  count,
  total,
  color,
  glow,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const pct = total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 16,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div
      ref={cardRef}
      className="lc-diff-card"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.active ? "10px" : "0px"})`,
        transition: tilt.active
          ? "transform 0.08s ease-out"
          : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <div
        className="lc-diff-glow"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${glow}, transparent 65%)`,
          opacity: tilt.active ? 1 : 0,
        }}
      />
      <div className="lc-diff-inner">
        <div className="lc-diff-top">
          <span className="lc-diff-label" style={{ color }}>
            <span className="lc-diff-dot" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
            {label}
          </span>
          <span className="lc-diff-pct">{pct}%</span>
        </div>
        <div className="lc-diff-count">{count}</div>
        <div className="lc-progress-track">
          <div
            className="lc-progress-fill"
            style={{
              width: `${Math.max(pct, 6)}%`,
              background: `linear-gradient(90deg, ${color}, ${color}99)`,
              boxShadow: `0 0 12px ${glow}`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

const LeetCodeStats = () => {
  const [stats, setStats] = useState<LeetCodeData>(DEFAULT_LEETCODE);
  const [displayTotal, setDisplayTotal] = useState<number>(DEFAULT_LEETCODE.totalSolved);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    fetch(`${API_BASE}/leetcode`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.totalSolved === "number") {
          setStats(data);
        }
      })
      .catch(() => {});
  }, []);

  // Smooth count-up animation when stats update
  useEffect(() => {
    const target = stats.totalSolved;
    const start = Math.max(0, target - 45);
    const duration = 900;
    const startTime = performance.now();
    let rafId: number;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayTotal(Math.round(start + (target - start) * eased));
      if (p < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stats.totalSolved]);

  // Three.js 3D Dynamic Orbital Core
  useEffect(() => {
    const container = canvasWrapRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    const group = new THREE.Group();
    scene.add(group);

    // Core glowing icosahedron wireframe
    const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Inner solid faceted gem
    const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      wireframe: true,
      transparent: true,
      opacity: 0.6,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    group.add(innerMesh);

    // Three difficulty-colored orbital rings
    const ringConfigs = [
      { radius: 1.55, tube: 0.022, color: 0x10b981, rx: 1.1, ry: 0.4 },
      { radius: 1.82, tube: 0.022, color: 0xf59e0b, rx: -0.9, ry: 0.8 },
      { radius: 2.08, tube: 0.02, color: 0xef4444, rx: 0.4, ry: -1.1 },
    ];
    const rings: THREE.Mesh[] = [];
    const ringGeos: THREE.BufferGeometry[] = [];
    const ringMats: THREE.Material[] = [];

    ringConfigs.forEach((cfg) => {
      const g = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 80);
      const m = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.72,
      });
      const mesh = new THREE.Mesh(g, m);
      mesh.rotation.x = cfg.rx;
      mesh.rotation.y = cfg.ry;
      group.add(mesh);
      rings.push(mesh);
      ringGeos.push(g);
      ringMats.push(m);
    });

    // Ambient floating particles
    const particleCount = 90;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.4 + Math.random() * 1.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      posArray[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      posArray[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      posArray[i * 3 + 2] = r * Math.cos(phi);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: 0xe9d5ff,
      size: 0.045,
      transparent: true,
      opacity: 0.75,
    });
    const pts = new THREE.Points(ptsGeo, ptsMat);
    group.add(pts);

    let isInView = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (document.hidden || !isInView) return;

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!reducedMotion) {
        coreMesh.rotation.y += dt * 0.45;
        coreMesh.rotation.x += dt * 0.2;
        innerMesh.rotation.y -= dt * 0.7;
        innerMesh.rotation.z += dt * 0.35;

        rings[0].rotation.z += dt * 0.55;
        rings[1].rotation.z -= dt * 0.42;
        rings[2].rotation.x += dt * 0.38;
        pts.rotation.y += dt * 0.15;
      }

      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.08;
      group.rotation.y = mouseRef.current.x * 0.45;
      group.rotation.x = -mouseRef.current.y * 0.35;

      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSectionMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  return (
    <div
      className="leetcode-section"
      id="leetcode"
      onMouseMove={handleSectionMouseMove}
    >
      <div className="leetcode-container section-container">
        <div className="lc-header-row">
          <h2>
            LeetCode <span>Problem Solving</span>
          </h2>
          <a
            href={`https://leetcode.com/u/${stats.username}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="lc-profile-pill"
          >
            <SiLeetcode className="lc-pill-icon" />
            <span>@{stats.username}</span>
            <FaExternalLinkAlt className="lc-pill-ext" />
          </a>
        </div>

        <div className="lc-main-grid">
          <div className="lc-orb-panel">
            <div className="lc-orb-glow" />
            <div className="lc-canvas-wrap" ref={canvasWrapRef} />
            <div className="lc-orb-overlay">
              <span className="lc-total-label">Total Solved</span>
              <span className="lc-total-number">{displayTotal}</span>
              <div className="lc-meta-badges">
                <span className="lc-meta-chip">
                  <FaTrophy /> Rank #{stats.ranking.toLocaleString()}
                </span>
                <span className="lc-meta-chip lc-live-chip">
                  <FaFire /> Live Sync
                </span>
              </div>
            </div>
          </div>

          <div className="lc-cards-panel">
            <DifficultyCard3D
              label="Easy"
              count={stats.easySolved}
              total={stats.totalSolved}
              color="#10b981"
              glow="rgba(16, 185, 129, 0.28)"
            />
            <DifficultyCard3D
              label="Medium"
              count={stats.mediumSolved}
              total={stats.totalSolved}
              color="#f59e0b"
              glow="rgba(245, 158, 11, 0.28)"
            />
            <DifficultyCard3D
              label="Hard"
              count={stats.hardSolved}
              total={stats.totalSolved}
              color="#ef4444"
              glow="rgba(239, 68, 68, 0.28)"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeetCodeStats;
