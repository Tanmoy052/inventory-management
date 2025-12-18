import { NextResponse } from "next/server"
import { getStockCollection, getItemsCollection, getLocationsCollection } from "@/lib/db/collections"
import type { StockWithDetails } from "@/lib/db/models"

export async function GET() {
  try {
    const stockCollection = await getStockCollection()
    const itemsCollection = await getItemsCollection()
    const locationsCollection = await getLocationsCollection()

    const stockRecords = await stockCollection.find({}).toArray()

    const lowStockItems: StockWithDetails[] = []

    for (const stock of stockRecords) {
      const item = await itemsCollection.findOne({ _id: stock.itemId })
      const location = await locationsCollection.findOne({ _id: stock.locationId })

      if (item && location && stock.currentQuantity <= item.lowStockThreshold) {
        lowStockItems.push({
          ...stock,
          itemName: item.name,
          itemSku: item.sku,
          locationName: location.name,
          lowStockThreshold: item.lowStockThreshold,
          isLowStock: true,
        })
      }
    }

    return NextResponse.json(lowStockItems)
  } catch (error) {
    console.error("Error fetching low stock items:", error)
    return NextResponse.json({ error: "Failed to fetch low stock items" }, { status: 500 })
  }
}
