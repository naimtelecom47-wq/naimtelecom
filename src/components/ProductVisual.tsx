import { useState } from 'react';
import { Smartphone } from 'lucide-react';

interface ProductVisualProps {
  imageUrl?: string;
  illustrationKey?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

export function StudioSvgIllustration({ kind }: { kind?: string }) {
  switch (kind) {
    case 'speaker':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F7FC" />
          <ellipse cx="160" cy="196" rx="74" ry="14" fill="#CBD5E1" opacity="0.55" />
          <rect x="92" y="64" width="136" height="126" rx="34" fill="#123B75" />
          <rect x="98" y="70" width="124" height="114" rx="30" fill="#194C94" />
          <circle cx="160" cy="127" r="36" fill="#0D2B57" />
          <circle cx="160" cy="127" r="26" fill="#2878E5" opacity="0.25" />
          <circle cx="160" cy="127" r="14" fill="#0B2245" stroke="#2878E5" strokeWidth="2.5" />
          <rect x="132" y="54" width="56" height="10" rx="5" fill="#2878E5" />
          <circle cx="132" cy="84" r="3" fill="#E2E8F0" opacity="0.7" />
          <circle cx="144" cy="84" r="3" fill="#E2E8F0" opacity="0.7" />
          <circle cx="176" cy="84" r="3" fill="#FF8C32" />
          <circle cx="188" cy="84" r="3" fill="#E2E8F0" opacity="0.7" />
          <g fill="#60A5FA" opacity="0.28">
            <circle cx="114" cy="108" r="2" /><circle cx="114" cy="120" r="2" /><circle cx="114" cy="132" r="2" /><circle cx="114" cy="144" r="2" />
            <circle cx="206" cy="108" r="2" /><circle cx="206" cy="120" r="2" /><circle cx="206" cy="132" r="2" /><circle cx="206" cy="144" r="2" />
          </g>
        </svg>
      );
    case 'cable':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F7FC" />
          <ellipse cx="160" cy="196" rx="84" ry="12" fill="#CBD5E1" opacity="0.55" />
          <circle cx="160" cy="118" r="56" fill="none" stroke="#123B75" strokeWidth="14" />
          <circle cx="160" cy="118" r="56" fill="none" stroke="#2878E5" strokeWidth="14" strokeDasharray="6 8" opacity="0.45" />
          <circle cx="160" cy="118" r="40" fill="none" stroke="#1B4D96" strokeWidth="11" />
          <rect x="64" y="148" width="44" height="20" rx="6" fill="#FFFFFF" stroke="#123B75" strokeWidth="2.5" />
          <rect x="46" y="152" width="18" height="12" rx="2" fill="#94A3B8" />
          <rect x="212" y="148" width="44" height="20" rx="6" fill="#FFFFFF" stroke="#123B75" strokeWidth="2.5" />
          <rect x="256" y="152" width="18" height="12" rx="2" fill="#94A3B8" />
          <rect x="78" y="154" width="12" height="8" rx="2" fill="#FF8C32" />
          <rect x="230" y="154" width="12" height="8" rx="2" fill="#2878E5" />
        </svg>
      );
    case 'case':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F7FC" />
          <ellipse cx="160" cy="202" rx="62" ry="11" fill="#CBD5E1" opacity="0.55" />
          <rect x="108" y="34" width="104" height="162" rx="22" fill="#123B75" />
          <rect x="115" y="41" width="90" height="148" rx="18" fill="#1E4D8F" />
          <rect x="124" y="50" width="40" height="44" rx="11" fill="#0B2245" />
          <circle cx="136" cy="63" r="8" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.5" />
          <circle cx="136" cy="82" r="8" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.5" />
          <circle cx="154" cy="72" r="5" fill="#1E293B" />
          <circle cx="160" cy="128" r="24" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.72" />
          <rect x="158" y="158" width="4" height="16" rx="2" fill="#FFFFFF" opacity="0.72" />
        </svg>
      );
    case 'glass':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F7FC" />
          <ellipse cx="160" cy="200" rx="70" ry="11" fill="#CBD5E1" opacity="0.5" />
          <rect x="104" y="38" width="96" height="156" rx="16" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
          <rect x="120" y="30" width="96" height="156" rx="16" fill="#FFFFFF" fillOpacity="0.88" stroke="#2878E5" strokeWidth="2.5" />
          <path d="M132 146 L192 52" stroke="#2878E5" strokeWidth="14" strokeLinecap="round" opacity="0.12" />
          <path d="M150 158 L202 78" stroke="#2878E5" strokeWidth="6" strokeLinecap="round" opacity="0.16" />
          <rect x="154" y="40" width="28" height="5" rx="2.5" fill="#123B75" opacity="0.45" />
          <text x="168" y="120" textAnchor="middle" fill="#123B75" fontSize="22" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            9H
          </text>
          <text x="168" y="138" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="600" letterSpacing="1.2">
            TEMPERED
          </text>
        </svg>
      );
    case 'hub':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F7FC" />
          <ellipse cx="168" cy="184" rx="92" ry="12" fill="#CBD5E1" opacity="0.55" />
          <path d="M94 128 C58 128, 58 84, 92 84" fill="none" stroke="#123B75" strokeWidth="8" strokeLinecap="round" />
          <rect x="86" y="72" width="22" height="22" rx="4" fill="#123B75" />
          <rect x="94" y="102" width="158" height="52" rx="10" fill="#CBD5E1" />
          <rect x="94" y="96" width="158" height="50" rx="10" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="114" y="130" width="24" height="8" rx="2" fill="#123B75" />
          <rect x="148" y="130" width="24" height="8" rx="2" fill="#123B75" />
          <rect x="182" y="130" width="24" height="8" rx="2" fill="#123B75" />
          <rect x="216" y="130" width="20" height="8" rx="2" fill="#2878E5" />
          <circle cx="114" cy="112" r="3.5" fill="#FF8C32" />
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F7FC" />
          <ellipse cx="160" cy="196" rx="60" ry="12" fill="#CBD5E1" opacity="0.55" />
          <rect x="112" y="54" width="96" height="132" rx="48" fill="#123B75" />
          <rect x="118" y="60" width="84" height="120" rx="42" fill="#1E4D8F" />
          <line x1="160" y1="60" x2="160" y2="112" stroke="#0B2245" strokeWidth="2.5" />
          <rect x="155" y="76" width="10" height="26" rx="5" fill="#FFFFFF" />
          <circle cx="160" cy="118" r="3" fill="#FF8C32" />
        </svg>
      );
    case 'servicing':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F7FC" />
          <ellipse cx="160" cy="200" rx="80" ry="12" fill="#CBD5E1" opacity="0.55" />
          <rect x="112" y="38" width="96" height="158" rx="18" fill="#123B75" />
          <rect x="120" y="48" width="80" height="132" rx="12" fill="#FFFFFF" />
          <rect x="132" y="64" width="56" height="44" rx="6" fill="#E2E8F0" />
          <rect x="132" y="118" width="56" height="48" rx="6" fill="#DBEAFE" />
          <circle cx="160" cy="142" r="14" fill="#2878E5" />
          <path d="M153 142 L158 147 L168 136" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="206" y="74" width="14" height="86" rx="7" transform="rotate(24 213 117)" fill="#FF8C32" />
          <rect x="220" y="48" width="6" height="32" rx="3" transform="rotate(24 223 64)" fill="#475569" />
          <circle cx="160" cy="188" r="3" fill="#60A5FA" />
        </svg>
      );
    default:
      return (
        <div className="w-full h-full bg-[#F3F7FC] flex flex-col items-center justify-center text-[#123B75]/70">
          <Smartphone className="w-10 h-10 mb-2" strokeWidth={1.5} />
          <span className="text-xs font-medium tracking-wide">NAIM TELECOM</span>
        </div>
      );
  }
}

export function ProductVisual({
  imageUrl,
  illustrationKey,
  alt,
  className = '',
  imgClassName = '',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#F3F7FC] ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover object-center ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F3F7FC] ${className}`}>
      <StudioSvgIllustration kind={illustrationKey} />
    </div>
  );
}
