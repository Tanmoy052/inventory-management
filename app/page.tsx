"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StockDialog } from "@/components/stock-dialog";
import { StockQuantityControls } from "@/components/stock-quantity-controls";
import { NavMenu } from "@/components/nav-menu";
import type { StockWithDetails, Location, Item } from "@/lib/db/models";
import {
  Trash2,
  AlertCircle,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function DashboardPage() {
  const [stock, setStock] = useState<StockWithDetails[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [itemFilter, setItemFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [lowStockDialogOpen, setLowStockDialogOpen] = useState(false);
  const [lowStockItems, setLowStockItems] = useState<StockWithDetails[]>([]);
  const [isCheckingLowStock, setIsCheckingLowStock] = useState(false);

  const fetchStock = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });

      if (locationFilter !== "all") params.append("location", locationFilter);
      if (itemFilter !== "all") params.append("item", itemFilter);
      if (search) params.append("search", search);

      const response = await fetch(`/api/stock?${params}`);
      const data = await response.json();

      setStock(data.data || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    } catch (error) {
      console.error("Error fetching stock:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch("/api/locations");
      const data = await response.json();
      setLocations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  };

  const fetchItems = async () => {
    try {
      const response = await fetch("/api/items");
      const data = await response.json();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchItems();
  }, []);

  useEffect(() => {
    fetchStock();
  }, [page, locationFilter, itemFilter, search]);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/stock/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        alert("Failed to delete stock");
        return;
      }

      fetchStock();
    } catch (error) {
      console.error("Error deleting stock:", error);
    }
  };

  const handleCheckLowStock = async () => {
    setIsCheckingLowStock(true);
    try {
      const response = await fetch("/api/stock/check-low-stock", {
        method: "POST",
      });

      if (!response.ok) {
        alert("Failed to check low stock");
        return;
      }

      const data = await response.json();
      setLowStockItems(data.lowStockItems || []);
      setLowStockDialogOpen(true);

      if (data.alertData && data.alertData.length > 0) {
        console.log("[v0] Email alerts would be sent for:", data.alertData);
      }
    } catch (error) {
      console.error("Error checking low stock:", error);
    } finally {
      setIsCheckingLowStock(false);
    }
  };

  if (isLoading && page === 1) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading stock...</p>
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
              Track and manage your inventory
            </p>
          </div>
          <NavMenu />
        </div>
      </header>

      <main className="container mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Stock Dashboard</h2>
            <p className="text-muted-foreground">
              {total} total stock record{total !== 1 ? "s" : ""} across all
              locations
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleCheckLowStock}
              disabled={isCheckingLowStock}
              variant="outline"
            >
              <Bell className="mr-2 h-4 w-4" />
              {isCheckingLowStock ? "Checking..." : "Check Low Stock"}
            </Button>
            <StockDialog onSave={fetchStock} />
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by item name or SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={locationFilter}
            onValueChange={(value) => {
              setLocationFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {locations.map((location) => (
                <SelectItem
                  key={location._id?.toString()}
                  value={location._id?.toString() || ""}
                >
                  {location.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={itemFilter}
            onValueChange={(value) => {
              setItemFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by item" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Items</SelectItem>
              {items.map((item) => (
                <SelectItem
                  key={item._id?.toString()}
                  value={item._id?.toString() || ""}
                >
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Controls</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stock.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-muted-foreground"
                  >
                    No stock records found. Adjust filters or add your first
                    stock record.
                  </TableCell>
                </TableRow>
              ) : (
                stock.map((item) => (
                  <TableRow
                    key={item._id?.toString()}
                    className={item.isLowStock ? "bg-destructive/5" : ""}
                  >
                    <TableCell className="font-medium">
                      {item.itemName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.itemSku}</Badge>
                    </TableCell>
                    <TableCell>{item.locationName}</TableCell>
                    <TableCell>
                      <span className="text-lg font-semibold">
                        {item.currentQuantity}
                      </span>
                    </TableCell>
                    <TableCell>
                      {item.isLowStock ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Low Stock
                        </Badge>
                      ) : (
                        <Badge variant="secondary">In Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <StockQuantityControls
                        stockId={item._id?.toString() || ""}
                        currentQuantity={item.currentQuantity}
                        onUpdate={fetchStock}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Delete Stock Record
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this stock record?
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleDelete(item._id?.toString() || "")
                              }
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Dialog open={lowStockDialogOpen} onOpenChange={setLowStockDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Low Stock Alert
            </DialogTitle>
            <DialogDescription>
              {lowStockItems.length === 0
                ? "No low stock items found. All inventory levels are healthy!"
                : `Found ${lowStockItems.length} item(s) below minimum stock levels. Email alerts have been generated.`}
            </DialogDescription>
          </DialogHeader>

          {lowStockItems.length > 0 && (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Location</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Current Qty</TableHead>
                    <TableHead>Minimum Required</TableHead>
                    <TableHead>Shortage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowStockItems.map((item) => (
                    <TableRow key={item._id?.toString()}>
                      <TableCell className="font-medium">
                        {item.locationName}
                      </TableCell>
                      <TableCell>
                        {item.itemName}
                        <Badge variant="outline" className="ml-2">
                          {item.itemSku}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-destructive">
                          {item.currentQuantity}
                        </span>
                      </TableCell>
                      <TableCell>{item.lowStockThreshold}</TableCell>
                      <TableCell>
                        <Badge variant="destructive">
                          {item.lowStockThreshold - item.currentQuantity} units
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
