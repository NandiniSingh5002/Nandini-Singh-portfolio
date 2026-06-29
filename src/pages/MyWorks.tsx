import { Link } from "react-router-dom";
import { usePortfolioProjects } from "../hooks/usePortfolioProjects";
import "./MyWorks.css";

const isGitHubUrl = (url?: string) => Boolean(url && /^https?:\/\/github\.com\//i.test(url));

const MyWorks = () => {
  const projects = usePortfolioProjects();

  return (
    <div className="myworks-page">
      <div className="myworks-header">
        <Link to="/" className="back-button" data-cursor="disable">
          ← Back to Home
        </Link>
        <h1>
          All <span>Works</span>
        </h1>
        <p>A collection of all my projects and creations</p>
      </div>

      <div className="myworks-grid">
        {projects.map((project, index) => (
          <Link to={`/project/${project.id}`} className="myworks-item" key={project.id} data-cursor="disable" style={{ textDecoration: "none" }}>
            <div className="myworks-number">0{index + 1}</div>
            
            <div className="myworks-image-wrap">
              <div className="myworks-desktop-frame">
                <div className="myworks-desktop-topbar">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <img src={project.mockups[0] || project.image} alt={project.title} />
              </div>
            </div>

            <div className="myworks-info-wrap">
              <h3>{project.title}</h3>
              <p className="myworks-category">{project.category}</p>
              <p className="myworks-description">{project.description}</p>
              <p className="myworks-tech">{project.technologies}</p>
              {"link" in project && project.link && (
                <span
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(project.link, "_blank", "noopener,noreferrer");
                  }}
                  className="myworks-link"
                  data-cursor="disable"
                >
                  {isGitHubUrl(project.link) ? "View GitHub" : "Open Project"}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MyWorks;
