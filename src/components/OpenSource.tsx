import React, { useState, useRef } from "react";
import { FaGithub, FaCodeBranch, FaExternalLinkAlt } from "react-icons/fa";
import { usePortfolio } from "../context/PortfolioProvider";
import "./styles/OpenSource.css";

export interface OpenSourceOrg {
  id: string;
  name: string;
  program: "LFX" | "GSoC";
  githubOrg?: string;
  repo?: string;
  url: string;
  fallbackCount: number;
  mergedCount?: number;
}

export const defaultOpenSourceOrgs: OpenSourceOrg[] = [
  {
    id: "os-stdlib",
    name: "stdlib",
    program: "GSoC",
    githubOrg: "stdlib-js",
    repo: "",
    url: "https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037+org%3Astdlib-js",
    fallbackCount: 31,
    mergedCount: 31,
  },
  {
    id: "os-openvino",
    name: "OpenVINO",
    program: "GSoC",
    githubOrg: "openvinotoolkit",
    repo: "",
    url: "https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037+org%3Aopenvinotoolkit",
    fallbackCount: 1,
    mergedCount: 1,
  },
  {
    id: "os-sugarlabs",
    name: "Sugar Labs",
    program: "GSoC",
    githubOrg: "sugarlabs",
    repo: "sugarlabs/musicblocks",
    url: "https://github.com/sugarlabs/musicblocks/pulls?q=is%3Apr+author%3Adebojitdey037+is%3Amerged",
    fallbackCount: 3,
    mergedCount: 3,
  },
  {
    id: "os-meshery",
    name: "Meshery",
    program: "LFX",
    githubOrg: "meshery",
    repo: "",
    url: "https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037+org%3Ameshery",
    fallbackCount: 11,
    mergedCount: 11,
  },
  {
    id: "os-kubescape",
    name: "KubeScape",
    program: "LFX",
    githubOrg: "kubescape",
    repo: "kubescape/kubescape",
    url: "https://github.com/kubescape/kubescape/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
    mergedCount: 1,
  },
  {
    id: "os-kubescape-io",
    name: "KubeScape.io",
    program: "LFX",
    githubOrg: "kubescape",
    repo: "kubescape/kubescape.io",
    url: "https://github.com/kubescape/kubescape.io/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
    mergedCount: 1,
  },
  {
    id: "os-backstage",
    name: "Backstage",
    program: "LFX",
    githubOrg: "backstage",
    repo: "backstage/backstage",
    url: "https://github.com/backstage/backstage/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
    mergedCount: 1,
  },
  {
    id: "os-oppia",
    name: "Oppia",
    program: "GSoC",
    githubOrg: "oppia",
    repo: "oppia/oppia",
    url: "https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037+org%3Aoppia",
    fallbackCount: 1,
    mergedCount: 1,
  },
  {
    id: "os-sympy",
    name: "SymPy",
    program: "GSoC",
    githubOrg: "sympy",
    repo: "sympy/sympy",
    url: "https://github.com/sympy/sympy/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
    mergedCount: 1,
  },
  {
    id: "os-kubescape-node-agent",
    name: "KubeScape Node-Agent",
    program: "LFX",
    githubOrg: "kubescape",
    repo: "kubescape/node-agent",
    url: "https://github.com/kubescape/node-agent/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
    mergedCount: 1,
  },
  {
    id: "os-kubescape-regolibrary",
    name: "KubeScape Regolibrary",
    program: "LFX",
    githubOrg: "kubescape",
    repo: "kubescape/regolibrary",
    url: "https://github.com/kubescape/regolibrary/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
    mergedCount: 1,
  },
];

interface TiltCardProps {
  org: OpenSourceOrg;
  index: number;
}

const TiltOrgCard: React.FC<TiltCardProps> = ({ org, index }) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 18,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const count = org.mergedCount ?? org.fallbackCount ?? 0;

  return (
    <a
      ref={cardRef}
      href={org.url}
      target="_blank"
      rel="noopener noreferrer"
      className="os-card-3d"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.active ? "12px" : "0px"})`,
        transition: tilt.active ? "transform 0.08s ease-out" : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
        animationDelay: `${index * 0.08}s`,
      }}
    >
      <div
        className="os-card-glow"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(168, 85, 247, 0.28), transparent 65%)`,
          opacity: tilt.active ? 1 : 0,
        }}
      />
      <div className="os-card-inner">
        <div className="os-org-left">
          <div className="os-org-icon">
            <FaGithub />
          </div>
          <div className="os-org-meta">
            <span className="os-org-name">{org.name}</span>
            <span className="os-org-sub">
              {org.repo || org.githubOrg || "Open Source"} <FaExternalLinkAlt className="os-ext-icon" />
            </span>
          </div>
        </div>

        <div className="os-pr-badge">
          <span className="os-pr-label">
            <FaCodeBranch /> merged
          </span>
          <span className="os-pr-count">{count}</span>
        </div>
      </div>
    </a>
  );
};

const sortByMergedDesc = (a: OpenSourceOrg, b: OpenSourceOrg) =>
  (b.mergedCount ?? b.fallbackCount ?? 0) - (a.mergedCount ?? a.fallbackCount ?? 0) ||
  a.name.localeCompare(b.name);

const OpenSource = () => {
  const { openSourceOrgs: orgs } = usePortfolio();

  const lfxOrgs = orgs.filter((o) => o.program === "LFX").sort(sortByMergedDesc);
  const gsocOrgs = orgs.filter((o) => o.program === "GSoC").sort(sortByMergedDesc);
  const totalMerged = orgs.reduce((sum, o) => sum + (o.mergedCount ?? o.fallbackCount ?? 0), 0);

  return (
    <div className="opensource-section" id="opensource">
      <div className="opensource-container section-container">
        <div className="os-header-row">
          <h2>
            OpenSource <span>Contributions</span>
          </h2>
          <div className="os-total-pill">
            <span className="os-total-dot" />
            <span>{totalMerged} Merged PRs</span>
          </div>
        </div>

        <div className="os-programs-grid">
          <div className="os-program-column">
            <div className="os-program-header">
              <span className="os-program-tag os-tag-lfx">LFX</span>
              <span className="os-program-subtitle">Linux Foundation Mentorship Orgs</span>
            </div>
            <div className="os-cards-stack">
              {lfxOrgs.map((org, idx) => (
                <TiltOrgCard key={org.id} org={org} index={idx} />
              ))}
            </div>
          </div>

          <div className="os-program-column">
            <div className="os-program-header">
              <span className="os-program-tag os-tag-gsoc">GSoC</span>
              <span className="os-program-subtitle">Google Summer of Code Orgs</span>
            </div>
            <div className="os-cards-stack">
              {gsocOrgs.map((org, idx) => (
                <TiltOrgCard key={org.id} org={org} index={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenSource;
