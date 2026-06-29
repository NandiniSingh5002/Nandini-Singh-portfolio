import { useState } from "react";
import { MdArrowOutward } from "react-icons/md";

interface Props {
  image: string;
  alt?: string;
  video?: string;
  link?: string;
  mockups?: string[];
}

const WorkImage = (props: Props) => {
  const [isVideo, setIsVideo] = useState(false);
  const [video, setVideo] = useState("");
  
  const handleMouseEnter = async () => {
    if (props.video) {
      setIsVideo(true);
      const response = await fetch(`src/assets/${props.video}`);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      setVideo(blobUrl);
    }
  };

  const previewImage = props.mockups?.[0] || props.image;

  return (
    <div className="work-image">
      <div
        className="work-image-in work-desktop-preview"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setIsVideo(false)}
      >
        {props.link && (
          <a
            href={props.link}
            target="_blank"
            rel="noopener noreferrer"
            className="work-link"
            data-cursor={"disable"}
          >
            <MdArrowOutward />
          </a>
        )}
        
        <div className="desktop-preview-shell">
          <div className="desktop-preview-topbar">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div className="desktop-preview-screen">
            <img src={previewImage} alt={props.alt} />
            {isVideo && <video src={video} autoPlay muted playsInline loop></video>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkImage;
