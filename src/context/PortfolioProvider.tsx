import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { API_BASE, resolveAssetUrl } from "../config/api";
import { Project, defaultProjects } from "../data/projectsData";
import { Certification, defaultCertifications } from "../components/Certifications";
import { OpenSourceOrg, defaultOpenSourceOrgs } from "../components/OpenSource";

export interface SiteSettings {
  profileImage: string;
  resumeUrl: string;
  resumeName: string;
}

export interface PlatformRating {
  handle: string;
  rating: number;
  maxRating: number;
  rank?: string;
  stars?: string;
}

export interface LeetCodeData {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  ranking: number;
  codeforces?: PlatformRating;
  codechef?: PlatformRating;
}

const DEFAULT_SETTINGS: SiteSettings = {
  profileImage: "/images/profile-avatar.jpg",
  resumeUrl: "/Debojit_Dey_Resume.pdf",
  resumeName: "Debojit_Dey_Resume.pdf",
};

const DEFAULT_LEETCODE: LeetCodeData = {
  username: "Coder_2006_24",
  totalSolved: 267,
  easySolved: 205,
  mediumSolved: 56,
  hardSolved: 6,
  ranking: 626081,
  codeforces: {
    handle: "Debojit4_0_2",
    rating: 912,
    maxRating: 942,
    rank: "newbie",
  },
  codechef: {
    handle: "code_hard2006",
    rating: 1193,
    maxRating: 1193,
    stars: "1★",
  },
};

const CACHE_KEY = "debojit_portfolio_cache_v1";

interface CachedPayload {
  projects?: Project[];
  certifications?: Certification[];
  openSourceOrgs?: OpenSourceOrg[];
  settings?: SiteSettings;
  leetcode?: LeetCodeData;
}

function readCache(): CachedPayload {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeCache(patch: CachedPayload) {
  try {
    const prev = readCache();
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...prev, ...patch }));
  } catch {}
}

interface PortfolioContextValue {
  projects: Project[];
  certifications: Certification[];
  openSourceOrgs: OpenSourceOrg[];
  settings: SiteSettings;
  leetcode: LeetCodeData;
  setProjectsState: (next: Project[]) => void;
  setCertificationsState: (next: Certification[]) => void;
  setOpenSourceState: (next: OpenSourceOrg[]) => void;
  setSettingsState: (next: SiteSettings) => void;
  refreshAll: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

async function fetchJsonNoCache<T>(path: string): Promise<T | null> {
  try {
    const sep = path.includes("?") ? "&" : "?";
    const res = await fetch(`${API_BASE}${path}${sep}_t=${Date.now()}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const PortfolioProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const initial = readCache();
  const [projects, setProjects] = useState<Project[]>(
    Array.isArray(initial.projects) && initial.projects.length > 0
      ? initial.projects
      : defaultProjects
  );
  const [certifications, setCertifications] = useState<Certification[]>(
    Array.isArray(initial.certifications) && initial.certifications.length > 0
      ? initial.certifications
      : defaultCertifications
  );
  const [openSourceOrgs, setOpenSourceOrgs] = useState<OpenSourceOrg[]>(
    Array.isArray(initial.openSourceOrgs) && initial.openSourceOrgs.length > 0
      ? initial.openSourceOrgs
      : defaultOpenSourceOrgs
  );
  const [settings, setSettings] = useState<SiteSettings>(
    initial.settings ? { ...DEFAULT_SETTINGS, ...initial.settings } : DEFAULT_SETTINGS
  );
  const [leetcode, setLeetcode] = useState<LeetCodeData>(
    initial.leetcode ? { ...DEFAULT_LEETCODE, ...initial.leetcode } : DEFAULT_LEETCODE
  );

  const setProjectsState = useCallback((next: Project[]) => {
    setProjects(next);
    writeCache({ projects: next });
  }, []);

  const setCertificationsState = useCallback((next: Certification[]) => {
    setCertifications(next);
    writeCache({ certifications: next });
  }, []);

  const setOpenSourceState = useCallback((next: OpenSourceOrg[]) => {
    setOpenSourceOrgs(next);
    writeCache({ openSourceOrgs: next });
  }, []);

  const setSettingsState = useCallback((next: SiteSettings) => {
    setSettings(next);
    writeCache({ settings: next });
  }, []);

  const refreshAll = useCallback(async () => {
    const [p, c, os, s, lc] = await Promise.all([
      fetchJsonNoCache<Project[]>("/projects"),
      fetchJsonNoCache<Certification[]>("/certifications"),
      fetchJsonNoCache<OpenSourceOrg[]>("/opensource"),
      fetchJsonNoCache<SiteSettings>("/settings"),
      fetchJsonNoCache<LeetCodeData>("/leetcode"),
    ]);

    if (Array.isArray(p)) {
      setProjects(p);
      writeCache({ projects: p });
    }
    if (Array.isArray(c)) {
      setCertifications(c);
      writeCache({ certifications: c });
    }
    if (Array.isArray(os)) {
      setOpenSourceOrgs(os);
      writeCache({ openSourceOrgs: os });
    }
    if (s && typeof s === "object") {
      const merged = { ...DEFAULT_SETTINGS, ...s };
      setSettings(merged);
      writeCache({ settings: merged });
      if (merged.profileImage) {
        const preload = new Image();
        preload.src = resolveAssetUrl(merged.profileImage);
      }
    }
    if (lc && typeof lc.totalSolved === "number") {
      setLeetcode(lc);
      writeCache({ leetcode: lc });
    }

    // If Render was waking up from cold start (all failed), retry once after 4s
    if (!p && !c && !os && !s) {
      setTimeout(() => {
        fetchJsonNoCache<Project[]>("/projects").then((rp) => rp && setProjectsState(rp));
        fetchJsonNoCache<Certification[]>("/certifications").then((rc) => rc && setCertificationsState(rc));
        fetchJsonNoCache<OpenSourceOrg[]>("/opensource").then((ros) => ros && setOpenSourceState(ros));
        fetchJsonNoCache<SiteSettings>("/settings").then(
          (rs) => rs && setSettingsState({ ...DEFAULT_SETTINGS, ...rs })
        );
      }, 4000);
    }
  }, [setProjectsState, setCertificationsState, setOpenSourceState, setSettingsState]);

  useEffect(() => {
    refreshAll();

    // Sync across tabs when admin updates localStorage
    const onStorage = (e: StorageEvent) => {
      if (e.key === CACHE_KEY && e.newValue) {
        try {
          const parsed: CachedPayload = JSON.parse(e.newValue);
          if (parsed.projects) setProjects(parsed.projects);
          if (parsed.certifications) setCertifications(parsed.certifications);
          if (parsed.openSourceOrgs) setOpenSourceOrgs(parsed.openSourceOrgs);
          if (parsed.settings) setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
          if (parsed.leetcode) setLeetcode(parsed.leetcode);
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refreshAll]);

  return (
    <PortfolioContext.Provider
      value={{
        projects,
        certifications,
        openSourceOrgs,
        settings,
        leetcode,
        setProjectsState,
        setCertificationsState,
        setOpenSourceState,
        setSettingsState,
        refreshAll,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within PortfolioProvider");
  }
  return ctx;
}
