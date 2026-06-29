import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowUpRightFromSquare, FaChevronLeft, FaChevronRight, FaGithub, FaPause, FaPlay } from "react-icons/fa6";
import { MdDevices, MdDone } from "react-icons/md";
import { usePortfolioProjects } from "../hooks/usePortfolioProjects";
import type { ResolvedProject } from "../types/project";
import "./ProjectDetails.css";

interface Hotspot {
  top: string;
  left: string;
  width: string;
  height: string;
  target: string;
}

interface PrototypeScreen {
  title: string;
  description: string;
  image: string;
  hotspots: Hotspot[];
}

interface ProjectDetailMeta {
  leftTitle: string;
  leftDescription: string;
  metricsTitle: string;
  metrics: string[];
  actionTitle: string;
  actionDescription: string;
}

const isGitHubUrl = (url?: string) => Boolean(url && /^https?:\/\/github\.com\//i.test(url));

const formatScreenTitle = (url: string, index: number) => {
  try {
    const pathname = new URL(url).pathname;
    const lastPart = pathname.split("/").pop() ?? `screen-${index + 1}`;
    const label = lastPart
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!label) return `Repository Screen ${index + 1}`;
    return label.replace(/\b\w/g, (char) => char.toUpperCase());
  } catch {
    return `Repository Screen ${index + 1}`;
  }
};

const buildRepoFlow = (project?: ResolvedProject | null): Record<string, PrototypeScreen> | null => {
  if (!project?.autoSynced || !project.mockups.length) {
    return null;
  }

  const images = project.mockups.slice(0, 3);

  return images.reduce<Record<string, PrototypeScreen>>((accumulator, image, index) => {
    const key = `repo_screen_${index + 1}`;
    const prevKey = `repo_screen_${index === 0 ? images.length : index}`;
    const nextKey = `repo_screen_${index === images.length - 1 ? 1 : index + 2}`;

    accumulator[key] = {
      title: formatScreenTitle(image, index),
      description: `Live repository preview synced from ${project.sourceRepo?.owner}/${project.sourceRepo?.repo ?? "GitHub README"}.`,
      image,
      hotspots: [
        { top: "6%", left: "6%", width: "18%", height: "10%", target: prevKey },
        { top: "84%", left: "70%", width: "22%", height: "10%", target: nextKey }
      ]
    };

    return accumulator;
  }, {});
};

const RAG_FLOW: Record<string, PrototypeScreen> = {
  pdf_indexing: {
    title: "PDF Indexing Interface",
    description: "Upload educational PDFs, chunk content, generate embeddings, and store vectors for retrieval.",
    image: "https://raw.githubusercontent.com/Hari99-ai/RAG-Pipeline-Development/main/assets/index_pdf_tab.png",
    hotspots: [
      { top: "18%", left: "10%", width: "80%", height: "18%", target: "system_health" },
      { top: "66%", left: "14%", width: "72%", height: "12%", target: "chat_response" },
    ]
  },
  system_health: {
    title: "System Health & Status",
    description: "Monitor Groq API connectivity, HuggingFace embeddings, and Qdrant service readiness.",
    image: "https://raw.githubusercontent.com/Hari99-ai/RAG-Pipeline-Development/main/assets/system_status_tab.png",
    hotspots: [
      { top: "6%", left: "6%", width: "30%", height: "10%", target: "pdf_indexing" },
      { top: "70%", left: "18%", width: "64%", height: "12%", target: "chat_response" },
    ]
  },
  chat_response: {
    title: "RAG Chat Response",
    description: "View retrieved context summaries and the final answer generated from indexed document chunks.",
    image: "https://github.com/user-attachments/assets/4121481b-47fd-41fd-9da8-9afb6b108d1f",
    hotspots: [
      { top: "6%", left: "6%", width: "28%", height: "10%", target: "pdf_indexing" },
      { top: "82%", left: "18%", width: "64%", height: "10%", target: "system_health" },
    ]
  }
};

