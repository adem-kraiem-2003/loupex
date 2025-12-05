'use client';
import { useState, useCallback, useRef, useEffect, memo } from "react";
import { Plus, Minus } from "lucide-react";

interface QuantitySelectorProps {
  initialQuantity?: number;
  onQuantityChange: (newQuantity: number) => void;
}

function QuantitySelector({
  initialQuantity = 1,
  onQuantityChange,
}: QuantitySelectorProps) {
  const [quantity, setQuantity] = useState(initialQuantity);
  // ✅ Ref pour tracker si c'est le premier render (évite setState pendant hydration)
  const isFirstRender = useRef(true);

  // ✅ useCallback pour éviter re-création des handlers
  const handleIncrement = useCallback(() => {
    console.log('[QuantitySelector] handleIncrement appelé, quantity actuelle:', quantity);
    setQuantity(prev => {
      const newVal = prev + 1;
      console.log('[QuantitySelector] setQuantity:', prev, '->', newVal);
      return newVal;
    });
  }, [quantity]);

  const handleDecrement = useCallback(() => {
    console.log('[QuantitySelector] handleDecrement appelé, quantity actuelle:', quantity);
    setQuantity(prev => {
      const newVal = Math.max(1, prev - 1);
      console.log('[QuantitySelector] setQuantity:', prev, '->', newVal);
      return newVal;
    });
  }, [quantity]);

  // ✅ Ne notifie le parent que lors des changements APRÈS le mount initial
  useEffect(() => {
    console.log('[QuantitySelector] useEffect déclenché, isFirstRender:', isFirstRender.current, 'quantity:', quantity);
    if (isFirstRender.current) {
      isFirstRender.current = false;
      console.log('[QuantitySelector] ⚠️ SKIP premier render - onQuantityChange NON appelé!');
      return; // Skip le premier render pour éviter setState pendant hydration
    }
    console.log('[QuantitySelector] ✅ Appel onQuantityChange avec:', quantity);
    onQuantityChange(quantity);
  }, [quantity, onQuantityChange]);

  return (
    <div className="flex items-center w-fit border border-black rounded-lg overflow-hidden">
      <button
        onClick={handleDecrement}
        className="w-12 h-12 flex items-center justify-center transition-transform hover:scale-110"
      >
        <Minus
          size={20}
          className="transition-all duration-300 hover:text-blue-500 hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.8)]"
        />
      </button>
      <span className="px-6 py-3 text-lg font-bold border-x border-black">
        {quantity}
      </span>
      <button
        onClick={handleIncrement}
        className="w-12 h-12 flex items-center justify-center transition-transform hover:scale-110"
      >
        <Plus
          size={20}
          className="transition-all duration-300 hover:text-blue-500 hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.8)]"
        />
      </button>
    </div>
  );
}

// ✅ memo pour éviter re-render si props identiques
export default memo(QuantitySelector);