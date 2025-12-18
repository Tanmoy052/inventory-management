import type { ObjectId } from "mongodb";

export interface Location {
  _id?: ObjectId;
  name: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Item {
  _id?: ObjectId;
  name: string;
  sku: string;
  description: string;
  category: string;
  lowStockThreshold: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Stock {
  _id?: ObjectId;
  itemId: ObjectId;
  locationId: ObjectId;
  currentQuantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StockWithDetails extends Stock {
  itemName: string;
  itemSku: string;
  locationName: string;
  lowStockThreshold: number;
  isLowStock: boolean;
}
