import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, GraduationCap, Briefcase, FolderGit2, Compass, Code2, Wrench
} from 'lucide-react';
import { LinkedinIcon, GithubIcon } from './BrandIcons';
import { snapshotCards, snapshotGroups, findSnapshotCardById } from '../data/snapshotCards';
import Folder from './Folder/Folder';

const ICONS = {
  about: Sparkles,
  education: GraduationCap,
  experience: Briefcase,
  projects: FolderGit2,
  beyond: Compass,
  skills: Code2,
  software: Wrench,
  linkedin: LinkedinIcon,
  github: GithubIcon
};

/**
 * Concrete hex tokens copied from src/styles/theme.css.
 * Folder parses `color` / `paperColor` through a 1px canvas, so CSS
 * `var()` tokens cannot be passed — the light/dark sets are recomputed
 * whenever the site theme changes.
 */
const FOLDER_COLORS = {
  light: {
    story: { color: '#E9A6C4', paper: '#FFFFFF' },   // accent-pink   / soft white paper
    work: { color: '#A78BFA', paper: '#FFFFFF' },     // accent-lavender
    toolkit: { color: '#D96570', paper: '#FFFFFF' },  // stamp-red     (rose)
    'find-me': { color: '#9276C9', paper: '#FFFFFF' } // accent-primary (soft blue/lilac)
  },
  dark: {
    story: { color: '#D77AB6', paper: '#33293C' },    // dark plum paper
    work: { color: '#B39DDB', paper: '#33293C' },
    toolkit: { color: '#B8679A', paper: '#33293C' },
    'find-me': { color: '#A88AE0', paper: '#33293C' }
  }
};

const SIZE_BY_BREAKPOINT = { sm: 0.6, md: 0.85, lg: 1.05 };

const initialBreakpoint = () => {
  if (typeof window === 'undefined') return 'lg';
  if (window.matchMedia('(min-width: 1100px)').matches) return 'lg';
  if (window.matchMedia('(min-width: 600px)').matches) return 'md';
  return 'sm';
};

const initialTouch = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
};

const initialTheme = () => {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
};

const renderPage = card => {
  const Icon = ICONS[card.id] || Sparkles;
  const chips = card.chips ? card.chips.slice(0, 4) : null; // keep tiny pages compact
  return (
    <div className="folder-page" key={card.id} aria-hidden="true">
      <div className="folder-page-top">
        <span className="folder-page-icon" aria-hidden="true">
          <Icon size={16} />
        </span>
      </div>
      <h3 className="folder-page-title">{card.title}</h3>
      {card.body && <p className="folder-page-body">{card.body}</p>}
      {card.lines && card.lines.length > 0 && (
        <ul className="folder-page-lines">
          {card.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {chips && chips.length > 0 && (
        <div className="folder-page-chips">
          {chips.map((chip) => (
            <span key={chip} className="folder-page-chip">
              {chip}
            </span>
          ))}
        </div>
      )}
      <span className="folder-page-cue" aria-hidden="true">
        {card.external ? '↗' : '→'}
      </span>
    </div>
  );
};

export default function FolderShowcase() {
  const navigate = useNavigate();
  const [breakpoint, setBreakpoint] = useState(initialBreakpoint);
  const [touch, setTouch] = useState(initialTouch);
  const [theme, setTheme] = useState(initialTheme);
  const [openId, setOpenId] = useState(null);

  const tones = useMemo(() => FOLDER_COLORS[theme], [theme]);

  // Follow the site theme (App.jsx toggles data-theme on documentElement).
  // Recompute concrete color/paperColor when the theme changes.
  useEffect(() => {
    const root = document.documentElement;
    const readTheme = () =>
      setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
    readTheme();
    const observer = new MutationObserver(readTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    const mqLg = window.matchMedia('(min-width: 1100px)');
    const mqMd = window.matchMedia('(min-width: 600px)');
    const mqTouch = window.matchMedia('(pointer: coarse)');
    const onSize = () =>
      setBreakpoint(mqLg.matches ? 'lg' : mqMd.matches ? 'md' : 'sm');
    const onPointer = () => setTouch(mqTouch.matches);
    onSize();
    onPointer();
    mqLg.addEventListener('change', onSize);
    mqMd.addEventListener('change', onSize);
    mqTouch.addEventListener('change', onPointer);
    return () => {
      observer.disconnect();
      mqLg.removeEventListener('change', onSize);
      mqMd.removeEventListener('change', onSize);
      mqTouch.removeEventListener('change', onPointer);
    };
  }, []);

  return (
    <div className="snapshot-showcase">
      {/* Keyboard / screen-reader shortcuts to all nine destinations,
          visually hidden until they receive focus (skip-link behaviour). */}
      <ul className="snapshot-skip-links">
        {snapshotCards.map((card) => (
          <li key={card.id}>
            {card.external ? (
              <a
                href={card.to}
                target="_blank"
                rel="noopener noreferrer"
              >
                {card.title}
              </a>
            ) : (
              <Link to={card.to}>
                {card.title}
              </Link>
            )}
          </li>
        ))}
      </ul>

      {snapshotGroups.map((group) => {
        const cards = group.cardIds
          .map((id) => findSnapshotCardById(id))
          .filter(Boolean);
        const pages = cards.map(renderPage);
        const folderTones = tones[group.id];

        const onItemClick = (_item, index) => {
          const card = cards[index];
          if (!card) return;
          if (card.external) {
            window.open(card.to, '_blank', 'noopener,noreferrer');
          } else {
            navigate(card.to);
          }
        };

        return (
          <div
            key={group.id}
            className={`folder-slot${openId === group.id ? ' is-open' : ''}`}
          >
            <Folder
              key={group.id}
              label={group.label}
              items={pages}
              mode="flap"
              variant="solid"
              tabPosition="left"
              layout="spread"
              size={SIZE_BY_BREAKPOINT[breakpoint]}
              openOn="click"
              open={openId === group.id}
              onOpenChange={(next) => {
                if (next) setOpenId(group.id);
                else setOpenId(null);
              }}
              onItemClick={onItemClick}
              draggable={!touch}
              zoomOnClick={false}
              peek
              intro
              tilt={0.4}
              bounce={0.4}
              theme={theme}
              color={folderTones.color}
              paperColor={folderTones.paper}
            />
          </div>
        );
      })}
    </div>
  );
}
