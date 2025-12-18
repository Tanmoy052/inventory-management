import { NextResponse } from "next/server"
import { getItemsCollection, getStockCollection } from "@/lib/db/collections"
import { ObjectId } from "mongodb"

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, sku, description, category, lowStockThreshold } = body

    if (!name || !sku) {
      return NextResponse.json({ error: "Name and SKU are required" }, { status: 400 })
    }

    const collection = await getItemsCollection()

    // Check if SKU already exists for another item
    const existingItem = await collection.findOne({
      sku,
      _id: { $ne: new ObjectId(id) },
    })
    if (existingItem) {
      return NextResponse.json({ error: "SKU already exists" }, { status: 400 })
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          name,
          sku,
          description: description || "",
          category: category || "Uncategorized",
          lowStockThreshold: lowStockThreshold || 10,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    )

    if (!result) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error updating item:", error)
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Check if item has stock
    const stockCollection = await getStockCollection()
    const hasStock = await stockCollection.findOne({
      itemId: new ObjectId(id),
    })

    if (hasStock) {
      return NextResponse.json({ error: "Cannot delete item with existing stock" }, { status: 400 })
    }

    const collection = await getItemsCollection()
    const result = await collection.deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting item:", error)
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 })
  }
}
