function HeroArt() {
  return (
    <svg viewBox="0 0 400 320" className="hero-art" role="img" aria-label="Stack of books">
      <defs>
        <linearGradient id="blueGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde047" />
          <stop offset="1" stopColor="#f5b301" />
        </linearGradient>
        <linearGradient id="violetGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#4c1d95" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="160" r="140" fill="#131d38" />
      <circle cx="200" cy="160" r="100" fill="#1a2750" />
      <rect x="105" y="212" width="190" height="38" rx="7" fill="url(#blueGrad)" />
      <rect x="125" y="224" width="70" height="6" rx="3" fill="#bfdbfe" />
      <rect x="125" y="172" width="150" height="38" rx="7" fill="url(#goldGrad)" />
      <rect x="145" y="184" width="60" height="6" rx="3" fill="#78350f" />
      <rect x="112" y="132" width="170" height="38" rx="7" fill="url(#violetGrad)" />
      <rect x="132" y="144" width="80" height="6" rx="3" fill="#ddd6fe" />
      <path d="M250 132 L250 104 L262 114 L274 104 L274 132 Z" fill="#ef4444" />
      <circle cx="82" cy="92" r="16" fill="#f5b301" opacity="0.9" />
      <circle cx="326" cy="70" r="10" fill="#3b82f6" />
      <circle cx="338" cy="238" r="18" fill="#f5b301" opacity="0.8" />
      <circle cx="68" cy="236" r="9" fill="#60a5fa" />
      <rect x="300" y="146" width="26" height="26" rx="6" fill="#1e3a8a" transform="rotate(20 313 159)" />
      <rect x="60" y="152" width="20" height="20" rx="5" fill="#f5b301" opacity="0.7" transform="rotate(-15 70 162)" />
    </svg>
  );
}

export default HeroArt;
