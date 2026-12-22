import { useState } from 'react';
import { Eye, Layers } from 'lucide-react';
import type { DeviceCategory } from '../types/network';
import { isAllowedMediaUrl } from '../utils/security';

interface HardwareMediaCardProps {
  mediaUrl: string;
  attribution: string;
  category: DeviceCategory;
  model: string;
  brandName: string;
  portCount: number;
  uplinkSpec: string;
  compact?: boolean;
}

export function HardwareSilhouetteSvg({
  category,
  portCount,
  uplinkSpec,
}: {
  category: DeviceCategory;
  portCount: number;
  uplinkSpec: string;
}) {
  if (category === 'access-point') {
    return (
      <svg
        viewBox="0 0 360 220"
        className="w-full h-full"
        role="img"
        aria-label="Technical vector schematic of wireless access point"
      >
        <defs>
          <pattern id="apGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DCECE2" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="360" height="220" fill="#F4FAF6" />
        <rect width="360" height="220" fill="url(#apGrid)" />
        {/* RF dispersion rings */}
        <circle cx="180" cy="108" r="88" fill="none" stroke="#15803D" strokeOpacity="0.22" strokeDasharray="4 4" />
        <circle cx="180" cy="108" r="64" fill="none" stroke="#15803D" strokeOpacity="0.38" />
        {/* AP Chassis */}
        <rect x="128" y="56" width="104" height="104" rx="22" fill="#FFFFFF" stroke="#166534" strokeWidth="1.5" />
        <rect x="138" y="66" width="84" height="84" rx="16" fill="#F0F8F3" stroke="#86BC9B" strokeWidth="1" />
        {/* Antenna array glyphs */}
        <circle cx="156" cy="84" r="3.2" fill="#15803D" />
        <circle cx="204" cy="84" r="3.2" fill="#15803D" />
        <circle cx="156" cy="132" r="3.2" fill="#15803D" />
        <circle cx="204" cy="132" r="3.2" fill="#15803D" />
        <rect x="176" y="102" width="8" height="12" rx="2" fill="#15803D" />
        <text x="16" y="24" fill="#166534" fontSize="10" fontFamily="JetBrains Mono, monospace">
          RF SCHEMATIC · TRI-BAND CEILING AP
        </text>
        <text x="16" y="204" fill="#4B6B58" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          UPLINK: {uplinkSpec.slice(0, 34)}
        </text>
      </svg>
    );
  }

  if (category === 'switch') {
    const displayedPorts = Math.min(24, Math.max(8, Math.round(portCount / 2) || 12));
    return (
      <svg
        viewBox="0 0 360 220"
        className="w-full h-full"
        role="img"
        aria-label="Technical vector schematic of rackmount managed switch"
      >
        <defs>
          <pattern id="swGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DCECE2" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="360" height="220" fill="#F4FAF6" />
        <rect width="360" height="220" fill="url(#swGrid)" />
        {/* 1U Rackmount Chassis & Ears */}
        <rect x="16" y="82" width="12" height="56" rx="2" fill="#E3F1E8" stroke="#166534" strokeWidth="1" />
        <rect x="332" y="82" width="12" height="56" rx="2" fill="#E3F1E8" stroke="#166534" strokeWidth="1" />
        <rect x="28" y="80" width="304" height="60" rx="3" fill="#FFFFFF" stroke="#166534" strokeWidth="1.5" />
        {/* Console & MGMT */}
        <rect x="38" y="92" width="14" height="12" rx="1" fill="#DCFCE7" stroke="#15803D" strokeWidth="1" />
        <rect x="38" y="114" width="14" height="12" rx="1" fill="#F0F7F3" stroke="#6E947E" strokeWidth="1" />
        {/* RJ45 Port Matrix */}
        {Array.from({ length: displayedPorts }).map((_, idx) => {
          const x = 64 + idx * 8.5;
          return (
            <g key={idx}>
              <rect x={x} y="92" width="6.5" height="11" rx="0.8" fill="#F3F8F5" stroke="#4D7860" strokeWidth="0.8" />
              <rect x={x} y="114" width="6.5" height="11" rx="0.8" fill="#F3F8F5" stroke="#4D7860" strokeWidth="0.8" />
            </g>
          );
        })}
        {/* 4x SFP+ Fiber Cages */}
        {[0, 1].map((col) => (
          <g key={col}>
            <rect x={282 + col * 20} y="91" width="15" height="13" rx="1" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.1" />
            <rect x={282 + col * 20} y="113" width="15" height="13" rx="1" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.1" />
          </g>
        ))}
        <text x="16" y="24" fill="#166534" fontSize="10" fontFamily="JetBrains Mono, monospace">
          1U RACK FRONT ELEVATION · {portCount || 48}-PORT SWITCH
        </text>
        <text x="16" y="204" fill="#4B6B58" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          UPLINKS: {uplinkSpec.slice(0, 36)}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 220"
      className="w-full h-full"
      role="img"
      aria-label="Technical vector schematic of enterprise edge router"
    >
      <defs>
        <pattern id="rtGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DCECE2" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="360" height="220" fill="#F4FAF6" />
      <rect width="360" height="220" fill="url(#rtGrid)" />
      {/* 1U Router Chassis */}
      <rect x="20" y="76" width="320" height="68" rx="4" fill="#FFFFFF" stroke="#166534" strokeWidth="1.5" />
      {/* Airflow Intake Louvers */}
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={i} x1="36" y1={88 + i * 6} x2="148" y2={88 + i * 6} stroke="#A7CCB5" strokeWidth="2" />
      ))}
      {/* WAN/LAN RJ45 Interfaces */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={166 + i * 20} y="88" width="14" height="14" rx="1.5" fill="#F3F8F5" stroke="#4D7860" strokeWidth="1" />
      ))}
      {/* SFP+/SFP28 Optical Cages */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={166 + i * 20} y="114" width="14" height="14" rx="1.5" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.1" />
      ))}
      {/* Console & HA Block */}
      <rect x="266" y="88" width="56" height="40" rx="2" fill="#F0F8F3" stroke="#86BC9B" strokeWidth="1" />
      <text x="275" y="106" fill="#15803D" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
        EDGE / HA
      </text>
      <text x="275" y="120" fill="#4B6B58" fontSize="8" fontFamily="JetBrains Mono, monospace">
        CON · USB
      </text>
      <text x="16" y="24" fill="#166534" fontSize="10" fontFamily="JetBrains Mono, monospace">
        1U EDGE APPLIANCE · ROUTER / NGFW
      </text>
      <text x="16" y="204" fill="#4B6B58" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        INTERFACES: {uplinkSpec.slice(0, 34)}
      </text>
    </svg>
  );
}

