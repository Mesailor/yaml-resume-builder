export interface SocialNetwork {
  network: string;
  username: string;
}

export interface ExperienceEntry {
  company: string;
  position: string;
  start_date: string;
  end_date: string;
  location: string;
  summary?: string;
  highlights: string[];
}

export interface EducationEntry {
  institution: string;
  area: string;
  degree: string;
  start_date: string;
  end_date: string;
}

export interface SkillEntry {
  label: string;
  details: string;
}

export interface Sections {
  summary: string[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: SkillEntry[];
}

export interface CV {
  name: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  social_networks: SocialNetwork[];
  sections: Sections;
}

export interface CVFile {
  cv: CV;
}
