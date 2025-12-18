"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";

interface StockQuantityControlsProps {
  stockId: string;
  currentQuantity: number;
  onUpdate: () => void;
}

export function StockQuantityControls({
  stockId,
  currentQuantity,
  onUpdate,
}: StockQuantityControlsProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdate = async (operation: "add" | "subtract") => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/stock/${stockId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: 1, operation }),
      });

      if (!response.ok) {
        throw new Error("Failed to update stock");
      }

      onUpdate();
    } catch (error) {
      console.error("Error updating stock:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleUpdate("subtract")}
        disabled={isLoading || currentQuantity === 0}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleUpdate("add")}
        disabled={isLoading}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