export function HardwareMediaCard({
  mediaUrl,
  attribution,
  category,
  model,
  brandName,
  portCount,
  uplinkSpec,
  compact = false,
}: HardwareMediaCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [showSchematic, setShowSchematic] = useState(false);

  const trimmedUrl = mediaUrl ? mediaUrl.trim() : '';
  const hasValidUrl = Boolean(
    trimmedUrl.length > 0 && isAllowedMediaUrl(trimmedUrl) && !imgFailed,
  );
  const renderSvg = showSchematic || !hasValidUrl;

  return (
    <div className="relative overflow-hidden rounded-lg border border-emerald-950/12 bg-[#F4FAF6]">
      <div className={compact ? 'aspect-[16/10] w-full' : 'aspect-[4/3] w-full'}>
        {renderSvg ? (
          <HardwareSilhouetteSvg
            category={category}
            portCount={portCount}
            uplinkSpec={uplinkSpec}
          />
        ) : (
          <img
            src={mediaUrl}
            alt={`${brandName} ${model} hardware reference`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {!compact && (
        <div className="flex items-center justify-between gap-2 border-t border-emerald-950/10 bg-white px-3 py-2 text-xs text-[#4C6556]">
          <span className="truncate">
            {renderSvg
              ? imgFailed
                ? 'Fallback Vector Schematic Active'
                : 'Technical Vector Schematic'
              : attribution || 'Verified Hardware Reference'}
          </span>
          {hasValidUrl && (
            <button
              type="button"
              onClick={() => setShowSchematic((prev) => !prev)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-green-700 hover:text-green-900 font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-green-600 rounded px-1.5 py-0.5"
              aria-label={showSchematic ? 'Show hardware studio reference' : 'Show vector schematic'}
            >
              {showSchematic ? <Eye className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
              <span>{showSchematic ? 'Studio View' : 'Schematic'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
