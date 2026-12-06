/**
 * Ilustração do hero: um bairro de Cacuaco ao fim da tarde — imbondeiro, casas com telhado de chapa,
 * antena Ubiquiti no telhado e a torre da G Tecnologia a enviar sinal. Desenho próprio (SVG), sem fotografias de banco.
 */
export function HeroScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 460" role="img" aria-label="Ilustração: torre da G Tecnologia envia sinal para a antena no telhado de uma casa, ao lado de um imbondeiro" className={className}>
      <defs>
        <linearGradient id="hs-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#19C3E6" />
          <stop offset="1" stopColor="#579CEA" />
        </linearGradient>
        <linearGradient id="hs-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A3C9E" />
          <stop offset="1" stopColor="#16246A" />
        </linearGradient>
        <linearGradient id="hs-beam" x1="0" x2="1">
          <stop offset="0" stopColor="#19C3E6" />
          <stop offset="1" stopColor="#6B45C2" />
        </linearGradient>
      </defs>

      {/* sol */}
      <circle cx="150" cy="200" r="118" fill="url(#hs-sun)" />
      <circle cx="150" cy="200" r="148" fill="none" stroke="#19C3E6" strokeOpacity=".25" strokeWidth="2" />

      {/* colinas */}
      <path d="M0 330 C120 290 210 300 300 318 S500 300 600 280 V460 H0z" fill="#22339A" />
      <path d="M0 360 C140 340 260 352 360 362 S520 352 600 340 V460 H0z" fill="url(#hs-ground)" />

      {/* torre */}
      <g stroke="#E8EDFF" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M498 330 L516 120 L534 330" />
        <path d="M503 280 L529 280 M507 230 L525 230 M511 180 L521 180" />
        <path d="M503 280 L525 230 M529 280 L507 230 M507 230 L521 180 M525 230 L511 180" strokeWidth="2" strokeOpacity=".7" />
      </g>
      <rect x="506" y="108" width="20" height="16" rx="3" fill="#E8EDFF" />
      <circle cx="516" cy="100" r="5" fill="#19C3E6" />

      {/* sinal da torre para a casa */}
      <g fill="none" stroke="url(#hs-beam)" strokeLinecap="round">
        <path d="M473.0 102.9 A44 44 0 0 0 488.9 146.7" strokeWidth="7" />
        <path d="M437.7 95.4 A80 80 0 0 0 466.7 175.0" strokeWidth="7" opacity=".75" />
        <path d="M402.5 87.9 A116 116 0 0 0 444.6 203.4" strokeWidth="7" opacity=".5" />
      </g>

      {/* imbondeiro: tronco em garrafa, ramos finos e quase nus */}
      <g fill="#0A1240">
        <path d="M52 362 C40 320 38 280 50 246 C58 224 66 212 74 200 L118 200 C126 212 134 224 142 246 C154 280 152 320 140 362z" />
      </g>
      <g fill="none" stroke="#0A1240" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 204 C72 180 60 168 44 160 M60 172 C52 156 40 150 26 150 M44 160 C38 148 36 136 40 124" strokeWidth="9" />
        <path d="M92 202 C90 176 92 156 100 138 M100 138 C96 124 88 116 78 110 M100 138 C108 124 118 118 130 116" strokeWidth="8" />
        <path d="M112 204 C126 184 142 176 160 172 M140 180 C150 164 164 156 180 154 M160 172 C170 174 182 182 190 192" strokeWidth="8" />
        <path d="M26 150 l-10 -6 M40 124 l-4 -12 M78 110 l-10 -4 M130 116 l8 -8 M180 154 l12 -4 M190 192 l10 2" strokeWidth="5" />
      </g>
      <g fill="#0A1240">
        <ellipse cx="34" cy="140" rx="16" ry="7" />
        <ellipse cx="78" cy="104" rx="15" ry="6" />
        <ellipse cx="134" cy="110" rx="14" ry="6" />
        <ellipse cx="186" cy="150" rx="15" ry="6" />
      </g>

      {/* casa grande com antena */}
      <g>
        <rect x="210" y="282" width="170" height="96" fill="#F4F6FF" />
        <path d="M196 288 L295 236 L394 288z" fill="#579CEA" />
        <g stroke="#3F7FD6" strokeWidth="2">
          <path d="M226 280 L295 244 M246 286 L301 257 M268 288 L311 265 M292 288 L323 272 M318 288 L337 278" />
        </g>
        <rect x="236" y="310" width="34" height="30" fill="#16246A" />
        <path d="M253 310 V340 M236 325 H270" stroke="#579CEA" strokeWidth="2" />
        <rect x="318" y="318" width="38" height="60" fill="#6B45C2" />
        <circle cx="347" cy="350" r="3" fill="#F4F6FF" />
        {/* mastro e antena Ubiquiti */}
        <path d="M352 262 V202" stroke="#E8EDFF" strokeWidth="4" strokeLinecap="round" />
        <rect x="338" y="200" width="22" height="30" rx="4" fill="#F4F6FF" transform="rotate(-12 349 215)" />
        <rect x="343" y="206" width="12" height="3" rx="1.5" fill="#19C3E6" transform="rotate(-12 349 215)" />
      </g>

      {/* casa pequena */}
      <g>
        <rect x="410" y="318" width="100" height="62" fill="#DCE4FF" />
        <path d="M400 322 L460 292 L520 322z" fill="#19C3E6" />
        <rect x="428" y="336" width="24" height="20" fill="#16246A" />
        <rect x="470" y="340" width="24" height="40" fill="#2A3C9E" />
      </g>

      {/* chão da frente */}
      <path d="M0 378 H600 V460 H0z" fill="#16246A" />
    </svg>
  );
}
