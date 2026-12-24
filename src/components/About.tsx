import { resolveAssetUrl } from "../config/api";
import { usePortfolio } from "../context/PortfolioProvider";
import "./styles/About.css";

const About = () => {
  const { settings } = usePortfolio();
  const profileImage = resolveAssetUrl(settings.profileImage) || "/images/profile.jpg";

  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <div className="about-profile-card">
          <div className="about-avatar-ring">
            <img
              src={profileImage}
              alt="Debojit Dey"
              loading="eager"
              decoding="async"
              className={`about-avatar-img ${profileImage === "/images/profile.jpg" ? "about-avatar-default" : ""}`}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/images/profile.jpg";
              }}
            />
          </div>
          <div className="about-profile-info">
            <h4 className="about-profile-name">Debojit Dey</h4>
            <p className="about-profile-edu">
              B.Tech in CSE (AI &amp; ML) · Hi-Tech Institute of Engineering &amp; Technology
            </p>
            <p className="about-profile-loc">India</p>
            <p className="about-profile-status">
              Open to SDE &amp; Full Stack Internship
            </p>
          </div>
        </div>
        <h3 className="title">About Me</h3>
        <p className="para">
          Hey! I&apos;m a{" "}
          <span className="highlight">Computer Science student</span> and{" "}
          <span className="highlight">Software Engineer</span> who
          loves turning ideas into clean, reliable code. I specialize in{" "}
          <span className="highlight">Full-Stack Development</span> and enjoy
          exploring <span className="highlight">AI/ML</span>—whether that means
          building scalable web apps, experimenting with{" "}
          <span className="highlight">Generative AI</span>, or contributing to{" "}
          <span className="highlight">Open Source</span>.
        </p>
        <p className="para">
          Currently building, learning, and growing one project at a time.{" "}
          <span className="closing">Dream. Build. Innovate.</span>
        </p>
      </div>
    </div>
  );
};

export default About;
