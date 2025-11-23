'use client';

import { useState, useRef, useEffect, memo, useCallback, useMemo } from 'react';

export interface AnimatedListItemProps {
  item: any;
  onRemove: (id: string) => void;
  index: number;
  children: React.ReactNode;
}

export const AnimatedListItem = memo(({ 
  item, 
  onRemove, 
  index, 
  children 
}: AnimatedListItemProps) => {
  const [isRemoving, setIsRemoving] = useState(false);
  const [isEntering, setIsEntering] = useState(true);
  const elementRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (elementRef.current) {
      setHeight(elementRef.current.scrollHeight);
    }
    
    const timer = setTimeout(() => {
      setIsEntering(false);
    }, 50 + index * 50);

    return () => clearTimeout(timer);
  }, [index]);

  const handleRemove = useCallback((id: string) => {
    setIsRemoving(true);
    onRemove(id);
  }, [onRemove]);

  const animationStyle = useMemo(() => {
    if (isRemoving) {
      return {
        opacity: 0,
        transform: 'translateX(-120%) scale(0.8)',
        maxHeight: '0px',
        marginBottom: '0px',
        paddingTop: '0px',
        paddingBottom: '0px',
      };
    }
    
    if (isEntering) {
      return {
        opacity: 0,
        transform: 'translateX(50px) scale(0.95)',
        maxHeight: `${height}px`,
      };
    }
    
    return {
      opacity: 1,
      transform: 'translateX(0) scale(1)',
      maxHeight: `${height}px`,
    };
  }, [isRemoving, isEntering, height]);

  return (
    <div
      ref={elementRef}
      className="transition-all duration-450 ease-out overflow-hidden"
      style={{
        ...animationStyle,
        transitionProperty: 'opacity, transform, max-height, margin, padding',
        transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <div className={`transition-all duration-300 ${isRemoving ? 'blur-sm' : 'blur-0'}`}>
        {children}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.index === nextProps.index
  );
});

AnimatedListItem.displayName = 'AnimatedListItem';

export default AnimatedListItem;