const GALLERY_FLOW: Record<string, PrototypeScreen> = {
  main_gallery: {
    title: "Main Gallery",
    description: "Browse local photos and videos categorized dynamically by recency.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/gallery_main_screen.png",
    hotspots: [
      { top: "91%", left: "42%", width: "20%", height: "8%", target: "album_screen" },
      { top: "91%", left: "62%", width: "20%", height: "8%", target: "favorites_screen" },
      { top: "18%", left: "5%", width: "42%", height: "16%", target: "photo_viewer" },
      { top: "6%", left: "6%", width: "12%", height: "6%", target: "menu_screen" },
    ]
  },
  album_screen: {
    title: "Albums Overview",
    description: "Browse categorized folders with high-fidelity dynamic thumbnail cards.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/album_screen.png",
    hotspots: [
      { top: "15%", left: "5%", width: "90%", height: "15%", target: "folder_detail" },
      { top: "91%", left: "22%", width: "20%", height: "8%", target: "main_gallery" },
    ]
  },
  folder_detail: {
    title: "Folder Details Grid",
    description: "Inspect specific album contents with customizable grid columns.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/folder_detail_screen.png",
    hotspots: [
      { top: "5%", left: "4%", width: "12%", height: "6%", target: "album_screen" },
      { top: "15%", left: "5%", width: "42%", height: "16%", target: "photo_viewer" },
    ]
  },
  favorites_screen: {
    title: "Favorites List",
    description: "Heart-marked media filtered out into a clean aesthetic collection.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/favorites_screen.png",
    hotspots: [
      { top: "91%", left: "22%", width: "20%", height: "8%", target: "main_gallery" },
    ]
  },
  photo_viewer: {
    title: "Immersive Photo Viewer",
    description: "Full-screen media view with rich action tools and zoom controls.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/photo_viwer.png",
    hotspots: [
      { top: "5%", left: "4%", width: "12%", height: "6%", target: "main_gallery" },
      { top: "89%", left: "75%", width: "18%", height: "8%", target: "photo_menu" },
      { top: "89%", left: "6%", width: "18%", height: "8%", target: "music_list" },
    ]
  },
  photo_menu: {
    title: "Media Action Sheet Drawer",
    description: "Set wallpapers, rename files, share, or secure into the safe vault.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/photo_viewer_menu.png",
    hotspots: [
      { top: "0%", left: "0%", width: "100%", height: "62%", target: "photo_viewer" },
    ]
  },
  music_list: {
    title: "Music Library Scanner",
    description: "Scan local storage for audio files presented in a premium list view.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/music_list_screen.png",
    hotspots: [
      { top: "5%", left: "4%", width: "12%", height: "6%", target: "main_gallery" },
      { top: "86%", left: "4%", width: "92%", height: "10%", target: "music_player" },
    ]
  },
  music_player: {
    title: "Music Player Console",
    description: "Visualizers, album arts, active scrub sliders, and playback controls.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/music_screen.png",
    hotspots: [
      { top: "5%", left: "4%", width: "12%", height: "6%", target: "music_list" },
    ]
  },
  menu_screen: {
    title: "Side Menu Drawer",
    description: "Slide-out drawer providing pathways to recycle bin, settings, and lock setups.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/menu_screen_main.png",
    hotspots: [
      { top: "35%", left: "5%", width: "65%", height: "5%", target: "recycle_bin" },
      { top: "55%", left: "5%", width: "65%", height: "5%", target: "dark_settings" },
      { top: "0%", left: "75%", width: "25%", height: "100%", target: "main_gallery" },
    ]
  },
  recycle_bin: {
    title: "Recycle Bin holding",
    description: "Review soft-deleted photos and restore items seamlessly back to grids.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/recycle_bin_screen.png",
    hotspots: [
      { top: "5%", left: "4%", width: "12%", height: "6%", target: "main_gallery" },
    ]
  },
  dark_settings: {
    title: "App Settings Panel",
    description: "Configure AMOLED layouts, accent color schemes, and fast scrolling.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/dark_setting.png",
    hotspots: [
      { top: "5%", left: "4%", width: "12%", height: "6%", target: "main_gallery" },
      { top: "25%", left: "8%", width: "84%", height: "8%", target: "dark_gallery" },
    ]
  },
  dark_gallery: {
    title: "AMOLED Dark Mode Grid",
    description: "Sleek pitch-black grid layout, deeply matching OLED hardware panels.",
    image: "https://raw.githubusercontent.com/rajvishvakarma088-star/Photic-gallery-app/main/assets/dark_gallery_screen.png",
    hotspots: [
      { top: "6%", left: "6%", width: "12%", height: "6%", target: "menu_screen" },
    ]
  }
};

