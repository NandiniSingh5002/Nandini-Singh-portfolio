import type { BaseProject } from "./types/project";
import ragImage from "./assets/ragimg.png";
import musicImage from "./assets/musicimg.jfif"
import textsum from "./assets/TextSummarization.jpg"
import urbanimg from "./assets/urbanimg.png"
export const config = {
  
  developer: {
    name: "Nandini",
    fullName: "Nandini Singh",
    title: "AI Engineer",
    heroTitle: "AI Engineer",
    heroSubtitle: "Python | Machine Learning | NLP",
    description:
      "AI & ML Engineer building intelligent products with  Python, machine learning, deep learning, NLP, computer vision, and retrieval-augmented generation and MERN",
  },
  social: {
    github: "NandiniSingh5002",
    email: "nandinisinghsuryavanshi@gmail.com",
    phone: "+91 7987022789",
    location: "Gwalior, Madhya Pradesh",
  },
  about: {
    title: "About Me",
    description:
      "I build practical AI systems across NLP, computer vision, deep learning, and retrieval workflows. My recent work includes RAG pipelines for educational content, AI exam monitoring, retail analytics chatbots, and face recognition systems, with a focus on measurable accuracy, lower latency, and production-ready engineering.",
  },
  experiences: [
    {
      position: "AI ML Developer Intern",
      company: "Gravit InfoSystems Pvt. Ltd.",
      period: "March 2025 - Present",
      location: "Gwalior, Madhya Pradesh",
      description:
        "Developed and optimized an AI-powered chatbot using NLP techniques, handling 100+ queries with improved intent detection accuracy.",
      responsibilities: [
        "Developed and optimized an AI-powered chatbot using NLP techniques.",
        "Handled 100+ queries with improved intent detection accuracy.",
        "Designed preprocessing pipelines and integrated ML models, improving chatbot response accuracy and consistency.",
        "Improved chatbot response accuracy and consistency.",
      ],
      technologies: ["Python", "NLP", "Machine Learning", "Chatbots"],
    },
    {
      position: "AI ML Developer Intern",
      company: "Enjay IT Solutions Ltd.",
      period: "Dec 2025 - Feb 2025",
      location: "Mohali, Punjab",
      description:
        "Annotated 1,000+ sports computer vision samples and supported object detection model training.",
      responsibilities: [
        "Annotated 1,000+ sports computer vision samples covering players, rackets, courts, nets, and ball positions.",
        "Maintained high annotation accuracy and consistency.",
        "Directly supported object detection model training and evaluation.",
      ],
      technologies: ["Computer Vision", "Data Annotation", "Object Detection"],
    },
    {
      position: "B.Tech. in Artificial Intelligence and Data Science)",
      company: "Madhav Institute of Technology and Science",
      period: "Aug 2022 - Present",
      location: "Gwalior, Madhya Pradesh",
      description:
        "Pursuing B.Tech. in Artificial Intelligence and Data Science with a focus on machine learning, deep learning, NLP, and computer vision.",
      responsibilities: [
        "Completed Data Science Master Virtual Internship (AICTE-EduSkills).",
        "Certified in Machine Learning Fundamentals (Alteryx).",
        "Earned Python Certification (IIT Bombay Spoken Tutorial) with applied ML exercises.",
      ],
      technologies: ["Data Science", "Machine Learning", "Python"],
    },
    {
      position: "Diploma in Science",
      company: "Government women's polytechnic college, Gwalior",
      period: "Oct 2020 - May 2023",
      location: "Gwalior, Madhya Pradesh",
      description:
        "Completed diploma in  Computer Science with a focus on web development and software engineering.",
      responsibilities: [
        "Completed diploma in Computer Science with a focus on web development and software engineering.",
        "Gained foundational knowledge in programming, algorithms, and software design.",
        "Built projects using HTML, CSS, JavaScript, and Python.",
      ],
      technologies: [
        "Computer Science",
        "Web Development",
        "Software Engineering",
      ],
    },
  ],
  projects: [
    {
      id: 1,
      title: "RAG-Based AI Chatbot",
      category: "Generative AI / NLP",
      technologies: "Python, FAISS, Transformers, LlamaCpp, Streamlit",
      image: ragImage,
      description:
        "Architected a Retrieval-Augmented Generation (RAG) pipeline using FAISS and sentence-transformers for semantic search over custom documents. Integrated LlamaCpp and Hugging Face Transformers for offline LLM inference, delivering fast, accurate question answering through a Streamlit interface.",
      link: "https://github.com/NandiniSingh5002/RAG-chatbot-ai",
      demoLink: "",
    },
    {
      id: 2,
      title: "AI-Based Hybrid Music Composition System",
      category: "Deep Learning / Generative AI",
      technologies: "Python, TensorFlow, LSTM, Librosa",
      image: musicImage,
      description:
        "Developed an end-to-end AI music generation system using LSTM neural networks. Processed MIDI and audio datasets with Librosa to extract pitch, rhythm, and tempo features, enabling coherent melody generation with improved harmonic consistency.",
      link: "",
      demoLink: "",
    },
    {
      id: 3,
      title: "Text Summarization",
      category: "NLP / Text Processing",
      technologies: "Python, spaCy, TextRank",
      image: textsum,
      description:
        "Built an extractive text summarization engine using spaCy and TextRank. Implemented preprocessing pipelines including tokenization, lemmatization, and named entity recognition to generate concise, high-quality summaries from long-form documents.",
      link: "https://github.com/NandiniSingh5002/Text_Summarization_usingSpaCy-NLP-",
      demoLink: "",
    },
    {
      id: 4,
      title: "UrbanSync – Smart Urban Project Platform",
      category: "Full Stack Web Development",
      technologies: "HTML, CSS, JavaScript, jQuery",
      image: urbanimg,
      description:
        "Developed a centralized web platform for managing and tracking urban development projects. Built responsive interfaces, dynamic modules, and seamless navigation to improve collaboration and project coordination across civic departments for the Smart India Hackathon.",
      link: "https://github.com/NandiniSingh5002/UrbanSync",
      demoLink: "",
    },
    {
      id: 5,
      title: "AI Exam Monitoring System",
      category: "Computer Vision / AI Proctoring",
      technologies: "YOLOv8, MediaPipe, OpenCV, FastAPI, WebSockets, MySQL",
      image: "/images/project-3.webp",
      description:
        "Built a real-time AI proctoring system for multi-person, phone, gaze, and audio detection, achieving 96 percent accuracy with millisecond latency. Implemented a rule-based violation engine with WebSockets and MySQL logging, improving response time by 85 percent and reducing manual monitoring by 80 percent.",
      link: "https://aidev.gravitinfosystems.com/",
      demoLink: "https://aidev.gravitinfosystems.com/",
    },
  ] satisfies BaseProject[],
  contact: {
    email: "nandinisinghsuryavanshi@gmail.com",
    phone: "+91 7987022789",
    github: "https://github.com/NandiniSingh5002",
    linkedin: "https://www.linkedin.com/in/nandini-s-5076262a5/",
    twitter: "",
    facebook: "",
    instagram: "",
    resume: "./Nandini_singh_resume2.pdf",
  },
  skills: {
    develop: {
      title: "MACHINE LEARNING & AI",
      description: "Developing intelligent algorithms and deep learning models",
      details:
        "Expertise in linear and logistic regression, classification models, clustering, neural networks, and deep learning with strong Python-based experimentation workflows.",
      tools: [
        "Python",
        "NumPy",
        "Pandas",
        "Scikit-learn",
        "TensorFlow",
        "PyTorch",
      ],
    },
    design: {
      title: "DATA PROCESSING & TOOLS",
      description: "Preprocessing, experimentation, and delivery",
      details:
        "Hands-on with feature engineering, data cleaning, dimensionality reduction, notebooks, version control, and project tooling used to ship practical AI systems.",
      tools: [
        "Jupyter Notebook",
        "VS Code",
        "Git",
        "Google Colab",
        "PyMuPDF",
        "Docker",
        "Qdrant",
        "Ollama",
      ],
    },
  },
};
