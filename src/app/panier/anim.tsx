'use client';

import { useState, useRef, useEffect, memo, useCallback, useMemo } from 'react';
import CartListItem from '@/app/components/cart/CartListItem';

interface CartItem {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
}

interface CartListItemAnimatedProps {
  item: CartItem;
  index: number;
  onRemove: (id: string, size?: string, color?: string, image?: string) => void;
  onUpdateQuantity: (id: string, quantity: number, size?: string, color?: string, image?: string) => void;
}

const CartListItemAnimated = memo(({ 
  item, 
  index, 
  onRemove, 
  onUpdateQuantity 
}: CartListItemAnimatedProps) => {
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

  const handleRemove = useCallback((id: string, size?: string, color?: string, image?: string) => {
    setIsRemoving(true);
    
    // Attendre la fin de l'animation avant de supprimer
    setTimeout(() => {
      onRemove(id, size, color, image);
    }, 450);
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
        <CartListItem
          id={item.id}
          title={item.title}
          price={item.price}
          imageUrl={item.imageUrl}
          quantity={item.quantity}
          size={item.size}
          color={item.color}
          image={item.image}
          onRemove={handleRemove}
          onUpdateQuantity={onUpdateQuantity}
        />
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Comparaison personnalisée pour éviter les re-renders inutiles
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.quantity === nextProps.item.quantity &&
    prevProps.item.size === nextProps.item.size &&
    prevProps.item.color === nextProps.item.color &&
    prevProps.item.image === nextProps.item.image &&
    prevProps.index === nextProps.index
  );
});

CartListItemAnimated.displayName = 'CartListItemAnimated';

export default CartListItemAnimated;