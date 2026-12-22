import { useEffect, useState } from "react";
import { MdArrowOutward, MdCopyright } from "react-icons/md";
import { API_BASE, resolveAssetUrl } from "../config/api";
import "./styles/Contact.css";

const Contact = () => {
  const [resumeUrl, setResumeUrl] = useState("/Debojit_Dey_Resume.pdf");

  useEffect(() => {
    fetch(`${API_BASE}/settings`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.resumeUrl) {
          setResumeUrl(resolveAssetUrl(data.resumeUrl));
        }
      })
      .catch(() => {});
  }, []);
  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <h3>Contact</h3>
        <div className="contact-flex">
          <div className="contact-box">
            <h4>Email</h4>
            <p>
              <a href="mailto:debojitdey037@gmail.com" data-cursor="disable">
                debojitdey037@gmail.com
              </a>
            </p>
            <h4>Phone</h4>
            <p>
              <a href="tel:+918413843963" data-cursor="disable">
                +91 84138 43963
              </a>
            </p>
          </div>
          <div className="contact-box">
            <h4>Social</h4>
            <a
              href="https://github.com/debojitdey037"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              Github <MdArrowOutward />
            </a>
            <a
              href="https://linkedin.com/in/debojit-dey-b55766380"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              Linkedin <MdArrowOutward />
            </a>
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              View Resume (PDF) <MdArrowOutward />
            </a>
          </div>
          <div className="contact-box">
            <h2>
              Designed and Developed <br /> by <span>Debojit Dey</span>
            </h2>
            <h5>
              <a
                href="/admin"
                aria-label="Admin Portal"
                data-cursor="disable"
                style={{
                  color: "inherit",
                  textDecoration: "none",
                  cursor: "default",
                  display: "inline-flex",
                  alignItems: "center",
                }}
              >
                <MdCopyright />
              </a>{" "}
              2026 Debojit Dey
            </h5>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
