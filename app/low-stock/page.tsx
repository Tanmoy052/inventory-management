"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NavMenu } from "@/components/nav-menu";
import { StockQuantityControls } from "@/components/stock-quantity-controls";
import type { StockWithDetails } from "@/lib/db/models";
import { AlertCircle, Package, TrendingDown } from "lucide-react";

export default function LowStockPage() {
  const [lowStock, setLowStock] = useState<StockWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLowStock = async () => {
    try {
      const response = await fetch("/api/stock/low-stock");
      const data = await response.json();
      setLowStock(data);
    } catch (error) {
      console.error("Error fetching low stock:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLowStock();
  }, []);

  const totalLowStockItems = lowStock.length;
  const criticalItems = lowStock.filter(
    (item) => item.currentQuantity === 0
  ).length;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading low stock alerts...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between py-4">
          <div>
            <h1 className="text-2xl font-bold">Inventory Management</h1>
            <p className="text-sm text-muted-foreground">
              Monitor low stock alerts
            </p>
          </div>
          <NavMenu />
        </div>
      </header>

      <main className="container mx-auto py-8">
        <div className="mb-6">
          <h2 className="text-3xl font-bold">Low Stock Alerts</h2>
          <p className="text-muted-foreground">
            Items that need immediate attention
          </p>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Low Stock Items
              </CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalLowStockItems}</div>
              <p className="text-xs text-muted-foreground">
                Items below threshold
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Critical Items
              </CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                {criticalItems}
              </div>
              <p className="text-xs text-muted-foreground">Out of stock</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Action Required
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {lowStock.filter((item) => item.currentQuantity < 5).length}
              </div>
              <p className="text-xs text-muted-foreground">Very low stock</p>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Current Quantity</TableHead>
                <TableHead>Threshold</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Quick Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lowStock.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-muted-foreground"
                  >
                    No low stock items. All stock levels are healthy!
                  </TableCell>
                </TableRow>
              ) : (
                lowStock.map((item) => (
                  <TableRow
                    key={item._id?.toString()}
                    className={
                      item.currentQuantity === 0 ? "bg-destructive/5" : ""
                    }
                  >
                    <TableCell className="font-medium">
                      {item.itemName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.itemSku}</Badge>
                    </TableCell>
                    <TableCell>{item.locationName}</TableCell>
                    <TableCell>
                      <span
                        className={`text-lg font-semibold ${
                          item.currentQuantity === 0
                            ? "text-destructive"
                            : item.currentQuantity < 5
                            ? "text-orange-600"
                            : ""
                        }`}
                      >
                        {item.currentQuantity}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.lowStockThreshold}
                    </TableCell>
                    <TableCell>
                      {item.currentQuantity === 0 ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Out of Stock
                        </Badge>
                      ) : item.currentQuantity < 5 ? (
                        <Badge
                          variant="destructive"
                          className="gap-1 bg-orange-600"
                        >
                          <AlertCircle className="h-3 w-3" />
                          Critical
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Low Stock
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <StockQuantityControls
                        stockId={item._id?.toString() || ""}
                        currentQuantity={item.currentQuantity}
                        onUpdate={fetchLowStock}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
}
