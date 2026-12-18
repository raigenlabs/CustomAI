import React, { useState } from 'react';
import { getProviderById } from '../shared/providers';

interface HeroFloatingLogosProps {
  onSelectProvider: (providerId: string) => void;
}

interface FloatingTileConfig {
  providerId: string;
  positionClass: string;
  sizeClass: string;
  tiltStyle: string;
  floatClass: string;
  delay: string;
}

const DESKTOP_TILES: FloatingTileConfig[] = [
  // Left outer wing
  {
    providerId: 'openai',
    positionClass: 'flex top-[14%] left-[3%] lg:left-[5%] xl:left-[7%]',
    sizeClass: 'w-14 h-14 lg:w-16 lg:h-16 p-3.5',
    tiltStyle: 'perspective(850px) rotateX(14deg) rotateY(22deg) rotateZ(-8deg)',
    floatClass: 'hero-float-slow',
    delay: '0s',
  },
  {
    providerId: 'ollama',
    positionClass: 'hidden xl:flex top-[15%] left-[19%]',
    sizeClass: 'w-12 h-12 p-2.5',
    tiltStyle: 'perspective(850px) rotateX(-10deg) rotateY(16deg) rotateZ(11deg)',
    floatClass: 'hero-float-med',
    delay: '-1.4s',
  },
  {
    providerId: 'gemini',
    positionClass: 'hidden lg:flex top-[38%] left-[12%] xl:left-[15%]',
    sizeClass: 'w-14 h-14 p-3',
    tiltStyle: 'perspective(850px) rotateX(-12deg) rotateY(24deg) rotateZ(7deg)',
    floatClass: 'hero-float-med',
    delay: '-2.6s',
  },
  {
    providerId: 'deepseek',
    positionClass: 'flex top-[53%] left-[2.5%] lg:left-[4%] xl:left-[5.5%]',
    sizeClass: 'w-13 h-13 lg:w-15 lg:h-15 p-3',
    tiltStyle: 'perspective(850px) rotateX(16deg) rotateY(18deg) rotateZ(6deg)',
    floatClass: 'hero-float-slow',
    delay: '-3.8s',
  },
  {
    providerId: 'groq',
    positionClass: 'hidden lg:flex top-[74%] left-[11%] xl:left-[15%]',
    sizeClass: 'w-12 h-12 p-2.5',
    tiltStyle: 'perspective(850px) rotateX(-14deg) rotateY(20deg) rotateZ(-10deg)',
    floatClass: 'hero-float-med',
    delay: '-0.9s',
  },
  {
    providerId: 'perplexity',
    positionClass: 'flex bottom-[8%] left-[4%] lg:left-[6%]',
    sizeClass: 'w-13 h-13 lg:w-14 lg:h-14 p-3',
    tiltStyle: 'perspective(850px) rotateX(12deg) rotateY(16deg) rotateZ(-5deg)',
    floatClass: 'hero-float-slow',
    delay: '-4.2s',
  },

  // Right outer wing
  {
    providerId: 'anthropic',
    positionClass: 'flex top-[14%] right-[3%] lg:right-[5%] xl:right-[7%]',
    sizeClass: 'w-14 h-14 lg:w-16 lg:h-16 p-3.5',
    tiltStyle: 'perspective(850px) rotateX(14deg) rotateY(-22deg) rotateZ(8deg)',
    floatClass: 'hero-float-med',
    delay: '-1.1s',
  },
  {
    providerId: 'cohere',
    positionClass: 'hidden xl:flex top-[16%] right-[19%]',
    sizeClass: 'w-12 h-12 p-2.5',
    tiltStyle: 'perspective(850px) rotateX(-10deg) rotateY(-16deg) rotateZ(-11deg)',
    floatClass: 'hero-float-slow',
    delay: '-2.9s',
  },
  {
    providerId: 'huggingface',
    positionClass: 'hidden lg:flex top-[38%] right-[12%] xl:right-[15%]',
    sizeClass: 'w-14 h-14 p-3',
    tiltStyle: 'perspective(850px) rotateX(-12deg) rotateY(-24deg) rotateZ(-7deg)',
    floatClass: 'hero-float-slow',
    delay: '-0.5s',
  },
  {
    providerId: 'mistral',
    positionClass: 'flex top-[53%] right-[2.5%] lg:right-[4%] xl:right-[5.5%]',
    sizeClass: 'w-13 h-13 lg:w-15 lg:h-15 p-3',
    tiltStyle: 'perspective(850px) rotateX(16deg) rotateY(-18deg) rotateZ(-6deg)',
    floatClass: 'hero-float-med',
    delay: '-3.1s',
  },
  {
    providerId: 'openrouter',
    positionClass: 'hidden lg:flex top-[74%] right-[11%] xl:right-[15%]',
    sizeClass: 'w-12 h-12 p-2.5',
    tiltStyle: 'perspective(850px) rotateX(-14deg) rotateY(-20deg) rotateZ(10deg)',
    floatClass: 'hero-float-slow',
    delay: '-2.1s',
  },
  {
    providerId: 'xai',
    positionClass: 'flex bottom-[8%] right-[4%] lg:right-[6%]',
    sizeClass: 'w-13 h-13 lg:w-14 lg:h-14 p-3',
    tiltStyle: 'perspective(850px) rotateX(12deg) rotateY(-16deg) rotateZ(5deg)',
    floatClass: 'hero-float-med',
    delay: '-4.7s',
  },
];