const EXAM_MONITORING_FLOW: Record<string, PrototypeScreen> = {
  candidate_monitoring: {
    title: "Candidate Monitoring",
    description: "Tracks each exam session in real time with multi-person presence checks and gaze monitoring.",
    image: "/images/project-3.webp",
    hotspots: [
      { top: "20%", left: "12%", width: "76%", height: "16%", target: "violation_engine" },
      { top: "74%", left: "16%", width: "68%", height: "12%", target: "incident_logging" },
    ]
  },
  violation_engine: {
    title: "Violation Engine",
    description: "Combines phone, audio, and behavior signals into rule-based proctoring alerts with low-latency responses.",
    image: "/images/project-3.webp",
    hotspots: [
      { top: "6%", left: "6%", width: "24%", height: "10%", target: "candidate_monitoring" },
      { top: "78%", left: "18%", width: "64%", height: "10%", target: "incident_logging" },
    ]
  },
  incident_logging: {
    title: "Incident Logging",
    description: "Streams alerts over WebSockets and stores structured proctoring events in MySQL for audit trails.",
    image: "/images/project-3.webp",
    hotspots: [
      { top: "6%", left: "6%", width: "24%", height: "10%", target: "candidate_monitoring" },
      { top: "74%", left: "18%", width: "64%", height: "10%", target: "violation_engine" },
    ]
  }
};

const PROJECT_DETAIL_META: Record<number, ProjectDetailMeta> = {
  1: {
    leftTitle: "RAG Workflow Screens",
    leftDescription: "Navigate the real app screens from the repository to show indexing, system health, and answer generation.",
    metricsTitle: "Pipeline Capabilities",
    metrics: [
      "Parses multimodal PDFs containing text blocks, formulas, and diagrams with PyMuPDF.",
      "Uses HuggingFace sentence-transformer embeddings with Qdrant or in-memory retrieval fallback.",
      "Handles Groq API failures by surfacing the retrieved raw document context in the UI."
    ],
    actionTitle: "Explore the Source Code",
    actionDescription: "Inspect the Streamlit app, CLI indexing scripts, local export utilities, and the full retrieval pipeline on GitHub."
  },
  2: {
    leftTitle: "Figma UI Flow Directory",
    leftDescription: "Click any screen in the directory or use the pulsing hotspots inside the iPhone mockup to navigate the flow.",
    metricsTitle: "Product Sync Specifications",
    metrics: [
      "Offline-First Caching utilizing Local storage.",
      "Dynamic authentication gateways with auto-tokens.",
      "Fully decoupled architecture patterns (MVVM)."
    ],
    actionTitle: "Explore the Source Code",
    actionDescription: "Read clean architectures, database managers, and UI components directly on GitHub."
  },
  3: {
    leftTitle: "Proctoring Flow Overview",
    leftDescription: "Navigate the monitoring flow to highlight real-time detection, rule evaluation, and structured incident logging.",
    metricsTitle: "Monitoring Capabilities",
    metrics: [
      "Real-time multi-person, phone, gaze, and audio detection built with YOLOv8, MediaPipe, and OpenCV.",
      "Rule-based violation engine with WebSocket event delivery improved response time by 85%.",
      "MySQL-backed audit logging reduced manual monitoring effort by 80% while maintaining 96% detection accuracy."
    ],
    actionTitle: "Open the Project Demo",
    actionDescription: "Launch the live AI proctoring demo to review the monitoring workflow and system behavior."
  },
  4: {
    leftTitle: "Project Screens",
    leftDescription: "Project detail content for this work is shown in the context panel.",
    metricsTitle: "Project Highlights",
    metrics: [
      "Architecture and implementation details are available in the linked repository.",
      "Technology choices are summarized in the core stack section.",
      "Portfolio copy is aligned with the project summary."
    ],
    actionTitle: "Explore the Source Code",
    actionDescription: "Open the repository for the implementation details and supporting assets."
  },
  5: {
    leftTitle: "Recommendation System Preview",
    leftDescription: "README screenshots from the linked repository are pulled into the detail view automatically when available.",
    metricsTitle: "Recommendation Capabilities",
    metrics: [
      "Content-based filtering over metadata from 5,000+ TMDB movies generates top-N recommendations.",
      "Cosine similarity powers fast lookups across transformed movie feature vectors.",
      "Pickle-optimized deployment keeps Streamlit recommendation responses under 2 seconds."
    ],
    actionTitle: "Explore the Recommender",
    actionDescription: "Open the GitHub repository or launch the deployed Streamlit app to review the recommendation workflow."
  }
};

