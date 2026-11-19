'use client';

import React from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

interface TechMascot {
  id: string;
  characterName: string;
  techRole: string;
  techBadge: string;
  icon: string;
  imageSrc: string;
  positionClass: string;
  glowClass: string;
  ringBorder: string;
  badgeBg: string;
  badgeText: string;
  animationClass: string;
}

const TECH_MASCOTS: TechMascot[] = [
  {
    id: 'coderunner',
    characterName: 'بيب بيب',
    techRole: 'كود رانر السريع',
    techBadge: 'Python 3.12 ⚡',
    icon: '⚡',
    imageSrc: '/mascots/mascot-coderunner.png',
    positionClass: 'top-[8%] right-[0.8%] xl:right-[1.5%]',
    glowClass: 'from-amber-500/30 via-orange-500/20 to-transparent shadow-amber-500/20',
    ringBorder: 'border-amber-400 group-hover:border-amber-300',
    badgeBg: 'bg-amber-500/10 dark:bg-amber-500/20',
    badgeText: 'text-amber-700 dark:text-amber-300 border-amber-400/30',
    animationClass: 'animate-float-slow',
  },
  {
    id: 'byte',
    characterName: 'باجز باني',
    techRole: 'بايت الخوارزمي',
    techBadge: 'Algorithms 💡',
    icon: '💡',
    imageSrc: '/mascots/mascot-byte.png',
    positionClass: 'top-[12%] left-[0.8%] xl:left-[1.5%]',
    glowClass: 'from-yellow-400/30 via-amber-400/20 to-transparent shadow-yellow-500/20',
    ringBorder: 'border-yellow-400 group-hover:border-yellow-300',
    badgeBg: 'bg-yellow-500/10 dark:bg-yellow-500/20',
    badgeText: 'text-yellow-800 dark:text-yellow-300 border-yellow-400/30',
    animationClass: 'animate-float-reverse [animation-delay:1s]',
  },
  {
    id: 'pixel',
    characterName: 'تويتي',
    techRole: 'بيكسل آرت',
    techBadge: 'Web UI/UX 🎨',
    icon: '🎨',
    imageSrc: '/mascots/mascot-pixel.png',
    positionClass: 'top-[36%] right-[0.8%] xl:right-[1.5%]',
    glowClass: 'from-sky-500/30 via-cyan-500/20 to-transparent shadow-sky-500/20',
    ringBorder: 'border-sky-400 group-hover:border-sky-300',
    badgeBg: 'bg-sky-500/10 dark:bg-sky-500/20',
    badgeText: 'text-sky-700 dark:text-sky-300 border-sky-400/30',
    animationClass: 'animate-drift [animation-delay:2s]',
  },
  {
    id: 'logic',
    characterName: 'دافي داك',
    techRole: 'لوجيك جيت',
    techBadge: 'Boolean Logic ⚙️',
    icon: '⚙️',
    imageSrc: '/mascots/mascot-logic.png',
    positionClass: 'top-[54%] left-[0.8%] xl:left-[1.5%]',
    glowClass: 'from-purple-500/30 via-indigo-500/20 to-transparent shadow-purple-500/20',
    ringBorder: 'border-purple-400 group-hover:border-purple-300',
    badgeBg: 'bg-purple-500/10 dark:bg-purple-500/20',
    badgeText: 'text-purple-700 dark:text-purple-300 border-purple-400/30',
    animationClass: 'animate-float-slow [animation-delay:1.5s]',
  },
  {
    id: 'cyber',
    characterName: 'سلفستر',
    techRole: 'سايبر جارد',
    techBadge: 'Cyber Defense 🛡️',
    icon: '🛡️',
    imageSrc: '/mascots/mascot-cyber.png',
    positionClass: 'top-[88%] right-[0.8%] xl:right-[1.5%]',
    glowClass: 'from-emerald-500/30 via-teal-500/20 to-transparent shadow-emerald-500/20',
    ringBorder: 'border-emerald-400 group-hover:border-emerald-300',
    badgeBg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    badgeText: 'text-emerald-700 dark:text-emerald-300 border-emerald-400/30',
    animationClass: 'animate-drift [animation-delay:3s]',
  },
];

