'use client';

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { motion, Variants, useAnimation, easeOut } from 'framer-motion';

export interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  ease?: string | ((t: number) => number);
  splitType?: 'chars' | 'words' | 'lines' | 'words, chars';
  from?: {
    opacity?: number;
    y?: number;
    x?: number;
    rotateX?: number;
    rotateY?: number;
    scale?: number;
  };
  to?: {
    opacity?: number;
    y?: number;
    x?: number;
    rotateX?: number;
    rotateY?: number;
    scale?: number;
  };
  threshold?: number;
  rootMargin?: string;
  tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
  textAlign?: React.CSSProperties['textAlign'];
  onLetterAnimationComplete?: () => void;
  startAnimation?: boolean;
}

const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  delay = 100,
  duration = 0.6,
  ease = 'easeOut',
  splitType = 'chars',
  from = { opacity: 0, y: 40 },
  to = { opacity: 1, y: 0 },
  threshold = 0.1,
  rootMargin = '-100px',
  tag = 'h1',
  textAlign = 'center',
  onLetterAnimationComplete,
  startAnimation = false
}) => {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const controls = useAnimation();

  // Diviser le texte en segments
  const segments = useMemo(() => {
    if (splitType === 'chars') {
      return text.split('');
    } else if (splitType === 'words') {
      return text.split(' ');
    } else if (splitType === 'words, chars') {
      return text.split(' ').flatMap((word, idx, arr) => [
        ...word.split(''),
        idx < arr.length - 1 ? ' ' : null
      ]).filter(Boolean) as string[];
    }
    return text.split('');
  }, [text, splitType]);

  // Observer pour la détection d'intersection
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
        threshold: threshold,
        rootMargin: rootMargin
      }
    );

    observer.observe(ref.current);
    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  // Déclencher l'animation
  useEffect(() => {
    if (startAnimation || inView) {
      controls.start('visible');
    }
  }, [startAnimation, inView, controls]);

  // Callback d'achèvement
  const handleAnimationComplete = useCallback(() => {
    onLetterAnimationComplete?.();
  }, [onLetterAnimationComplete]);

  // Mapper l'ease string vers une fonction Framer Motion
  const getFramerEase = (easeValue: string | ((t: number) => number)): any => {
    if (typeof easeValue === 'function') return easeValue;
    
    const easeMap: Record<string, any> = {
      'power3.out': 'easeOut',
      'easeOut': 'easeOut',
      'easeIn': 'easeIn',
      'easeInOut': 'easeInOut',
      'circOut': 'circOut',
      'circIn': 'circIn',
      'backOut': 'backOut',
      'backIn': 'backIn',
      'linear': 'linear'
    };
    
    return easeMap[easeValue] || 'easeOut';
  };

  // Variants pour le conteneur
  const container: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: delay / 1000,
        delayChildren: 0,
        onComplete: handleAnimationComplete
      }
    }
  };

  // Variants pour chaque lettre/mot
  const item: Variants = {
    hidden: {
      opacity: from.opacity ?? 0,
      y: from.y ?? 0,
      x: from.x ?? 0,
      rotateX: from.rotateX ?? 0,
      rotateY: from.rotateY ?? 0,
      scale: from.scale ?? 1,
      transformPerspective: 1200
    },
    visible: {
      opacity: to.opacity ?? 1,
      y: to.y ?? 0,
      x: to.x ?? 0,
      rotateX: to.rotateX ?? 0,
      rotateY: to.rotateY ?? 0,
      scale: to.scale ?? 1,
      transition: {
        duration,
        ease: getFramerEase(ease),
        type: 'tween'
      }
    }
  };

  const containerStyle: React.CSSProperties = {
    textAlign,
    wordWrap: 'break-word',
    willChange: 'transform, opacity',
    perspective: '1200px'
  };

  const classes = `split-parent inline-block whitespace-normal ${className}`;

  const renderTag = () => {
    const content = (
      <motion.div
        ref={ref as any}
        style={containerStyle}
        className={classes}
        variants={container}
        initial="hidden"
        animate={controls}
      >
        {segments.map((segment, index) => (
          <motion.span
            key={`${segment}-${index}`}
            variants={item}
            className="inline-block"
            style={{
              marginRight: splitType === 'words' && segment !== ' ' ? '0.1em' : '0',
              willChange: 'transform, opacity',
              transformStyle: 'preserve-3d'
            }}
          >
            {segment === ' ' ? '\u00A0' : segment}
          </motion.span>
        ))}
      </motion.div>
    );

    switch (tag) {
      case 'h1':
        return <h1 className="inline-block">{content}</h1>;
      case 'h2':
        return <h2 className="inline-block">{content}</h2>;
      case 'h3':
        return <h3 className="inline-block">{content}</h3>;
      case 'h4':
        return <h4 className="inline-block">{content}</h4>;
      case 'h5':
        return <h5 className="inline-block">{content}</h5>;
      case 'h6':
        return <h6 className="inline-block">{content}</h6>;
      case 'p':
        return <p className="inline-block">{content}</p>;
      case 'span':
        return <span className="inline-block">{content}</span>;
      default:
        return content;
    }
  };

  return renderTag();
};

export default SplitText;