const ProjectDetails = () => {
  const projects = usePortfolioProjects();
  const { id } = useParams<{ id: string }>();
  const projectId = parseInt(id || "1");
  const project = projects.find((p) => p.id === projectId);

  const isRagPipeline = projectId === 1;
  const isGallery = projectId === 2;
  const isExamMonitoring = projectId === 3;

  const repoFlow = buildRepoFlow(project);
  const flow = repoFlow ?? (isRagPipeline ? RAG_FLOW : isGallery ? GALLERY_FLOW : isExamMonitoring ? EXAM_MONITORING_FLOW : null);
  const flowKeys = flow ? Object.keys(flow) : [];
  const detailMeta = project?.autoSynced
    ? {
        leftTitle: "Repository Preview",
        leftDescription: "Screens, title, summary, and demo link are pulled from the linked GitHub repository and README on page load.",
        metricsTitle: "Auto-Synced Source",
        metrics: [
          "Primary project image and preview screens are extracted from README screenshots.",
          "Title, summary, demo URL, and stack fall back to local config only when repo data is missing.",
          "GitHub README updates appear in the portfolio after a page refresh."
        ],
        actionTitle: "Repository Links",
        actionDescription: "Open the source repository or the detected live demo directly from the synced project metadata."
      }
    : (PROJECT_DETAIL_META[projectId] ?? PROJECT_DETAIL_META[4]);

  const [currentKey, setCurrentKey] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);

  useEffect(() => {
    if (repoFlow) {
      setCurrentKey(Object.keys(repoFlow)[0] ?? "");
    } else if (isRagPipeline) {
      setCurrentKey("pdf_indexing");
    } else if (isGallery) {
      setCurrentKey("main_gallery");
    } else if (isExamMonitoring) {
      setCurrentKey("candidate_monitoring");
    } else {
      setCurrentKey("");
    }
  }, [isExamMonitoring, isGallery, isRagPipeline, projectId, repoFlow]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isPlaying && flowKeys.length > 0) {
      interval = setInterval(() => {
        setCurrentKey((prev) => {
          const currentIndex = flowKeys.indexOf(prev);
          const nextIndex = (currentIndex + 1) % flowKeys.length;
          return flowKeys[nextIndex];
        });
      }, 3500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [flowKeys, isPlaying]);

  if (!project) {
    return (
      <div className="project-not-found">
        <h2>Project not found</h2>
        <Link to="/myworks">Back to Works</Link>
      </div>
    );
  }

  const handleNext = () => {
    if (!flowKeys.length) return;
    const currentIndex = flowKeys.indexOf(currentKey);
    const nextIndex = (currentIndex + 1) % flowKeys.length;
    setCurrentKey(flowKeys[nextIndex]);
  };

  const handleBack = () => {
    if (!flowKeys.length) return;
    const currentIndex = flowKeys.indexOf(currentKey);
    const prevIndex = (currentIndex - 1 + flowKeys.length) % flowKeys.length;
    setCurrentKey(flowKeys[prevIndex]);
  };

  const currentScreen = flow && currentKey ? flow[currentKey] : null;
  const demoLink = "demoLink" in project ? project.demoLink : undefined;
  const hasGitHubLink = isGitHubUrl(project.link);
  const showSeparateDemoLink = Boolean(demoLink && demoLink !== project.link);
  const primaryActionLabel = hasGitHubLink ? "View Repository" : "Open Project";

  return (
    <div className="project-details-page">
      <div className="details-bg-glow glow-1"></div>
      <div className="details-bg-glow glow-2"></div>

      <header className="details-header">
        <Link to="/myworks" className="back-link" data-cursor="disable">
          <FaChevronLeft /> Back to Works
        </Link>
        <div className="project-number-badge">0{projectId}</div>
      </header>

      <main className="details-main-grid">
        {flow && (
          <section className="details-panel flow-panel">
            <h3 className="panel-title">{detailMeta.leftTitle}</h3>
            <p className="panel-desc">{detailMeta.leftDescription}</p>

            <div className="flow-list">
              {flowKeys.map((key) => {
                const screen = flow[key];
                const isActive = key === currentKey;

                return (
                  <button
                    key={key}
                    onClick={() => {
                      setCurrentKey(key);
                      setIsPlaying(false);
                    }}
                    className={`flow-list-item ${isActive ? "active" : ""}`}
                    data-cursor="disable"
                  >
                    <div className="flow-bullet"></div>
                    <div className="flow-item-content">
                      <h4>{screen.title}</h4>
                      {isActive && <p>{screen.description}</p>}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="prototype-toolbar">
              <button onClick={() => setIsPlaying(!isPlaying)} className={`toolbar-btn play-btn ${isPlaying ? "playing" : ""}`} data-cursor="disable">
                {isPlaying ? <><FaPause /> Pause Autoplay</> : <><FaPlay /> Autoplay Flow</>}
              </button>
              <button onClick={() => setShowHotspots(!showHotspots)} className={`toolbar-btn hotspot-toggle ${showHotspots ? "active" : ""}`} data-cursor="disable">
                <MdDevices /> {showHotspots ? "Hide Hotspots" : "Show Hotspots"}
              </button>
            </div>
          </section>
        )}

        <section className="preview-column">
          <div className="desktop-preview-wrapper">
            <div className="desktop-preview-frame">
              <div className="desktop-browser-bar">
                <div className="desktop-browser-controls">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div className="desktop-browser-address">
                  {demoLink || project.link}
                </div>
              </div>

              <div className="desktop-preview-screen">
                {currentScreen && (
                  <div className="prototype-viewer-screen">
                    <img src={currentScreen.image} alt={currentScreen.title} className="prototype-image" />

                    {showHotspots && currentScreen.hotspots.map((hotspot, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setCurrentKey(hotspot.target);
                          setIsPlaying(false);
                        }}
                        className="hotspot-pulse-marker"
                        style={{
                          top: hotspot.top,
                          left: hotspot.left,
                          width: hotspot.width,
                          height: hotspot.height
                        }}
                        title={`Click to navigate to ${hotspot.target}`}
                        data-cursor="disable"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {flow && (
              <div className="figma-arrow-controls">
                <button onClick={handleBack} className="control-arrow-btn" title="Previous Screen" data-cursor="disable">
                  <FaChevronLeft />
                </button>
                <div className="controls-page-indicator">
                  {flowKeys.indexOf(currentKey) + 1} / {flowKeys.length}
                </div>
                <button onClick={handleNext} className="control-arrow-btn" title="Next Screen" data-cursor="disable">
                  <FaChevronRight />
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="details-panel info-panel">
          <div className="info-header">
            <span className="project-category-tag">{project.category}</span>
            <h2>{project.title}</h2>
            <div className="info-divider"></div>
          </div>

          <p className="project-full-desc">{project.description}</p>

          <div className="project-feature-section">
            <h4>Core Architecture Stack</h4>
            <div className="tech-badge-wrap">
              {project.technologies.split(",").map((tech) => (
                <span key={tech.trim()} className="tech-pill-badge">{tech.trim()}</span>
              ))}
            </div>
          </div>

          <div className="project-utility-metrics">
            <h4>{detailMeta.metricsTitle}</h4>
            <ul className="metrics-checklist">
              {detailMeta.metrics.map((metric) => (
                <li key={metric}>
                  <span className="bullet-wrap"><MdDone /></span>
                  <p>{metric}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="project-action-card">
            <h4>{detailMeta.actionTitle}</h4>
            <p>{detailMeta.actionDescription}</p>
            <div className="project-action-links">
              <a href={project.link} target="_blank" rel="noopener noreferrer" className="github-explore-btn" data-cursor="disable">
                <span>{primaryActionLabel}</span>
                {hasGitHubLink ? <FaGithub /> : <FaArrowUpRightFromSquare />}
              </a>
              {showSeparateDemoLink && (
                <a href={demoLink} target="_blank" rel="noopener noreferrer" className="demo-explore-btn" data-cursor="disable">
                  <span>Live Demo</span>
                  <FaArrowUpRightFromSquare />
                </a>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProjectDetails;
