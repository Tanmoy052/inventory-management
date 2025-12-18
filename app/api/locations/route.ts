import { NextResponse } from "next/server"
import { getLocationsCollection } from "@/lib/db/collections"

export async function GET() {
  try {
    const collection = await getLocationsCollection()
    const locations = await collection.find({}).sort({ name: 1 }).toArray()
    return NextResponse.json(locations)
  } catch (error) {
    console.error("Error fetching locations:", error)
    return NextResponse.json({ error: "Failed to fetch locations" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, address } = body

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const collection = await getLocationsCollection()
    const result = await collection.insertOne({
      name,
      address: address || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const newLocation = await collection.findOne({ _id: result.insertedId })
    return NextResponse.json(newLocation, { status: 201 })
  } catch (error) {
    console.error("Error creating location:", error)
    return NextResponse.json({ error: "Failed to create location" }, { status: 500 })
  }
}
