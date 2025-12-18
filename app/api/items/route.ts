import { NextResponse } from "next/server"
import { getItemsCollection } from "@/lib/db/collections"

export async function GET() {
  try {
    const collection = await getItemsCollection()
    const items = await collection.find({}).sort({ name: 1 }).toArray()
    return NextResponse.json(items)
  } catch (error) {
    console.error("Error fetching items:", error)
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, sku, description, category, lowStockThreshold } = body

    if (!name || !sku) {
      return NextResponse.json({ error: "Name and SKU are required" }, { status: 400 })
    }

    const collection = await getItemsCollection()

    // Check if SKU already exists
    const existingItem = await collection.findOne({ sku })
    if (existingItem) {
      return NextResponse.json({ error: "SKU already exists" }, { status: 400 })
    }

    const result = await collection.insertOne({
      name,
      sku,
      description: description || "",
      category: category || "Uncategorized",
      lowStockThreshold: lowStockThreshold || 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const newItem = await collection.findOne({ _id: result.insertedId })
    return NextResponse.json(newItem, { status: 201 })
  } catch (error) {
    console.error("Error creating item:", error)
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 })
  }
}
