import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, ArrowRight, ArrowUpRight } from 'lucide-react';
import { snapshotCards } from '../data/snapshotCards';
import SnapshotErrorBoundary from './SnapshotErrorBoundary';

const LazyFolderShowcase = React.lazy(() => import('./FolderShowcase'));

function SnapshotCard({
  icon: Icon,
  title,
  body,
  lines,
  chips,
  cta,
  to,
  external = false,
  compact = false
}) {
  const className = `snapshot-card${compact ? ' is-compact' : ''}`;
  const content = (
    <>
      <span className="snapshot-card-top">
        <span className="snapshot-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="snapshot-arrow" aria-hidden="true">
          {external ? <ArrowUpRight size={16} /> : <ArrowRight size={16} />}
        </span>
      </span>

      <h3 className="snapshot-title">{title}</h3>

      {body && <p className="snapshot-body">{body}</p>}

      {lines && lines.length > 0 && (
        <ul className="snapshot-lines">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}

      {chips && chips.length > 0 && (
        <div className="snapshot-chips">
          {chips.map((chip) => (
            <span key={chip} className="snapshot-chip">{chip}</span>
          ))}
        </div>
      )}

      {cta && <span className="snapshot-cta">{cta}</span>}
    </>
  );

  if (external) {
    return (
      <a
        href={to}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={`${title} (opens in a new tab)`}
      >
        {content}
      </a>
    );
  }

  return <Link to={to} className={className}>{content}</Link>;
}

const SnapshotGrid = () => {
  const reduceMotion = useReducedMotion();
  return (
    <div className="snapshot-grid">
      {snapshotCards.map((card, index) => (
        <motion.div
          key={card.id}
          className="snapshot-item"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-30px' }}
          transition={{
            duration: reduceMotion ? 0 : 0.45,
            delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.24)
          }}
        >
          <SnapshotCard {...card} />
        </motion.div>
      ))}
    </div>
  );
};

export default function HomeSnapshot() {
  const reduceMotion = useReducedMotion();
  const [near, setNear] = useState(false);
  const sentinelRef = useRef(null);

  // Load the folder showcase only when the section nears the viewport.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section-wrap home-snapshot-section" id="snapshot" aria-labelledby="snapshot-title">
      <div className="section-container">
        <motion.div
          className="section-header snapshot-header"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
        >
          <div className="section-eyebrow-pill">
            <Sparkles size={14} className="eyebrow-icon" />
            <span>Snapshot</span>
          </div>
          <h2 className="section-title" id="snapshot-title">
            A quick tour of <span className="sakura-gradient-text">my universe</span>
          </h2>
          <p className="section-subtitle">
            Four folders, nine small doors. Open one and see what comes out.
          </p>
          <p className="snapshot-hint">
            Tap a folder to open it &middot; click a page to visit it &middot;
            drag pages around
          </p>
        </motion.div>

        {near ? (
          <SnapshotErrorBoundary Fallback={<SnapshotGrid />}>
            <Suspense fallback={<div className="snapshot-placeholder" />}>
              <LazyFolderShowcase />
            </Suspense>
          </SnapshotErrorBoundary>
        ) : (
          <div ref={sentinelRef} className="snapshot-placeholder" />
        )}
      </div>
    </section>
  );
}
