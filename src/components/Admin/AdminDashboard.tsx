import React, { useState, useEffect } from "react";
import "../styles/Admin.css";
import { Project } from "../../data/projectsData";
import { Certification } from "../Certifications";
import { OpenSourceOrg } from "../OpenSource";
import { FiPlus, FiEdit2, FiTrash2, FiLogOut, FiArrowLeft, FiUpload, FiCheck, FiAward, FiGitPullRequest, FiUser } from "react-icons/fi";
import { API_BASE, resolveAssetUrl } from "../../config/api";
import { usePortfolio } from "../../context/PortfolioProvider";

interface Props {
  onExit: () => void;
}

export const AdminDashboard: React.FC<Props> = ({ onExit }) => {
  const {
    projects,
    certifications: certs,
    openSourceOrgs,
    settings,
    setProjectsState,
    setCertificationsState,
    setOpenSourceState,
    setSettingsState,
  } = usePortfolio();
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("debojit_admin_token")
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"projects" | "certifications" | "opensource" | "profile">("projects");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [certForm, setCertForm] = useState<Partial<Certification>>({
    title: "", issuer: "", issuedDate: "", credentialId: "", credentialUrl: "", logo: "",
  });

  const [isOsModalOpen, setIsOsModalOpen] = useState(false);
  const [osForm, setOsForm] = useState<Partial<OpenSourceOrg>>({
    name: "", program: "LFX", githubOrg: "", repo: "", url: "", fallbackCount: 1,
  });

  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropZoom, setCropZoom] = useState<number>(1.2);
  const [cropX, setCropX] = useState<number>(0);
  const [cropY, setCropY] = useState<number>(0);
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const [formData, setFormData] = useState<Partial<Project>>({
    title: "",
    category: "",
    tools: "",
    description: "",
    image: "/images/placeholder.webp",
    link: "",
    github: "",
  });
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API_BASE}/projects?_t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setProjectsState(data);
        }
      }
    } catch {}
  };

  useEffect(() => {
    if (token) {
      fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
        .then((res) => {
          if (res.status === 401 || res.status === 403) {
            localStorage.removeItem("debojit_admin_token");
            setToken(null);
            setLoginError("Session expired. Please sign in again.");
          }
        })
        .catch(() => {});
    }
    fetchProjects();
    fetchCerts();
    fetchOpenSource();
    fetchSettings();
  }, [token]);

  const fetchCerts = async () => {
    try {
      const res = await fetch(`${API_BASE}/certifications?_t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setCertificationsState(data);
      }
    } catch {}
  };

  const fetchOpenSource = async () => {
    try {
      const res = await fetch(`${API_BASE}/opensource?_t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setOpenSourceState(data);
      }
    } catch {}
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/settings?_t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSettingsState({ ...settings, ...data });
      }
    } catch {}
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      localStorage.setItem("debojit_admin_token", data.token);
      setToken(data.token);
      setMessage({ text: "Signed in successfully!", type: "success" });
    } catch (err: any) {
      setLoginError(err.message || "Failed to log in");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("debojit_admin_token");
    setToken(null);
  };

  const openAddModal = () => {
    setEditingProject(null);
    setFormData({
      title: "",
      category: "",
      tools: "",
      description: "",
      image: "/images/placeholder.webp",
      link: "",
      github: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (p: Project) => {
    setEditingProject(p);
    setFormData(p);
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const data = new FormData();
    data.append("image", file);

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });

      if (!res.ok) throw new Error("Upload failed");
      const result = await res.json();
      setFormData((prev) => ({ ...prev, image: result.url }));
      setMessage({ text: "Image uploaded successfully!", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message || "Upload error", type: "error" });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      alert("Please fill in the project title and description.");
      return;
    }

    try {
      const url = editingProject
        ? `${API_BASE}/projects/${editingProject.id}`
        : `${API_BASE}/projects`;
      const method = editingProject ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to save project");
      }

      await fetchProjects();
      setIsModalOpen(false);
      setMessage({
        text: editingProject ? "Project updated successfully!" : "New project added successfully!",
        type: "success",
      });
    } catch (err: any) {
      setMessage({ text: err.message || "Save error", type: "error" });
    }
  };

  const handleDeleteProject = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/projects/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to delete project");
      await fetchProjects();
      setMessage({ text: "Project deleted successfully!", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message || "Delete error", type: "error" });
    }
  };

  if (!token) {
    return (
      <div className="admin-root admin-login-wrapper">
        <div className="admin-card">
          <h2 className="admin-title">Admin Portal</h2>
          <p className="admin-subtitle">Sign in to manage projects and portfolio content</p>

          {loginError && <div className="admin-error">{loginError}</div>}

          <form onSubmit={handleLogin}>
            <div className="admin-form-group">
              <label className="admin-label">Username / Email</label>
              <input
                type="text"
                className="admin-input"
                placeholder="Username or email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Password</label>
              <input
                type="password"
                className="admin-input"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="admin-btn admin-btn-primary" disabled={loading}>
              {loading ? "Authenticating..." : "Sign In"}
            </button>
          </form>

          <div style={{ marginTop: "24px", textAlign: "center" }}>
            <button
              onClick={onExit}
              className="admin-btn admin-btn-secondary"
              style={{ width: "100%" }}
            >
              <FiArrowLeft /> Back to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.title || !certForm.issuer) { alert("Title and issuer required"); return; }
    try {
      const res = await fetch(`${API_BASE}/certifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(certForm),
      });
      if (!res.ok) throw new Error("Failed to add certification");
      await fetchCerts();
      setIsCertModalOpen(false);
      setCertForm({ title: "", issuer: "", issuedDate: "", credentialId: "", credentialUrl: "", logo: "" });
      setMessage({ text: "Certification added!", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message, type: "error" });
    }
  };

  const handleDeleteCert = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      const res = await fetch(`${API_BASE}/certifications/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete");
      await fetchCerts();
      setMessage({ text: "Certification deleted!", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message, type: "error" });
    }
  };

  const handleAddOsOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!osForm.name) { alert("Organization name is required"); return; }
    try {
      const res = await fetch(`${API_BASE}/opensource`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(osForm),
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("debojit_admin_token");
          setToken(null);
          setLoginError("Session expired. Please sign in again.");
        }
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to add organization");
      }
      const created = await res.json();
      setOpenSourceState([...openSourceOrgs, created]);
      setIsOsModalOpen(false);
      setOsForm({ name: "", program: "LFX", githubOrg: "", repo: "", url: "", fallbackCount: 1 });
      setMessage({ text: "Organization added! Live PR count synced.", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message, type: "error" });
    }
  };

  const handleDeleteOsOrg = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" from OpenSource Contributions?`)) return;
    try {
      const res = await fetch(`${API_BASE}/opensource/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("debojit_admin_token");
          setToken(null);
          setLoginError("Session expired. Please sign in again.");
        }
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to delete");
      }
      setOpenSourceState(openSourceOrgs.filter((o) => o.id !== id));
      setMessage({ text: "Organization deleted!", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message, type: "error" });
    }
  };

  const handleProfilePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCropSrc(reader.result);
        setCropZoom(1.2);
        setCropX(0);
        setCropY(0);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleOpenCurrentCrop = () => {
    setCropSrc(resolveAssetUrl(settings.profileImage));
    setCropZoom(1.3);
    setCropX(0);
    setCropY(15);
  };

  const handleSaveCroppedPhoto = async () => {
    if (!cropSrc) return;
    setUploading(true);
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image for cropping"));
        img.src = cropSrc;
      });

      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unsupported");

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const scaleBase = Math.max(size / img.width, size / img.height);
      const drawW = img.width * scaleBase * cropZoom;
      const drawH = img.height * scaleBase * cropZoom;
      const drawX = (size - drawW) / 2 + (cropX / 240) * size;
      const drawY = (size - drawH) / 2 + (cropY / 240) * size;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.restore();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/webp", 0.88)
      );
      if (!blob) throw new Error("Failed to export cropped image");

      const data = new FormData();
      data.append("image", blob, "profile-cropped.webp");
      const res = await fetch(`${API_BASE}/settings/photo`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("debojit_admin_token");
          setToken(null);
          setLoginError("Session expired. Please sign in again.");
        }
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Upload failed (${res.status})`);
      }
      const updated = await res.json();
      setSettingsState(updated);
      setCropSrc(null);
      setMessage({ text: "Circular photo trimmed & saved!", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message || "Crop upload error", type: "error" });
    } finally {
      setUploading(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const data = new FormData();
    data.append("resume", file);
    try {
      const res = await fetch(`${API_BASE}/settings/resume`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: data,
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("debojit_admin_token");
          setToken(null);
          setLoginError("Session expired. Please sign in again.");
        }
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Resume upload failed (${res.status})`);
      }
      const updated = await res.json();
      setSettingsState(updated);
      setMessage({ text: "Resume updated! Old resume replaced.", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message || "Upload error", type: "error" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-root">
      <div className="admin-header">
        <div>
          <h1 className="admin-title" style={{ fontSize: "2rem" }}>
            Debojit Dey – Portfolio Manager
          </h1>
          <p className="admin-subtitle" style={{ margin: 0 }}>
            Manage projects and certifications shown on your live portfolio
          </p>
        </div>

        <div className="admin-header-actions">
          <button onClick={onExit} className="admin-btn admin-btn-secondary">
            <FiArrowLeft /> View Website
          </button>
          {activeTab === "projects" && (
            <button onClick={openAddModal} className="admin-btn admin-btn-primary" style={{ width: "auto" }}>
              <FiPlus /> Add Project
            </button>
          )}
          {activeTab === "certifications" && (
            <button onClick={() => setIsCertModalOpen(true)} className="admin-btn admin-btn-primary" style={{ width: "auto" }}>
              <FiPlus /> Add Certification
            </button>
          )}
          {activeTab === "opensource" && (
            <button onClick={() => setIsOsModalOpen(true)} className="admin-btn admin-btn-primary" style={{ width: "auto" }}>
              <FiPlus /> Add Organization
            </button>
          )}
          <button onClick={handleLogout} className="admin-btn admin-btn-danger">
            <FiLogOut /> Logout
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: "12px", marginBottom: "24px", borderBottom: "1px solid #222", paddingBottom: "0", flexWrap: "wrap" }}>
        <button
          onClick={() => setActiveTab("projects")}
          style={{
            background: "none", border: "none", color: activeTab === "projects" ? "#fff" : "#555",
            fontFamily: "inherit", fontSize: "15px", fontWeight: 600, padding: "12px 20px",
            cursor: "pointer", borderBottom: activeTab === "projects" ? "2px solid #9b59b6" : "2px solid transparent",
            transition: "0.2s",
          }}
        >
          Projects ({projects.length})
        </button>
        <button
          onClick={() => setActiveTab("certifications")}
          style={{
            background: "none", border: "none", color: activeTab === "certifications" ? "#fff" : "#555",
            fontFamily: "inherit", fontSize: "15px", fontWeight: 600, padding: "12px 20px",
            cursor: "pointer", borderBottom: activeTab === "certifications" ? "2px solid #9b59b6" : "2px solid transparent",
            transition: "0.2s", display: "flex", alignItems: "center", gap: "6px",
          }}
        >
          <FiAward /> Certifications ({certs.length})
        </button>
        <button
          onClick={() => setActiveTab("opensource")}
          style={{
            background: "none", border: "none", color: activeTab === "opensource" ? "#fff" : "#555",
            fontFamily: "inherit", fontSize: "15px", fontWeight: 600, padding: "12px 20px",
            cursor: "pointer", borderBottom: activeTab === "opensource" ? "2px solid #9b59b6" : "2px solid transparent",
            transition: "0.2s", display: "flex", alignItems: "center", gap: "6px",
          }}
        >
          <FiGitPullRequest /> OpenSource ({openSourceOrgs.length})
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          style={{
            background: "none", border: "none", color: activeTab === "profile" ? "#fff" : "#555",
            fontFamily: "inherit", fontSize: "15px", fontWeight: 600, padding: "12px 20px",
            cursor: "pointer", borderBottom: activeTab === "profile" ? "2px solid #9b59b6" : "2px solid transparent",
            transition: "0.2s", display: "flex", alignItems: "center", gap: "6px",
          }}
        >
          <FiUser /> Photo & Resume
        </button>
      </div>

      {message && (
        <div className={message.type === "success" ? "admin-success" : "admin-error"}>
          {message.text}
        </div>
      )}

      {activeTab === "projects" && (
        <div className="admin-grid">
        {projects.map((p, idx) => (
          <div className="admin-project-card" key={p.id}>
            <img
              src={p.image || "/images/placeholder.webp"}
              alt={p.title}
              className="admin-project-img"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/images/placeholder.webp";
              }}
            />
            <div className="admin-project-body">
              <span className="admin-project-category">0{idx + 1} • {p.category}</span>
              <h3 className="admin-project-title">{p.title}</h3>
              <p className="admin-project-desc">{p.description}</p>
              <div className="admin-project-tools">
                <strong>Tech:</strong> {p.tools}
              </div>

              <div className="admin-project-actions">
                <button
                  onClick={() => openEditModal(p)}
                  className="admin-btn admin-btn-secondary"
                  style={{ flex: 1 }}
                >
                  <FiEdit2 /> Edit
                </button>
                <button
                  onClick={() => handleDeleteProject(p.id, p.title)}
                  className="admin-btn admin-btn-danger"
                  style={{ flex: 1 }}
                >
                  <FiTrash2 /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      {activeTab === "certifications" && (
        <div className="admin-grid">
          {certs.map((cert) => (
            <div className="admin-project-card" key={cert.id} style={{ minHeight: "auto" }}>
              <div style={{ padding: "20px", display: "flex", gap: "14px", alignItems: "center" }}>
                {cert.logo && (
                  <img src={cert.logo} alt={cert.issuer} style={{ width: 44, height: 44, objectFit: "contain", borderRadius: 8, background: "#fff", padding: 4 }} />
                )}
                <div>
                  <span className="admin-project-category">{cert.issuer} · {cert.issuedDate}</span>
                  <h3 className="admin-project-title" style={{ margin: "4px 0 0" }}>{cert.title}</h3>
                  {cert.credentialId && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#555" }}>ID: {cert.credentialId}</p>}
                </div>
              </div>
              <div className="admin-project-body" style={{ paddingTop: 0 }}>
                <div className="admin-project-actions">
                  {cert.credentialUrl && (
                    <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn-secondary" style={{ flex: 1, textAlign: "center" }}>
                      View
                    </a>
                  )}
                  <button onClick={() => handleDeleteCert(cert.id, cert.title)} className="admin-btn admin-btn-danger" style={{ flex: 1 }}>
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "opensource" && (
        <div className="admin-grid">
          {openSourceOrgs.map((org) => (
            <div className="admin-project-card" key={org.id} style={{ minHeight: "auto" }}>
              <div className="admin-project-body">
                <span className="admin-project-category">{org.program} · Merged PRs: {org.mergedCount ?? org.fallbackCount}</span>
                <h3 className="admin-project-title">{org.name}</h3>
                <p style={{ margin: "4px 0 12px", fontSize: 13, color: "#888" }}>
                  {org.repo ? `Repo: ${org.repo}` : `Org: ${org.githubOrg || "—"}`}
                </p>
                <div className="admin-project-actions">
                  <a href={org.url} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn-secondary" style={{ flex: 1, textAlign: "center" }}>
                    View PRs
                  </a>
                  <button onClick={() => handleDeleteOsOrg(org.id, org.name)} className="admin-btn admin-btn-danger" style={{ flex: 1 }}>
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "profile" && (
        <div className="admin-grid">
          <div className="admin-project-card" style={{ minHeight: "auto" }}>
            <div className="admin-project-body">
              <span className="admin-project-category">ABOUT SECTION</span>
              <h3 className="admin-project-title">Profile Photo (Circular)</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "16px", margin: "16px 0", flexWrap: "wrap" }}>
                <img
                  src={resolveAssetUrl(settings.profileImage)}
                  alt="Profile Preview"
                  style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover", border: "2px solid #9b59b6" }}
                />
                <label className="admin-btn admin-btn-primary" style={{ cursor: "pointer", width: "auto" }}>
                  <FiUpload /> {uploading ? "Uploading..." : "Upload & Trim Photo"}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleProfilePhotoUpload} disabled={uploading} />
                </label>
                <button type="button" onClick={handleOpenCurrentCrop} className="admin-btn admin-btn-secondary" style={{ width: "auto" }}>
                  Trim Current Photo
                </button>
              </div>
            </div>
          </div>

          <div className="admin-project-card" style={{ minHeight: "auto" }}>
            <div className="admin-project-body">
              <span className="admin-project-category">DOCUMENT</span>
              <h3 className="admin-project-title">Resume (PDF)</h3>
              <p style={{ margin: "8px 0 16px", fontSize: 13, color: "#aaa" }}>
                Current: <a href={resolveAssetUrl(settings.resumeUrl)} target="_blank" rel="noopener noreferrer" style={{ color: "#c4b5fd" }}>{settings.resumeName || settings.resumeUrl}</a>
              </p>
              <label className="admin-btn admin-btn-primary" style={{ cursor: "pointer", width: "auto", display: "inline-flex" }}>
                <FiUpload /> {uploading ? "Uploading..." : "Upload New Resume (Replaces Old)"}
                <input type="file" accept="application/pdf,.pdf" style={{ display: "none" }} onChange={handleResumeUpload} disabled={uploading} />
              </label>
            </div>
          </div>
        </div>
      )}

      {cropSrc && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card" style={{ maxWidth: 440 }}>
            <div className="admin-modal-header">
              <h2 className="admin-title" style={{ fontSize: "1.4rem", margin: 0 }}>Trim Circular Photo</h2>
              <button className="admin-modal-close" onClick={() => setCropSrc(null)}>&times;</button>
            </div>
            <p style={{ fontSize: 13, color: "#aaa", margin: "0 0 16px" }}>
              Drag the photo or adjust zoom &amp; position to fit the circle cleanly.
            </p>
            <div
              style={{
                width: 240,
                height: 240,
                margin: "0 auto 20px",
                borderRadius: "50%",
                overflow: "hidden",
                border: "3px solid #9b59b6",
                boxShadow: "0 0 28px rgba(155, 89, 182, 0.45)",
                background: "radial-gradient(circle at 50% 35%, #3b2654 0%, #160f24 100%)",
                cursor: isDraggingCrop ? "grabbing" : "grab",
                position: "relative",
                userSelect: "none",
              }}
              onMouseDown={(e) => {
                setIsDraggingCrop(true);
                setDragStart({ x: e.clientX - cropX, y: e.clientY - cropY });
              }}
              onMouseMove={(e) => {
                if (!isDraggingCrop) return;
                setCropX(e.clientX - dragStart.x);
                setCropY(e.clientY - dragStart.y);
              }}
              onMouseUp={() => setIsDraggingCrop(false)}
              onMouseLeave={() => setIsDraggingCrop(false)}
            >
              <img
                src={cropSrc}
                alt="Crop Preview"
                draggable={false}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `translate(${cropX}px, ${cropY}px) scale(${cropZoom})`,
                  pointerEvents: "none",
                }}
              />
            </div>

            <div className="admin-form-group">
              <label className="admin-label">Zoom ({cropZoom.toFixed(2)}x)</label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={cropZoom}
                onChange={(e) => setCropZoom(Number(e.target.value))}
                style={{ width: "100%" }}
              />
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <div className="admin-form-group" style={{ flex: 1 }}>
                <label className="admin-label">Horizontal ({Math.round(cropX)}px)</label>
                <input
                  type="range"
                  min={-140}
                  max={140}
                  value={cropX}
                  onChange={(e) => setCropX(Number(e.target.value))}
                  style={{ width: "100%" }}
                />
              </div>
              <div className="admin-form-group" style={{ flex: 1 }}>
                <label className="admin-label">Vertical ({Math.round(cropY)}px)</label>
                <input
                  type="range"
                  min={-140}
                  max={140}
                  value={cropY}
                  onChange={(e) => setCropY(Number(e.target.value))}
                  style={{ width: "100%" }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button type="button" className="admin-btn admin-btn-secondary" style={{ flex: 1 }} onClick={() => setCropSrc(null)}>
                Cancel
              </button>
              <button type="button" className="admin-btn admin-btn-primary" style={{ flex: 1 }} onClick={handleSaveCroppedPhoto} disabled={uploading}>
                <FiCheck /> {uploading ? "Saving..." : "Trim & Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {isOsModalOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2 className="admin-title" style={{ fontSize: "1.5rem", margin: 0 }}>Add OpenSource Organization</h2>
              <button className="admin-modal-close" onClick={() => setIsOsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddOsOrg}>
              <div className="admin-form-group">
                <label className="admin-label">Program *</label>
                <select className="admin-input" value={osForm.program || "LFX"} onChange={(e) => setOsForm({ ...osForm, program: e.target.value as "LFX" | "GSoC" })}>
                  <option value="LFX">LFX</option>
                  <option value="GSoC">GSoC</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Organization Name *</label>
                <input type="text" className="admin-input" placeholder="e.g. Meshery, CNCF, stdlib" value={osForm.name || ""} onChange={(e) => setOsForm({ ...osForm, name: e.target.value })} required />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">GitHub Org (for auto PR count)</label>
                <input type="text" className="admin-input" placeholder="e.g. meshery" value={osForm.githubOrg || ""} onChange={(e) => setOsForm({ ...osForm, githubOrg: e.target.value })} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Specific Repo (optional, e.g. owner/repo)</label>
                <input type="text" className="admin-input" placeholder="e.g. kubescape/kubescape" value={osForm.repo || ""} onChange={(e) => setOsForm({ ...osForm, repo: e.target.value })} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">PRs URL (optional)</label>
                <input type="url" className="admin-input" placeholder="Auto-generated if blank" value={osForm.url || ""} onChange={(e) => setOsForm({ ...osForm, url: e.target.value })} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Initial / Fallback Merged Count</label>
                <input type="number" min={0} className="admin-input" value={osForm.fallbackCount ?? 1} onChange={(e) => setOsForm({ ...osForm, fallbackCount: Number(e.target.value) })} />
              </div>
              <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                <button type="button" className="admin-btn admin-btn-secondary" style={{ flex: 1 }} onClick={() => setIsOsModalOpen(false)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary" style={{ flex: 1 }}><FiCheck /> Add Organization</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isCertModalOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2 className="admin-title" style={{ fontSize: "1.5rem", margin: 0 }}>Add Certification</h2>
              <button className="admin-modal-close" onClick={() => setIsCertModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddCert}>
              <div className="admin-form-group">
                <label className="admin-label">Certificate Title *</label>
                <input type="text" className="admin-input" placeholder="e.g. Python (Basic)" value={certForm.title || ""} onChange={(e) => setCertForm({ ...certForm, title: e.target.value })} required />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Issuer *</label>
                <input type="text" className="admin-input" placeholder="e.g. HackerRank, MongoDB, Coursera" value={certForm.issuer || ""} onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })} required />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Issue Date</label>
                <input type="text" className="admin-input" placeholder="e.g. Jul 2026" value={certForm.issuedDate || ""} onChange={(e) => setCertForm({ ...certForm, issuedDate: e.target.value })} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Credential ID</label>
                <input type="text" className="admin-input" placeholder="e.g. 42F88A64BDDB" value={certForm.credentialId || ""} onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Credential URL</label>
                <input type="url" className="admin-input" placeholder="https://..." value={certForm.credentialUrl || ""} onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })} />
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Logo URL</label>
                <input type="text" className="admin-input" placeholder="/images/cert-hackerrank.png" value={certForm.logo || ""} onChange={(e) => setCertForm({ ...certForm, logo: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                <button type="button" className="admin-btn admin-btn-secondary" style={{ flex: 1 }} onClick={() => setIsCertModalOpen(false)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary" style={{ flex: 1 }}><FiCheck /> Add Certification</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <h2 className="admin-title" style={{ fontSize: "1.5rem", margin: 0 }}>
                {editingProject ? "Edit Project" : "Add New Project"}
              </h2>
              <button
                className="admin-modal-close"
                onClick={() => setIsModalOpen(false)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveProject}>
              <div className="admin-form-group">
                <label className="admin-label">Project Title *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. Restaurant Order Management System"
                  value={formData.title || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Category</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. Full-Stack Web App, Android App, AI/ML"
                  value={formData.category || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Tools & Tech Stack</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. React 19, Node.js, Express, MongoDB, JWT"
                  value={formData.tools || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, tools: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Description *</label>
                <textarea
                  rows={4}
                  className="admin-textarea"
                  placeholder="Brief description of what the project does and key engineering highlights..."
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">GitHub Repository URL</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://github.com/debojitdey037/..."
                  value={formData.github || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, github: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Live Demo / Preview URL</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://your-demo-app.vercel.app"
                  value={formData.link || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, link: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-label">Cover Image</label>
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="URL or /images/placeholder.webp"
                    value={formData.image || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                  />
                  <label className="admin-btn admin-btn-secondary" style={{ cursor: "pointer", whiteSpace: "nowrap" }}>
                    <FiUpload /> {uploading ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleFileUpload}
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "28px" }}>
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  style={{ flex: 1 }}
                >
                  <FiCheck /> {editingProject ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

