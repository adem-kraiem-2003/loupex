'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import BlurText from './components/intro/text2';

// Import dynamique pour éviter les problèmes SSR avec Framer Motion
const SplitText = dynamic(() => import('./components/intro/text1'), {
  ssr: false,
  loading: () => (
    <h1 className="text-6xl sm:text-8xl md:text-10xl lg:text-9xl font-extrabold tracking-wider
                  text-black drop-shadow-[0_0_25px_rgba(255,255,255,0.8)] text-center">
      LOUPEX
    </h1>
  )
});

// Précharger l'image des griffes au moment du chargement
const preloadClawImage = () => {
  if (typeof window !== 'undefined') {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = '/m.png';
    document.head.appendChild(link);
  }
};

export default function IntroPage() {
  const [isAnimating, setIsAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    // Précharger l'image immédiatement
    preloadClawImage();
    
    // Détecter si on est sur mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px est le breakpoint 'md' de Tailwind
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const ANIMATION_CONFIG = {
    phases: {
      textReveal: { duration: 0.8, delay: 0.2 },
      buttonAppear: { duration: 0.6, delay: 0.4 },
      textDisappear: { duration: 0.4, delay: 1.5 }, // Synchronisé avec l'overlay
      clawReveal: { duration: 2.2, delay: 0.2 },
      overlay: { duration: 0.8, delay: 1.6 },
      logoAppear: { duration: 1.2, delay: 0.6 }
    },
    easing: {
      smooth: [0.25, 0.46, 0.45, 0.94],
      bounce: [0.68, -0.55, 0.265, 1.55],
      power: [0.77, 0, 0.175, 1]
    }
  } as const;

  const startAnimation = () => {
    setIsAnimating(true);
    setTimeout(() => {
      router.push('/home');
    }, 5090);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center">
      {/* Précharger invisible - Force le chargement */}
      <div className="hidden">
        <Image
          src="/m.png"
          alt="Griffes"
          width={1}
          height={1}
          priority
          quality={100}
        />
      </div>

      {/* Texte LOUPEX et Bouton */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isAnimating ? 0 : 1 }}
        transition={{
          delay: isAnimating ? ANIMATION_CONFIG.phases.textDisappear.delay : 0,
          duration: isAnimating ? ANIMATION_CONFIG.phases.textDisappear.duration : 0
        }}
        className="absolute inset-0 flex flex-col items-center justify-center space-y-8 sm:space-y-12 z-10 px-4"
      >
        {mounted ? (
          <SplitText
            text="LOUPEX"
            className="text-6xl sm:text-8xl md:text-10xl lg:text-9xl font-extrabold tracking-wider
                    text-black drop-shadow-[0_0_25px_rgba(255,255,255,0.8)]"
            delay={80}
            duration={0.6}
            ease="easeOut"
            splitType="chars"
            from={{ opacity: 0, y: 50, rotateX: -90 }}
            to={{ opacity: 1, y: 0, rotateX: 0 }}
            threshold={0.1}
            rootMargin="-50px"
            textAlign="center"
            startAnimation={true}
            tag="h1"
          />
        ) : (
          <h1 className="text-6xl sm:text-8xl md:text-10xl lg:text-9xl font-extrabold tracking-wider
                    text-black drop-shadow-[0_0_25px_rgba(255,255,255,0.8)] text-center">
            LOUPEX
          </h1>
        )}

        <motion.button
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{
            scale: 1.05,
            boxShadow: "0 0 25px rgba(255,255,255,0.6)",
            backgroundColor: "#f8f8f8",
          }}
          whileTap={{
            scale: 0.95,
            y: 2,
            boxShadow: "inset 0 4px 10px rgba(0,0,0,0.25)",
            backgroundColor: "#f0f0f0",
            transition: { duration: 0.8, ease: "easeOut" }, // 👈 pression rapide
          }}
          transition={{ duration: 0.4, delay: 0.8, ease: [0.68, -0.55, 0.265, 1.55] }}        
          className="px-8 py-3 sm:px-12 sm:py-4 md:px-14 bg-white text-black rounded-full     
                    hover:bg-gray-100 transition-all duration-300 font-semibold text-lg       
                    sm:text-xl md:text-2xl shadow-lg whitespace-nowrap active:scale-95        
                    active:bg-gray-200"
          onClick={startAnimation}
        >
          Entrer dans la boutique
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {isAnimating && (
          <>
            {/* Griffes - Maintenant préchargée et prête */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center z-20"
              initial={{
                opacity: 0,
                scale: 1.1,
                clipPath: 'inset(0 0 100% 0)',
                filter: 'brightness(1.2)'
              }}
              animate={{
                opacity: [0, 1, 1, 1],
                scale: isMobile ? [1.1, 1.1, 1, 25] : [1.1, 1.1, 1, 22],
                clipPath: [
                  'inset(0 0 100% 0)',
                  'inset(0 0 0% 0)',
                  'inset(0 0 0% 0)',
                  'inset(0 0 0% 0)',
                ],
                filter: ['brightness(1.2)', 'brightness(1)', 'brightness(0.8)', 'brightness(0.3)']
              }}
              transition={{
                duration: ANIMATION_CONFIG.phases.clawReveal.duration,
                times: [0, 0.3, 0.6, 1],
                ease: ANIMATION_CONFIG.easing.power
              }}
            >
              <Image
                src="/m.png"
                alt="Griffes"
                fill
                className={`object-contain object-center transform -translate-x-4 ${
                  isMobile ? 'scale-100' : 'scale-100 md:scale-125'
                }`}
                priority
                quality={100}
                sizes="(max-width: 768px) 100vw, 100vw"
              />
            </motion.div>

            {/* Overlay noir */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 0.3 }}
              className="absolute inset-0 bg-black z-30"
            />

            {/* Logo + slogan */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 2.5,
                duration: 6,
                ease: 'easeOut',
              }}
              className="absolute inset-0 flex flex-col items-center justify-center z-40 text-center"
            >
              <Image
                src="/loupex.jpg"
                alt="LOUPEX"
                width={200}
                height={80}
                className="mb-4"
              />

              <BlurText
                text="Mode & Style"
                delay={1.4}
                animateBy="words"
                direction="bottom"
                className="text-2xl md:text-4xl font-bold text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.9)] tracking-wide"
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}