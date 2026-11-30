import { useState } from 'react';

function renderProductSvg(visualType) {
  switch (visualType) {
    case 'smartwatch':
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <rect x="64" y="8" width="32" height="22" rx="4" fill="#172554" />
          <rect x="64" y="90" width="32" height="22" rx="4" fill="#172554" />
          <rect x="50" y="26" width="60" height="68" rx="14" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          <rect x="56" y="32" width="48" height="56" rx="10" fill="#0f172a" />
          <circle cx="80" cy="60" r="16" fill="none" stroke="#2563eb" strokeWidth="3" />
          <path d="M80 51v10l6 4" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <rect x="44" y="20" width="72" height="82" rx="18" fill="#172554" />
          <rect x="50" y="26" width="60" height="70" rx="14" fill="#1e293b" />
          <circle cx="80" cy="54" r="15" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="80" cy="54" r="6" fill="#2563eb" />
          <circle cx="80" cy="80" r="7" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="70" y="14" width="20" height="6" rx="3" fill="#64748b" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <rect x="16" y="34" width="128" height="56" rx="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
          <rect x="22" y="40" width="116" height="44" rx="5" fill="#172554" />
          <g fill="#f8fafc">
            <rect x="27" y="45" width="10" height="9" rx="2" />
            <rect x="40" y="45" width="10" height="9" rx="2" />
            <rect x="53" y="45" width="10" height="9" rx="2" />
            <rect x="66" y="45" width="10" height="9" rx="2" />
            <rect x="79" y="45" width="10" height="9" rx="2" />
            <rect x="92" y="45" width="10" height="9" rx="2" />
            <rect x="105" y="45" width="10" height="9" rx="2" />
            <rect x="118" y="45" width="15" height="9" rx="2" fill="#2563eb" />
            <rect x="27" y="57" width="14" height="9" rx="2" />
            <rect x="44" y="57" width="10" height="9" rx="2" />
            <rect x="57" y="57" width="10" height="9" rx="2" />
            <rect x="70" y="57" width="10" height="9" rx="2" />
            <rect x="83" y="57" width="10" height="9" rx="2" />
            <rect x="96" y="57" width="10" height="9" rx="2" />
            <rect x="109" y="57" width="24" height="9" rx="2" />
            <rect x="27" y="69" width="18" height="9" rx="2" />
            <rect x="48" y="69" width="52" height="9" rx="2" />
            <rect x="103" y="69" width="13" height="9" rx="2" />
            <rect x="119" y="69" width="14" height="9" rx="2" />
          </g>
        </svg>
      );
    case 'tshirt':
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <path
            d="M54 22l-24 12 8 22 14-6v48h56V50l14 6 8-22-24-12c-4 8-12 12-26 12s-22-4-26-12z"
            fill="#172554"
            stroke="#0f172a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M62 24c4 7 10 10 18 10s14-3 18-10" fill="none" stroke="#94a3b8" strokeWidth="2" />
        </svg>
      );
    case 'backpack':
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <path d="M64 24c0-8 32-8 32 0" fill="none" stroke="#172554" strokeWidth="4" />
          <rect x="44" y="24" width="72" height="78" rx="16" fill="#172554" />
          <rect x="54" y="58" width="52" height="32" rx="8" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.5" />
          <line x1="60" y1="46" x2="100" y2="46" stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <path d="M52 30h56l12 34H40l12-34z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <rect x="76" y="64" width="8" height="28" fill="#172554" />
          <rect x="58" y="92" width="44" height="10" rx="4" fill="#172554" />
        </svg>
      );
    case 'serum':
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <rect x="72" y="16" width="16" height="18" rx="6" fill="#172554" />
          <rect x="66" y="34" width="28" height="10" rx="2" fill="#cbd5e1" />
          <rect x="58" y="44" width="44" height="58" rx="8" fill="#92400e" opacity="0.85" />
          <rect x="66" y="58" width="28" height="24" rx="2" fill="#ffffff" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 160 120" width="120" height="90" aria-hidden="true">
          <rect x="46" y="26" width="68" height="68" rx="12" fill="#172554" opacity="0.9" />
          <circle cx="80" cy="60" r="16" fill="#2563eb" />
        </svg>
      );
  }
}

export default function ProductVisual({
  image,
  visualType,
  alt,
  className = 'product-card-img',
  contain = false,
}) {
  const [imageError, setImageError] = useState(false);

  if (image && !imageError) {
    const combinedClassName = contain ? 'product-card-img-contain' : className;
    return (
      <img
        src={image}
        alt={alt}
        className={combinedClassName}
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
      />
    );
  }

  return (
    <div className="product-visual-box" role="img" aria-label={alt}>
      {renderProductSvg(visualType)}
    </div>
  );
}
