'use client';

import { motion, Variants, easeOut, useAnimation } from 'framer-motion';
import { useEffect, useRef, useState, useCallback } from 'react';

type BlurTextProps = {
  text?: string;
  className?: string;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  delay?: number;
  onAnimationComplete?: () => void;
  startAnimation?: boolean; // Nouveau prop pour contrôler l'animation
};

const BlurText: React.FC<BlurTextProps> = ({
  text = '',
  className = '',
  animateBy = 'words',
  direction = 'top',
  delay = 0.15,
  onAnimationComplete,
  startAnimation = false
}) => {
  const elements = animateBy === 'words' ? text.split(' ') : text.split('');
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);
  const controls = useAnimation();

  // Observer optimisé avec cleanup
  useEffect(() => {
    if (!ref.current) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(ref.current as Element);
        }
      },
      { 
        threshold: 0.1,
        rootMargin: '50px' // Commence l'animation un peu plus tôt
      }
    );
    
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Animation déclenchée par prop ou IntersectionObserver
  useEffect(() => {
    if (startAnimation || inView) {
      controls.start('visible');
    }
  }, [startAnimation, inView, controls]);

  // Callback d'achèvement d'animation
  const handleAnimationComplete = useCallback(() => {
    onAnimationComplete?.();
  }, [onAnimationComplete]);

  const container: Variants = {
    hidden: {},
    visible: {
      transition: { 
        staggerChildren: delay,
        delayChildren: 0.05, // Délai réduit avant le début
        onComplete: handleAnimationComplete
      }
    }
  };

  const item: Variants = {
    hidden: {
      opacity: 0,
      y: direction === 'top' ? -15 : 15, // Mouvement réduit
      filter: 'blur(8px)', // Blur réduit
      scale: 0.9 // Scale moins prononcé
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      scale: 1,
      transition: { 
        duration: 0.5, // Durée réduite de 0.8s à 0.5s
        ease: easeOut,
        type: 'spring',
        stiffness: 120, // Plus rapide
        damping: 12 // Moins d'oscillations
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      className={`blur-text ${className} flex flex-wrap justify-center items-center`}
      variants={container}
      initial="hidden"
      animate={controls}
    >
      {elements.map((segment, index) => (
        <motion.span 
          key={`${segment}-${index}`} 
          variants={item} 
          className="inline-block"
          style={{
            marginLeft: animateBy === 'words' && index > 0 ? '0.25em' : '0',
            willChange: 'transform, opacity, filter'
          }}
        >
          {segment === ' ' ? '\u00A0' : segment}
        </motion.span>
      ))}
    </motion.div>
  );
};

export default BlurText;