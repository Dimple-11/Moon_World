/**
 * snapshotCards.js
 * Single source of truth for the Home "Snapshot" cards.
 *
 * Card content is built exclusively from src/data/portfolioData.js and
 * src/data/links.js — nothing is duplicated from, or invented outside,
 * those sources. Both the folder showcase (FolderShowcase) and the
 * fallback card grid read from here.
 */

import {
  personalInfo,
  aboutHighlights,
  skillsData,
  projectsData,
  experienceData,
  futureBuilds
} from './portfolioData.js';
import { linkedinUrl, githubUrl } from './links.js';
import {
  Sparkles,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Compass,
  Code2,
  Wrench
} from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../components/BrandIcons';

const education = aboutHighlights.find((item) => item.title === 'Education');
const featuredProjects = projectsData.filter((project) => project.featured).slice(0, 3);
const topSkills = skillsData
  .flatMap((group) => group.skills)
  .filter((skill) => skill.highlight)
  .slice(0, 8);
const toolsGroup = skillsData.find((group) => group.category === 'Tools & DevOps');

const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '');

/**
 * The nine snapshot cards, in grid order. Each card keeps the shape
 * SnapshotCard expects: icon, title, optional body/lines/chips, cta,
 * destination and an external flag.
 */
export const snapshotCards = [
  {
    id: 'about',
    title: 'About me',
    icon: Sparkles,
    body: personalInfo.bio,
    cta: 'Read my story',
    to: '/about',
    external: false
  },
  {
    id: 'education',
    title: 'Education',
    icon: GraduationCap,
    chips: [education?.subtitle, 'IGDTUW', `Class of ${personalInfo.graduationYear}`].filter(Boolean),
    cta: 'See education',
    to: '/about#education',
    external: false
  },
  {
    id: 'experience',
    title: 'Experience',
    icon: Briefcase,
    lines: experienceData.slice(0, 2).map((item) => `${item.role} · ${item.organization}`),
    cta: 'View journey',
    to: '/experience',
    external: false
  },
  {
    id: 'projects',
    title: 'Current projects',
    icon: FolderGit2,
    lines: featuredProjects.map((project) => project.title),
    cta: 'Explore projects',
    to: '/projects',
    external: false
  },
  {
    id: 'beyond',
    title: 'Building next',
    icon: Compass,
    chips: futureBuilds.map((idea) => idea.title),
    cta: "See what's next",
    to: '/beyond-code',
    external: false
  },
  {
    id: 'skills',
    title: 'Skills',
    icon: Code2,
    chips: topSkills.map((skill) => skill.name),
    cta: 'View skills',
    to: '/skills',
    external: false
  },
  {
    id: 'software',
    title: 'Software & tools',
    icon: Wrench,
    chips: (toolsGroup?.skills || []).map((skill) => skill.name),
    cta: 'See tools',
    to: '/skills#software',
    external: false
  },
  {
    id: 'linkedin',
    title: 'LinkedIn',
    icon: LinkedinIcon,
    body: prettyUrl(linkedinUrl),
    cta: 'Connect',
    to: linkedinUrl,
    external: true,
    compact: true
  },
  {
    id: 'github',
    title: 'GitHub',
    icon: GithubIcon,
    body: prettyUrl(githubUrl),
    cta: 'See my code',
    to: githubUrl,
    external: true,
    compact: true
  }
];

/**
 * Folder groupings (left → right order). Destinations stay on the cards
 * above; groups only decide which cards live in which folder.
 */
export const snapshotGroups = [
  {
    id: 'story',
    label: 'My story',
    cardIds: ['about', 'education', 'experience']
  },
  {
    id: 'work',
    label: 'My work',
    cardIds: ['projects', 'beyond']
  },
  {
    id: 'toolkit',
    label: 'My toolkit',
    cardIds: ['skills', 'software']
  },
  {
    id: 'find-me',
    label: 'Find me',
    cardIds: ['linkedin', 'github']
  }
];

export function findSnapshotCardById(id) {
  return snapshotCards.find((card) => card.id === id);
}

export function findSnapshotCardIndex(id) {
  return snapshotCards.findIndex((card) => card.id === id);
}
