import { NextResponse } from "next/server"
import { getStockCollection } from "@/lib/db/collections"
import { ObjectId } from "mongodb"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { quantity, operation } = body

    const collection = await getStockCollection()
    
    // Use aggregation pipeline for atomic updates
    let updatePipeline: any[] = []

    if (operation === "add") {
      updatePipeline = [
        {
          $set: {
            currentQuantity: { $add: ["$currentQuantity", quantity] },
            updatedAt: new Date(),
          },
        },
      ]
    } else if (operation === "subtract") {
      updatePipeline = [
        {
          $set: {
            currentQuantity: { 
              $max: [0, { $subtract: ["$currentQuantity", quantity] }] 
            },
            updatedAt: new Date(),
          },
        },
      ]
    } else {
      // Direct set
      updatePipeline = [
        {
          $set: {
            currentQuantity: Math.max(0, quantity),
            updatedAt: new Date(),
          },
        },
      ]
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      updatePipeline,
      { returnDocument: "after" },
    )

    if (!result) {
      return NextResponse.json({ error: "Stock not found" }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error updating stock:", error)
    return NextResponse.json({ error: "Failed to update stock" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const collection = await getStockCollection()
    const result = await collection.deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Stock not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting stock:", error)
    return NextResponse.json({ error: "Failed to delete stock" }, { status: 500 })
  }
}
