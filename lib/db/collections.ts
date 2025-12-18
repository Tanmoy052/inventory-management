import clientPromise from "@/lib/mongodb"
import type { Location, Item, Stock } from "./models"

const DB_NAME = "inventory_management"

export async function getLocationsCollection() {
  const client = await clientPromise
  return client.db(DB_NAME).collection<Location>("locations")
}

export async function getItemsCollection() {
  const client = await clientPromise
  return client.db(DB_NAME).collection<Item>("items")
}

export async function getStockCollection() {
  const client = await clientPromise
  return client.db(DB_NAME).collection<Stock>("stock")
}
