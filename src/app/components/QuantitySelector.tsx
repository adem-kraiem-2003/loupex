'use client';
import { useState, useCallback, memo } from "react";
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

  // ✅ useCallback pour éviter re-création des handlers
  const handleIncrement = useCallback(() => {
    setQuantity(prev => {
      const newQty = prev + 1;
      onQuantityChange(newQty);
      return newQty;
    });
  }, [onQuantityChange]);

  const handleDecrement = useCallback(() => {
    setQuantity(prev => {
      const newQty = Math.max(1, prev - 1);
      onQuantityChange(newQty);
      return newQty;
    });
  }, [onQuantityChange]);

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