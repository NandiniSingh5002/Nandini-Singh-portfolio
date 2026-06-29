import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HoverLinks from "./HoverLinks";
import { gsap } from "gsap";
import Lenis from "lenis";
import "./styles/Navbar.css";
import { config } from "../config";

gsap.registerPlugin(ScrollTrigger);
export let lenis: Lenis | null = null;

const Navbar = () => {
  const [avatarUrl, setAvatarUrl] = useState("");
  const [displayName, setDisplayName] = useState(config.developer.fullName);

  useEffect(() => {
    const githubUsername = config.social.github;
    if (!githubUsername) {
      return;
    }

    const fallbackUrl = `https://github.com/${githubUsername}.png?size=200`;
    let active = true;

    fetch(`https://api.github.com/users/${githubUsername}`, {
      cache: "no-cache",
      headers: {
        Accept: "application/vnd.github+json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("GitHub user fetch failed");
        }
        return response.json();
      })
      .then((data) => {
        if (!active) {
          return;
        }
        setAvatarUrl(data.avatar_url || fallbackUrl);
        setDisplayName(data.name || config.developer.fullName);
      })
      .catch(() => {
        if (active) {
          setAvatarUrl(fallbackUrl);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const profileLink = config.social.github
    ? `https://github.com/${config.social.github}`
    : "/#";

  useEffect(() => {
    // Initialize Lenis smooth scroll only on desktop viewports
    if (window.innerWidth > 1024) {
      lenis = new Lenis({
        duration: 1.7,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1.7,
        touchMultiplier: 2,
        infinite: false,
      });

      // Start paused
      lenis.stop();

      const raf = (time: number) => {
        lenis?.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Handle navigation links
    let links = document.querySelectorAll(".header ul a");
    links.forEach((elem) => {
      let element = elem as HTMLAnchorElement;
      element.addEventListener("click", (e) => {
        if (window.innerWidth > 1024) {
          e.preventDefault();
          let elem = e.currentTarget as HTMLAnchorElement;
          let section = elem.getAttribute("data-href");
          if (section && lenis) {
            const target = document.querySelector(section) as HTMLElement;
            if (target) {
              lenis.scrollTo(target, {
                offset: 0,
                duration: 1.5,
              });
            }
          }
        }
      });
    });

    // Handle resize
    window.addEventListener("resize", () => {
      lenis?.resize();
    });

    return () => {
      lenis?.destroy();
    };
  }, []);
  return (
    <>
      <div className="header">
        <div className="header-left">
          <a
            href={profileLink}
            className="profile-badge"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="disable"
          >
            <img
              src={avatarUrl || `https://github.com/${config.social.github}.png?size=200`}
              alt={`${displayName} GitHub avatar`}
              className="profile-avatar"
            />
            <span className="profile-name">{displayName}</span>
          </a>
        </div>

        <div className="header-right">
          <a
            href={`mailto:${config.contact.email}`}
            className="navbar-connect"
            data-cursor="disable"
          >
            {config.contact.email}
          </a>
          <ul>
            <li>
              <a data-href="#about" href="#about">
                <HoverLinks text="ABOUT" />
              </a>
            </li>
            <li>
              <a data-href="#work" href="#work">
                <HoverLinks text="WORK" />
              </a>
            </li>
            <li>
              <a data-href="#contact" href="#contact">
                <HoverLinks text="CONTACT" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="landing-circle1"></div>
      <div className="landing-circle2"></div>
      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