export function AnimatedBackground() {
  const pathname = usePathname();

  // Exclusively render on the home landing page per user requirement
  if (pathname !== '/' && pathname !== '') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* 1. Ambient Lighting Orbs */}
      <div className="absolute -top-32 right-[5%] w-[480px] h-[480px] rounded-full bg-gradient-to-br from-amber-400/12 via-orange-400/08 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] -left-32 w-[460px] h-[460px] rounded-full bg-gradient-to-tr from-emerald-500/12 via-teal-400/08 to-transparent blur-[130px] pointer-events-none" />
      <div className="absolute top-[65%] -right-24 w-[440px] h-[440px] rounded-full bg-gradient-to-tl from-sky-400/12 via-blue-500/08 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[8%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-300/10 via-emerald-400/08 to-transparent blur-[130px] pointer-events-none" />

      {/* 2. Micro Dot Grid for Digital Texture */}
      <div
        className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
        style={{
          backgroundImage: `radial-gradient(var(--ink) 1px, transparent 1px)`,
          backgroundSize: '36px 36px',
        }}
      />

      {/* 3. Dedicated Distinct Tech Mascot Companions Stationed on Peripheral Margins */}
      {TECH_MASCOTS.map((m) => (
        <div
          key={m.id}
          className={`absolute ${m.positionClass} ${m.animationClass} hidden lg:flex items-center gap-2 group transition-all duration-300 pointer-events-auto cursor-default`}
        >
          {/* Avatar Disc Container with Dedicated Ambient Glow */}
          <div className="relative shrink-0">
            {/* Ambient character glow */}
            <div
              className={`absolute -inset-1 rounded-full bg-gradient-to-tr ${m.glowClass} blur-md opacity-70 group-hover:opacity-100 transition-opacity`}
            />

            {/* Circular Avatar Frame */}
            <div className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-full p-0.5 bg-gradient-to-tr from-white via-white/85 to-white/95 dark:from-[#1E2D27] dark:to-[#14211C] border-2 ${m.ringBorder} shadow-md overflow-hidden transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg`}>
              <Image
                src={m.imageSrc}
                alt={m.characterName}
                width={44}
                height={44}
                className="w-full h-full object-contain p-0.5 select-none"
              />
            </div>

            {/* Micro Specialty Emoji Token */}
            <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border ${m.ringBorder} shadow-2xs flex items-center justify-center text-[9px] select-none`}>
              {m.icon}
            </div>
          </div>

          {/* Compact Mini Popover Card */}
          <div className="flex flex-col text-right px-2 py-1 rounded-xl bg-white/95 dark:bg-[#14211C]/95 backdrop-blur-md border border-white/70 dark:border-white/15 shadow-xs transition-all duration-300 group-hover:shadow-md group-hover:border-white max-w-[130px] sm:max-w-[145px]">
            {/* Row 1: Character Cartoon Name */}
            <div className="flex items-center justify-between gap-1 leading-tight">
              <span className="text-[11px] font-black text-[var(--ink)] font-heading truncate">
                {m.characterName}
              </span>
              <span className="text-[9px] font-bold shrink-0 opacity-70">
                {m.icon}
              </span>
            </div>

            {/* Row 2: Tech Role */}
            <span className="text-[9px] font-bold text-[var(--primary)] leading-tight font-body truncate">
              {m.techRole}
            </span>

            {/* Row 3: Micro Tech Tag Pill */}
            <span className={`inline-block mt-0.5 text-[7.5px] font-bold px-1 py-0.2 rounded ${m.badgeBg} ${m.badgeText} border font-mono truncate w-fit`}>
              {m.techBadge}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default AnimatedBackground;
