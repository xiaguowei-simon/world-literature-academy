import React from 'react';
import type { LiteraryWork } from '../types/literature';
import { AUTHORS_BY_ID } from '../data/authors';

interface BookCoverProps {
  work: LiteraryWork;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Fine-press editorial SVG book cover.
 * Zero external image dependencies, 100% offline PWA safe, and strictly spoiler-free.
 */
export const BookCover: React.FC<BookCoverProps> = ({ work, size = 'md' }) => {
  const author = AUTHORS_BY_ID[work.authorId];
  const { bg, accent, ink, motif } = work.palette;

  const dims =
    size === 'sm'
      ? { width: 64, height: 92, titleSize: 11, metaSize: 7.5 }
      : size === 'lg'
        ? { width: 152, height: 214, titleSize: 19, metaSize: 10 }
        : { width: 88, height: 126, titleSize: 13, metaSize: 8.5 };

  return (
    <div
      style={{
        width: dims.width,
        height: dims.height,
        borderRadius: size === 'lg' ? 12 : 8,
        background: bg,
        color: ink,
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        boxShadow: 'inset 4px 0 0 rgba(0,0,0,0.16), 0 4px 12px rgba(0,0,0,0.12)',
        border: `1px solid ${accent}44`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: size === 'sm' ? '8px 7px 7px 10px' : size === 'lg' ? '16px 14px 14px 18px' : '10px 9px 9px 12px',
      }}
      aria-label={`${work.title} 典藏封面`}
    >
      {/* Subtle geometric fine-press motif */}
      <svg
        viewBox="0 0 120 170"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.22,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <rect x="10" y="10" width="100" height="150" fill="none" stroke={accent} strokeWidth="1" />
        {motif === 'arch' && (
          <path d="M26 146 V70 A34 34 0 0 1 94 70 V146" fill="none" stroke={accent} strokeWidth="1.4" />
        )}
        {motif === 'waves' && (
          <>
            <path d="M16 118 Q40 104 60 118 T104 118" fill="none" stroke={accent} strokeWidth="1.3" />
            <path d="M16 132 Q40 118 60 132 T104 132" fill="none" stroke={accent} strokeWidth="1.3" />
          </>
        )}
        {motif === 'compass' && (
          <>
            <circle cx="60" cy="96" r="24" fill="none" stroke={accent} strokeWidth="1.2" />
            <path d="M60 64 L66 96 L60 128 L54 96 Z" fill={accent} fillOpacity="0.45" />
          </>
        )}
        {motif === 'laurel' && (
          <>
            <circle cx="60" cy="96" r="28" fill="none" stroke={accent} strokeWidth="1.2" strokeDasharray="4 3" />
            <circle cx="60" cy="96" r="18" fill="none" stroke={accent} strokeWidth="0.9" />
          </>
        )}
        {motif === 'scroll' && (
          <>
            <line x1="22" y1="30" x2="98" y2="30" stroke={accent} strokeWidth="1.2" />
            <line x1="22" y1="140" x2="98" y2="140" stroke={accent} strokeWidth="1.2" />
            <rect x="44" y="84" width="32" height="32" transform="rotate(45 60 100)" fill="none" stroke={accent} strokeWidth="1.1" />
          </>
        )}
        {motif === 'lattice' && (
          <>
            <line x1="18" y1="90" x2="102" y2="90" stroke={accent} strokeWidth="0.9" />
            <line x1="60" y1="48" x2="60" y2="142" stroke={accent} strokeWidth="0.9" />
            <circle cx="60" cy="90" r="16" fill="none" stroke={accent} strokeWidth="1.1" />
          </>
        )}
        {motif === 'sun' && (
          <>
            <circle cx="60" cy="96" r="16" fill={accent} fillOpacity="0.4" />
            <circle cx="60" cy="96" r="27" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="3 4" />
          </>
        )}
      </svg>

      <div
        style={{
          fontSize: dims.metaSize,
          letterSpacing: '0.08em',
          opacity: 0.85,
          color: accent,
          fontWeight: 600,
          position: 'relative',
          zIndex: 1,
        }}
      >
        {work.yearDisplay}
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div
          className="serif"
          style={{
            fontSize: dims.titleSize,
            fontWeight: 700,
            lineHeight: 1.25,
            marginBottom: size === 'sm' ? 2 : 5,
            wordBreak: 'break-word',
          }}
        >
          {work.title}
        </div>
        {size !== 'sm' && (
          <div
            style={{
              fontSize: dims.metaSize,
              opacity: 0.82,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {author?.name ?? work.country}
          </div>
        )}
      </div>

      <div
        style={{
          height: 2,
          width: '45%',
          background: accent,
          opacity: 0.75,
          borderRadius: 2,
          position: 'relative',
          zIndex: 1,
        }}
      />
    </div>
  );
};
