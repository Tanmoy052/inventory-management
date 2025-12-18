import { NextResponse } from "next/server"
import { getStockCollection, getItemsCollection, getLocationsCollection } from "@/lib/db/collections"
import type { StockWithDetails } from "@/lib/db/models"

export async function POST() {
  try {
    const stockCollection = await getStockCollection()
    const itemsCollection = await getItemsCollection()
    const locationsCollection = await getLocationsCollection()

    // Get all stock records
    const stockRecords = await stockCollection.find({}).toArray()

    const lowStockItems: StockWithDetails[] = []

    // Check each stock record against its item's threshold
    for (const stock of stockRecords) {
      const item = await itemsCollection.findOne({ _id: stock.itemId })
      const location = await locationsCollection.findOne({ _id: stock.locationId })

      if (item && location) {
        const isLowStock = stock.currentQuantity <= item.lowStockThreshold

        if (isLowStock) {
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
    }

    const alertData = lowStockItems.map((item) => ({
      location: item.locationName,
      itemName: item.itemName,
      sku: item.itemSku,
      currentQuantity: item.currentQuantity,
      minimumRequired: item.lowStockThreshold,
      alertMessage: `Low stock alert: ${item.itemName} at ${item.locationName} has ${item.currentQuantity} units (minimum: ${item.lowStockThreshold})`,
    }))

    console.log("[v0] Low stock alert generated:", alertData)

    return NextResponse.json({
      success: true,
      message: `Found ${lowStockItems.length} low stock item(s)`,
      lowStockItems,
      alertData,
    })
  } catch (error) {
    console.error("Error checking low stock:", error)
    return NextResponse.json({ error: "Failed to check low stock" }, { status: 500 })
  }
}
