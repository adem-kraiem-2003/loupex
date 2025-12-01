'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, memo } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import Image from 'next/image';

interface HeroSectionProps {
  title: string;
  title2: string;
  subtitle: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  primaryPath?: string;
  secondaryPath?: string;
}

// Configuration des sections en constante pour éviter les re-créations
const SECTIONS_CONFIG = [
  {
    name: 'Vetements',
    image: '/baner-right-image-01.jpg',
    path: '/Vetements'
  },
  {
    name: 'Chaussures', 
    image: '/ChatGPT Image 22 août 2025, 12_39_50.png',
    path: '/Chaussures'
  }
] as const;

// Composant mémorisé pour les boutons
const ActionButton = ({ 
  onClick, 
  variant = 'primary',
  children,
  className = ''
}: {
  onClick: (e?: React.MouseEvent) => void;
  variant?: 'primary' | 'secondary';
  children: React.ReactNode;
  className?: string;
}) => {
  const baseClasses = "px-6 py-3 rounded-full font-semibold transition-all duration-300 active:scale-95";
  const variantClasses = variant === 'primary' 
    ? "bg-white text-black shadow-lg hover:bg-gray-100 hover:shadow-xl"
    : "border-2 border-white text-white hover:bg-white/10";

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses} ${className}`}
    >
      {children}
    </button>
  );
};

// Composant mémorisé pour les sections secondaires
const SecondarySection = memo(({ 
  section, 
  onClick,
  isDesktop 
}: { 
  section: typeof SECTIONS_CONFIG[number];
  onClick: () => void;
  isDesktop: boolean;
}) => (
  <div 
    onClick={onClick}
    className={`
      relative overflow-hidden rounded-2xl bg-gray-900 group cursor-pointer
      ${isDesktop ? 'md:col-span-2 md:row-span-2' : 'aspect-square'}
    `}
  >
    <div className="absolute inset-0">
      <Image
        src={section.image}
        alt={section.name}
        fill
        className="object-cover"
        sizes={isDesktop ? "(min-width: 768px) 40vw, 100vw" : "100vw"}
        loading="lazy"
        quality={75}
      />
      <div className={`absolute inset-0 ${
        isDesktop 
          ? 'bg-gradient-to-br from-gray-900/60 to-black/60 backdrop-blur-[1px] transition-all duration-500 group-hover:backdrop-blur-[8px] group-hover:bg-black/40'
          : 'bg-gradient-to-b from-black/60 to-black/80'
      }`} />
    </div>
    
    <div className="relative z-10 p-6 h-full flex flex-col justify-end">
      <h2 className={`text-2xl font-bold text-white mb-2 ${
        isDesktop ? 'opacity-0 group-hover:opacity-100 transition-opacity duration-500' : ''
      }`}>
        {section.name}
      </h2>
      <ActionButton
        onClick={(e) => { e?.stopPropagation(); onClick(); }}
        variant="primary"
        className={isDesktop 
          ? 'opacity-0 group-hover:opacity-100 transition-opacity duration-500' 
          : ''
        }
      >
        Voir plus
      </ActionButton>
    </div>
  </div>
));

SecondarySection.displayName = 'SecondarySection';

export default function HeroSection({
  title = "Bienvenue chez Loupex",
  title2="Bienvenue chez",
  subtitle = "Découvrez notre collection exclusive de vêtements premium",
  primaryButtonText = "Découvrir la Collection",
  secondaryButtonText = "Nos Nouveautés",
  primaryPath = '/collection'
}: HeroSectionProps) {
  const router = useRouter();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  // Mémorisation des handlers pour éviter les re-renders
  const handlePrimaryClick = useCallback(() => {
    router.push(primaryPath);
  }, [router, primaryPath]);

  const handleSecondaryClick = useCallback(() => {
    const element = document.getElementById('nouveautes');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSectionClick = useCallback((sectionPath: string) => {
    router.push(sectionPath);
  }, [router]);

  // Mémorisation du contenu mobile pour éviter les re-renders
  const MobileContent = useMemo(() => (
    <div className="relative z-10 p-6 h-full flex flex-col justify-between">
      <div>
        <h2 className="text-4xl font-bold text-white mb-4 transition-transform duration-300 active:scale-105">
          {title2}
        </h2>
      </div>
      
      <div>
        <p className="text-lg text-white/90 mb-6">
          {subtitle}
        </p>
        <div className="flex flex-col gap-3">
          <ActionButton onClick={handlePrimaryClick} className="w-full">
            {primaryButtonText}
          </ActionButton>
          <ActionButton onClick={handleSecondaryClick} variant="secondary" className="w-full">
            {secondaryButtonText}
          </ActionButton>
        </div>
      </div>
    </div>
  ), [title2, subtitle, primaryButtonText, secondaryButtonText, handlePrimaryClick, handleSecondaryClick]);

  // Mémorisation du contenu desktop
  const DesktopContent = useMemo(() => (
    <div className="relative z-10 flex flex-col items-center justify-center h-full p-8 text-center">
      <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 
        transition-all duration-500 transform 
        opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 
        group-hover:scale-110"
      >
        {title}
      </h1>
      <p className="text-xl text-gray-200 mb-8 
        transition-all duration-500 delay-100 transform 
        opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0"
      >
        {subtitle}
      </p>
      <div className="flex flex-col sm:flex-row gap-4 
        transition-all duration-500 delay-200 transform 
        opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 
        group-hover:scale-105"
      >
        <ActionButton onClick={handlePrimaryClick} className="px-8 hover:shadow-lg">
          {primaryButtonText}
        </ActionButton>
        <ActionButton onClick={handleSecondaryClick} variant="secondary" className="px-8">
          {secondaryButtonText}
        </ActionButton>
      </div>
    </div>
  ), [title, subtitle, primaryButtonText, secondaryButtonText, handlePrimaryClick, handleSecondaryClick]);

  return (
    <section className="min-h-screen p-4">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 min-h-[80vh]">
        {/* Section Principale */}
        <div className={`
          relative overflow-hidden rounded-2xl bg-gray-900 group
          ${isDesktop ? 'md:col-span-3 md:row-span-4' : 'aspect-[4/5]'}
        `}>
          {isDesktop ? (
            <>
              <div className="absolute inset-0 transition-opacity duration-500 group-hover:opacity-0">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900/60 to-black/60 backdrop-blur-[1px]" />
                <Image
                  src="/loupex-N.jpg"
                  alt="Loupex Logo"
                  fill
                  className="object-cover scale-105 opacity-95 mix-blend-luminosity"
                  priority
                  fetchPriority="high"
                  sizes="(min-width: 768px) 60vw, 100vw"
                  quality={85}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-transparent" />
              </div>
              <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <Image
                  src="/left-banner-image.jpg"
                  alt="Loupex Collection"
                  fill
                  className="object-cover"
                  priority
                  fetchPriority="high"
                  sizes="(min-width: 768px) 60vw, 100vw"
                  quality={75}
                />
                <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
              </div>
              {DesktopContent}
            </>
          ) : (
            <>
              <div className="absolute inset-0 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/40 backdrop-blur-[1px]" />
                <Image
                  src="/left-banner-image.jpg"
                  alt="Loupex Logo"
                  fill
                  className="object-cover opacity-95"
                  priority
                  fetchPriority="high"
                  sizes="100vw"
                  quality={85}
                  loading="eager"
                />
              </div>
              {MobileContent}
            </>
          )}
        </div>

        {/* Sections secondaires - Mémorisées */}
        {SECTIONS_CONFIG.map((section) => (
          <SecondarySection
            key={section.name}
            section={section}
            onClick={() => handleSectionClick(section.path)}
            isDesktop={isDesktop}
          />
        ))}
      </div>
    </section>
  );
}