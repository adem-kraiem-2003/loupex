'use client';
import { useState } from "react";
import { Plus, Minus } from "lucide-react";

interface QuantitySelectorProps {
  initialQuantity?: number;
  onQuantityChange: (newQuantity: number) => void;
}

export default function QuantitySelector({
  initialQuantity = 1,
  onQuantityChange,
}: QuantitySelectorProps) {
  const [quantity, setQuantity] = useState(initialQuantity);

  const handleIncrement = () => {
    const newQuantity = quantity + 1;
    setQuantity(newQuantity);
    onQuantityChange(newQuantity);
  };

  const handleDecrement = () => {
    const newQuantity = Math.max(1, quantity - 1);
    setQuantity(newQuantity);
    onQuantityChange(newQuantity);
  };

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
