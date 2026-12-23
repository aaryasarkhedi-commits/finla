import React from 'react';
import { Droplet, ShieldPlus, Leaf } from 'lucide-react';

export default function DesertHeroBanner() {
  return (
    <section className="desert-hero" aria-label="Desert Prickly Pear Hero">
      {/* Subtle Watercolor Paper Grain & Warm Sunlight Wash */}
      <svg className="desert-hero-texture" aria-hidden="true" width="0" height="0">
        <defs>
          <filter id="wc-paper" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="7" result="noise" />
            <feDiffuseLighting in="noise" lightingColor="#FFFDF8" surfaceScale="1.15" result="paper">
              <feDistantLight azimuth="45" elevation="62" />
            </feDiffuseLighting>
          </filter>
          <filter id="wc-soft" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="3" seed="11" result="wcNoise" />
            <feDisplacementMap in="SourceGraphic" in2="wcNoise" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <div className="desert-paper-overlay" aria-hidden="true" />
      <div className="desert-sun-glow" aria-hidden="true" />

      {/* Layered Watercolor Sand Dunes + Far Camel Caravan */}
      <svg
        className="desert-dunes-svg"
        viewBox="0 0 1440 340"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="duneFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F3D49B" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#E9B25F" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="duneMid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3D49B" />
            <stop offset="55%" stopColor="#E9B25F" />
            <stop offset="100%" stopColor="#C98A45" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="duneFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9B25F" />
            <stop offset="70%" stopColor="#D79A4E" />
            <stop offset="100%" stopColor="#C98A45" />
          </linearGradient>
        </defs>

        {/* Far Dune */}
        <path
          d="M0,188 C260,138 490,208 790,156 C1035,114 1260,148 1440,118 L1440,340 L0,340 Z"
          fill="url(#duneFar)"
        />

        {/* Tiny Camel Caravan walking along far dune crest (right of center) */}
        <g transform="translate(882, 118) scale(0.58)" fill="#8B5E34" opacity="0.72">
          {/* Camel 1 */}
          <path d="M10,36 L12,24 C14,19 20,16 24,20 C27,23 30,22 33,18 L36,12 L40,11 L41,15 L37,22 C35,26 36,33 36,38 L33,38 L32,29 L23,29 L21,38 L18,38 L19,29 L13,30 L12,38 Z" />
          {/* Camel 2 */}
          <path d="M62,38 L64,26 C66,21 72,18 76,22 C79,25 82,24 85,20 L88,14 L92,13 L93,17 L89,24 C87,28 88,35 88,40 L85,40 L84,31 L75,31 L73,40 L70,40 L71,31 L65,32 L64,40 Z" />
          {/* Camel 3 */}
          <path d="M114,41 L116,29 C118,24 124,21 128,25 C131,28 134,27 137,23 L140,17 L144,16 L145,20 L141,27 C139,31 140,38 140,43 L137,43 L136,34 L127,34 L125,43 L122,43 L123,34 L117,35 L116,43 Z" />
          {/* Camel 4 */}
          <path d="M164,43 L166,31 C168,26 174,23 178,27 C181,30 184,29 187,25 L190,19 L194,18 L195,22 L191,29 C189,33 190,40 190,45 L187,45 L186,36 L177,36 L175,45 L172,45 L173,36 L167,37 L166,45 Z" />
          <path d="M40,16 Q52,24 64,24 M92,18 Q104,26 116,26 M144,21 Q155,28 166,28" stroke="#8B5E34" strokeWidth="1.2" fill="none" opacity="0.6" />
        </g>

        {/* Mid Dune with soft shadow */}
        <path
          d="M0,224 C320,256 610,176 955,214 C1185,239 1330,198 1440,186 L1440,340 L0,340 Z"
          fill="url(#duneMid)"
        />
        <path
          d="M520,214 C720,195 860,206 965,218 C1165,240 1320,206 1440,192 L1440,248 C1260,242 980,275 520,214 Z"
          fill="#C98A45"
          opacity="0.22"
        />

        {/* Foreground Dune */}
        <path
          d="M0,268 C260,244 520,298 860,268 C1120,245 1300,272 1440,254 L1440,340 L0,340 Z"
          fill="url(#duneFront)"
        />
      </svg>

      {/* Right Edge Tall Watercolor Prickly Pear Cactus + Bottom-Right Fruit Cluster */}
      <svg
        className="desert-cactus-svg"
        viewBox="0 0 360 540"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="padGrad" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#77994D" />
            <stop offset="65%" stopColor="#5E7F3A" />
            <stop offset="100%" stopColor="#46612A" />
          </radialGradient>
          <radialGradient id="fruitGrad" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#D63E5B" />
            <stop offset="60%" stopColor="#B8263F" />
            <stop offset="100%" stopColor="#8A172C" />
          </radialGradient>
        </defs>

        <g filter="url(#wc-soft)">
          {/* Base & Main Stem Pads rising from bottom to top on right edge */}
          <ellipse cx="268" cy="472" rx="54" ry="82" transform="rotate(-6 268 472)" fill="url(#padGrad)" />
          <ellipse cx="242" cy="346" rx="46" ry="70" transform="rotate(-14 242 346)" fill="url(#padGrad)" />
          <ellipse cx="305" cy="368" rx="40" ry="62" transform="rotate(14 305 368)" fill="url(#padGrad)" />
          <ellipse cx="192" cy="264" rx="38" ry="58" transform="rotate(-28 192 264)" fill="url(#padGrad)" />
          <ellipse cx="278" cy="236" rx="44" ry="68" transform="rotate(6 278 236)" fill="url(#padGrad)" />
          <ellipse cx="256" cy="128" rx="36" ry="56" transform="rotate(-10 256 128)" fill="url(#padGrad)" />
          <ellipse cx="318" cy="166" rx="32" ry="48" transform="rotate(18 318 166)" fill="url(#padGrad)" />

          {/* Soft Watercolor Highlights on Pads */}
          <ellipse cx="256" cy="458" rx="22" ry="44" transform="rotate(-6 256 458)" fill="#89AC5D" opacity="0.34" />
          <ellipse cx="232" cy="336" rx="18" ry="38" transform="rotate(-14 232 336)" fill="#89AC5D" opacity="0.32" />
          <ellipse cx="270" cy="226" rx="18" ry="36" transform="rotate(6 270 226)" fill="#89AC5D" opacity="0.32" />
          <ellipse cx="248" cy="118" rx="14" ry="28" transform="rotate(-10 248 118)" fill="#89AC5D" opacity="0.32" />

          {/* Prickly Pear Red-Magenta Fruits along upper & side pads */}
          <ellipse cx="248" cy="64" rx="17" ry="24" transform="rotate(-8 248 64)" fill="url(#fruitGrad)" />
          <ellipse cx="282" cy="78" rx="15" ry="21" transform="rotate(15 282 78)" fill="url(#fruitGrad)" />
          <ellipse cx="328" cy="112" rx="15" ry="22" transform="rotate(20 328 112)" fill="url(#fruitGrad)" />
          <ellipse cx="164" cy="204" rx="16" ry="23" transform="rotate(-32 164 204)" fill="url(#fruitGrad)" />
          <ellipse cx="204" cy="196" rx="14" ry="20" transform="rotate(-12 204 196)" fill="url(#fruitGrad)" />
          <ellipse cx="328" cy="302" rx="15" ry="21" transform="rotate(18 328 302)" fill="url(#fruitGrad)" />

          {/* Bottom-Right Corner Prickly Pear Fruit Cluster */}
          <g transform="translate(0, 6)">
            <ellipse cx="192" cy="500" rx="22" ry="29" transform="rotate(-18 192 500)" fill="url(#fruitGrad)" />
            <ellipse cx="236" cy="508" rx="24" ry="30" transform="rotate(12 236 508)" fill="url(#fruitGrad)" />
            <ellipse cx="294" cy="506" rx="22" ry="28" transform="rotate(24 294 506)" fill="url(#fruitGrad)" />
            {/* Fruit Cut Face showing seeds */}
            <ellipse cx="236" cy="508" rx="15" ry="20" transform="rotate(12 236 508)" fill="#E14F6C" opacity="0.55" />
            <circle cx="233" cy="502" r="1.4" fill="#4A0A17" />
            <circle cx="240" cy="508" r="1.4" fill="#4A0A17" />
            <circle cx="232" cy="514" r="1.4" fill="#4A0A17" />
            <circle cx="239" cy="516" r="1.4" fill="#4A0A17" />
          </g>
        </g>

        {/* Subtle spine dots */}
        <g fill="#F8F1E3" opacity="0.72">
          <circle cx="236" cy="322" r="1.5" />
          <circle cx="250" cy="352" r="1.5" />
          <circle cx="228" cy="368" r="1.5" />
          <circle cx="272" cy="212" r="1.5" />
          <circle cx="288" cy="242" r="1.5" />
          <circle cx="266" cy="258" r="1.5" />
          <circle cx="254" cy="116" r="1.5" />
          <circle cx="264" cy="142" r="1.5" />
          <circle cx="266" cy="450" r="1.5" />
          <circle cx="282" cy="476" r="1.5" />
          <circle cx="192" cy="254" r="1.5" />
        </g>
      </svg>

      {/* Main Content Container */}
      <div className="container desert-hero-inner">
        {/* Left Side Content */}
        <div className="desert-hero-content">
          {/* Crimson Notched Ribbon Banner */}
          <div className="crimson-ribbon">
            <span>HEMOGLOBIN BOOSTER</span>
          </div>

          <h2 className="desert-hero-tagline">Take the long way home.</h2>

          <ul className="desert-feature-list">
            <li className="desert-feature-row">
              <span className="desert-feature-icon" aria-hidden="true">
                <Droplet size={18} strokeWidth={1.6} />
              </span>
              <span>Rich in Iron &amp; Calcium</span>
            </li>
            <li className="desert-feature-row">
              <span className="desert-feature-icon" aria-hidden="true">
                <ShieldPlus size={18} strokeWidth={1.6} />
              </span>
              <span>Loaded with Antioxidants</span>
            </li>
            <li className="desert-feature-row">
              <span className="desert-feature-icon" aria-hidden="true">
                <Leaf size={18} strokeWidth={1.6} />
              </span>
              <span>Supports Immunity</span>
            </li>
          </ul>
        </div>

        {/* Faded Brown Vintage Camel Stamp Badge */}
        <div className="desert-stamp-wrap">
          <svg className="desert-vintage-stamp" viewBox="0 0 180 180" aria-label="Desert To Door - The Long Way Home stamp">
            <defs>
              <path id="stampTopArc" d="M 28,90 A 62,62 0 1,1 152,90" />
              <path id="stampBottomArc" d="M 24,94 A 66,66 0 0,0 156,94" />
            </defs>

            {/* Outer & Inner Vintage Distressed Rings */}
            <circle cx="90" cy="90" r="82" fill="none" stroke="#855E3C" strokeWidth="2.2" strokeDasharray="6 2 14 2" opacity="0.72" />
            <circle cx="90" cy="90" r="74" fill="none" stroke="#855E3C" strokeWidth="1" opacity="0.55" />
            <circle cx="90" cy="90" r="46" fill="none" stroke="#855E3C" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.6" />

            {/* Curved Top & Bottom Stamp Text */}
            <text fill="#7D5636" fontSize="13.5" fontWeight="700" letterSpacing="2.2" fontFamily="Inter, sans-serif" opacity="0.82">
              <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
                DESERT TO DOOR
              </textPath>
            </text>
            <text fill="#7D5636" fontSize="11" fontWeight="700" letterSpacing="1.6" fontFamily="Inter, sans-serif" opacity="0.78">
              <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
                THE LONG WAY HOME
              </textPath>
            </text>

            {/* Center Camel Silhouette */}
            <g transform="translate(56, 62) scale(1.2)" fill="#7D5636" opacity="0.78">
              <path d="M12,38 L14,25 C16,19 23,15 28,20 C31,23 35,22 39,17 L43,10 L48,9 L49,14 L44,22 C41,27 43,35 43,41 L39,41 L38,30 L27,30 L25,41 L21,41 L22,30 L15,31 L14,41 Z" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