export const HeroGlassTileButton: React.FC<{
  providerId: string;
  sizeClass: string;
  tiltStyle: string;
  onSelect: (id: string) => void;
}> = ({ providerId, sizeClass, tiltStyle, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const provider = getProviderById(providerId);
  const label = provider ? provider.name : providerId;

  return (
    <button
      type="button"
      onClick={() => onSelect(providerId)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={`Open ${label} in Workbench Studio`}
      aria-label={`Select ${label}`}
      style={{
        transform: hovered
          ? 'perspective(850px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1.08) translateY(-4px)'
          : tiltStyle,
      }}
      className={`group relative rounded-2xl hero-glass-tile-3d flex items-center justify-center cursor-pointer pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${sizeClass}`}
    >
      {/* Subtle 3D Top-Left Specular Glass Reflection */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_24%_18%,rgba(255,255,255,0.22),transparent_62%)] opacity-85"
      />
      <img
        src={`/providers/${providerId}.svg`}
        alt=""
        referrerPolicy="no-referrer"
        loading="eager"
        decoding="async"
        className="relative z-10 w-full h-full object-contain opacity-85 group-hover:opacity-100 transition-opacity select-none"
      />
    </button>
  );
};

export const HeroFloatingLogos: React.FC<HeroFloatingLogosProps> = ({ onSelectProvider }) => {
  return (
    <div
      aria-label="Featured AI provider logos"
      className="hidden md:block pointer-events-none absolute inset-0 max-w-7xl mx-auto z-[5]"
    >
      {DESKTOP_TILES.map((tile) => (
        <div
          key={tile.providerId}
          style={{ animationDelay: tile.delay }}
          className={`absolute ${tile.positionClass} ${tile.floatClass}`}
        >
          <HeroGlassTileButton
            providerId={tile.providerId}
            sizeClass={tile.sizeClass}
            tiltStyle={tile.tiltStyle}
            onSelect={onSelectProvider}
          />
        </div>
      ))}
    </div>
  );
};

const MOBILE_SCATTER_TILES: FloatingTileConfig[] = [
  // Top pair between floating navbar and badge
  {
    providerId: 'openai',
    positionClass: 'top-[90px] left-[24%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(12deg) rotateY(16deg) rotateZ(-7deg)',
    floatClass: 'hero-float-slow',
    delay: '0s',
  },
  {
    providerId: 'anthropic',
    positionClass: 'top-[90px] right-[24%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(12deg) rotateY(-16deg) rotateZ(7deg)',
    floatClass: 'hero-float-med',
    delay: '-1.1s',
  },
  // Upper pair flanking the "A No-code AI interface" pill
  {
    providerId: 'gemini',
    positionClass: 'top-[146px] left-[5%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(-10deg) rotateY(18deg) rotateZ(6deg)',
    floatClass: 'hero-float-med',
    delay: '-2.2s',
  },
  {
    providerId: 'huggingface',
    positionClass: 'top-[150px] right-[5%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(-10deg) rotateY(-18deg) rotateZ(-6deg)',
    floatClass: 'hero-float-slow',
    delay: '-0.6s',
  },
  // Middle-lower pair flanking the "Workbench Studio" button
  {
    providerId: 'deepseek',
    positionClass: 'bottom-[162px] left-[5%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(14deg) rotateY(16deg) rotateZ(5deg)',
    floatClass: 'hero-float-slow',
    delay: '-3.1s',
  },
  {
    providerId: 'mistral',
    positionClass: 'bottom-[166px] right-[5%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(14deg) rotateY(-16deg) rotateZ(-5deg)',
    floatClass: 'hero-float-med',
    delay: '-1.7s',
  },
  // Bottom pair below "Explore Supported APIs"
  {
    providerId: 'groq',
    positionClass: 'bottom-[24px] left-[22%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(-12deg) rotateY(14deg) rotateZ(-6deg)',
    floatClass: 'hero-float-med',
    delay: '-0.9s',
  },
  {
    providerId: 'xai',
    positionClass: 'bottom-[24px] right-[22%]',
    sizeClass: 'w-10 h-10 p-2 rounded-xl',
    tiltStyle: 'perspective(650px) rotateX(-12deg) rotateY(-14deg) rotateZ(6deg)',
    floatClass: 'hero-float-slow',
    delay: '-2.8s',
  },
];

export const HeroMobileFloatingLogos: React.FC<HeroFloatingLogosProps> = ({ onSelectProvider }) => {
  return (
    <div
      aria-label="Featured mobile AI provider logos"
      className="block md:hidden pointer-events-none absolute inset-0 z-[5]"
    >
      {MOBILE_SCATTER_TILES.map((tile) => (
        <div
          key={tile.providerId}
          style={{ animationDelay: tile.delay }}
          className={`absolute ${tile.positionClass} ${tile.floatClass}`}
        >
          <HeroGlassTileButton
            providerId={tile.providerId}
            sizeClass={tile.sizeClass}
            tiltStyle={tile.tiltStyle}
            onSelect={onSelectProvider}
          />
        </div>
      ))}
    </div>
  );
};
