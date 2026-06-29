export interface BaseProject {
  id: number;
  title: string;
  category: string;
  technologies: string;
  image: string;
  description: string;
  link: string;
  demoLink?: string;
}

export interface ResolvedProject extends BaseProject {
  mockups: string[];
  autoSynced: boolean;
  sourceRepo?: {
    owner: string;
    repo: string;
    branch: string;
  };
}
