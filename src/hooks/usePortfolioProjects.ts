import { useEffect, useState } from "react";
import { config } from "../config";
import type { BaseProject, ResolvedProject } from "../types/project";

interface GitHubRepoRef {
  owner: string;
  repo: string;
}

const SCREENSHOT_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".gif"];
const DEMO_HOST_HINTS = [
  "streamlit.app",
  "vercel.app",
  "netlify.app",
  "pages.dev",
  "onrender.com",
  "render.com",
  "railway.app",
  "herokuapp.com"
];

const FALLBACK_PROJECTS: ResolvedProject[] = (config.projects as BaseProject[]).map((project) => ({
  ...project,
  mockups: [project.image, project.image, project.image],
  autoSynced: false
}));

const parseGitHubRepo = (url: string): GitHubRepoRef | null => {
  const match = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/#?]+?)(?:\.git)?\/?$/i);
  if (!match) return null;

  return {
    owner: match[1],
    repo: match[2]
  };
};

const dedupe = (items: string[]) => Array.from(new Set(items.filter(Boolean)));

const sanitizeTitle = (value: string) => value.replace(/^[#\s]+/, "").replace(/[^\p{L}\p{N}\s/&().:+-]/gu, "").trim();

const sanitizeDescription = (value: string) => value.replace(/\s+/g, " ").trim();

const isLikelyBadge = (url: string) => {
  const lower = url.toLowerCase();
  return lower.includes("badge") || lower.includes("shields.io") || lower.includes("readme-typing-svg");
};

const isLikelyScreenshot = (url: string) => {
  const lower = url.toLowerCase();
  return SCREENSHOT_EXTENSIONS.some((extension) => lower.includes(extension)) || lower.includes("user-attachments/assets/");
};

const normalizeAssetUrl = (src: string, owner: string, repo: string, branch: string) => {
  if (/^https?:\/\//i.test(src)) return src;

  const clean = src.replace(/^\.?\//, "").replace(/^\/+/, "");
  return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${clean}`;
};

const extractMarkdownImages = (readme: string, owner: string, repo: string, branch: string) => {
  const markdownMatches = [...readme.matchAll(/!\[[^\]]*]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)];
  const htmlMatches = [...readme.matchAll(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi)];

  return dedupe(
    [
      ...markdownMatches.map((match) => normalizeAssetUrl(match[1], owner, repo, branch)),
      ...htmlMatches.map((match) => normalizeAssetUrl(match[1], owner, repo, branch))
    ].filter((url) => isLikelyScreenshot(url) && !isLikelyBadge(url))
  );
};

const extractReadmeTitle = (readme: string) => {
  const match = readme.match(/^#\s+(.+)$/m);
  return match ? sanitizeTitle(match[1]) : null;
};

const extractReadmeDescription = (readme: string) => {
  const sections = readme
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((section) => sanitizeDescription(section.replace(/\n/g, " ")))
    .filter(Boolean);

  for (const section of sections) {
    const lower = section.toLowerCase();
    const isHeading = section.startsWith("#");
    const isBadgeOnly = section.includes("badge") || section.includes("shields.io");
    const isLinkOnly = /^(\[.*?]\(.*?\)|https?:\/\/\S+)+$/i.test(section);
    const isBoilerplate = lower.startsWith("live demo:") || lower.startsWith("objective") || lower.startsWith("repository structure");

    if (!isHeading && !isBadgeOnly && !isLinkOnly && !isBoilerplate && section.length > 80) {
      return section;
    }
  }

  return null;
};

const extractDemoLink = (readme: string) => {
  const urlMatches = [...readme.matchAll(/https?:\/\/[^\s)>"']+/g)].map((match) => match[0]);
  return urlMatches.find((url) => DEMO_HOST_HINTS.some((hint) => url.includes(hint))) ?? null;
};

const extractTechnologies = (readme: string, fallback: string) => {
  const stackSection = readme.match(/##\s*[^\n]*Tech Stack[\s\S]*?(?=\n##\s|\Z)/i)?.[0];
  if (!stackSection) return fallback;

  const tableValues = [...stackSection.matchAll(/\|\s*[^|]+\s*\|\s*([^|]+)\|/g)]
    .map((match) => sanitizeDescription(match[1].replace(/`/g, "").replace(/\*\*/g, "")))
    .filter((value) => value && value !== ":---");

  const cleaned = dedupe(tableValues).slice(0, 8);
  return cleaned.length ? cleaned.join(", ") : fallback;
};

const fetchReadme = async (owner: string, repo: string) => {
  for (const branch of ["main", "master"]) {
    const response = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/README.md`, {
      cache: "no-store"
    });

    if (response.ok) {
      return {
        readme: await response.text(),
        branch
      };
    }
  }

  throw new Error("README fetch failed");
};

const enrichProjectFromGitHub = async (project: BaseProject): Promise<ResolvedProject> => {
  const repoRef = parseGitHubRepo(project.link);
  if (!repoRef) {
    return {
      ...project,
      mockups: [project.image, project.image, project.image],
      autoSynced: false
    };
  }

  try {
    const { readme, branch } = await fetchReadme(repoRef.owner, repoRef.repo);

    const screenshots = extractMarkdownImages(readme, repoRef.owner, repoRef.repo, branch);
    const title = extractReadmeTitle(readme) ?? project.title;
    const description = extractReadmeDescription(readme) ?? project.description;
    const technologies = extractTechnologies(readme, project.technologies);
    const demoLink = project.demoLink ?? extractDemoLink(readme) ?? undefined;

    return {
      ...project,
      title,
      description,
      technologies,
      image: screenshots[0] ?? project.image,
      demoLink,
      mockups: screenshots.length ? screenshots : [project.image, project.image, project.image],
      autoSynced: true,
      sourceRepo: {
        owner: repoRef.owner,
        repo: repoRef.repo,
        branch
      }
    };
  } catch {
    return {
      ...project,
      mockups: [project.image, project.image, project.image],
      autoSynced: false
    };
  }
};

export const usePortfolioProjects = () => {
  const [projects, setProjects] = useState<ResolvedProject[]>(FALLBACK_PROJECTS);

  useEffect(() => {
    let active = true;

    Promise.all((config.projects as BaseProject[]).map((project) => enrichProjectFromGitHub(project)))
      .then((resolved) => {
        if (active) {
          setProjects(resolved);
        }
      })
      .catch(() => {
        if (active) {
          setProjects(FALLBACK_PROJECTS);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return projects;
};
