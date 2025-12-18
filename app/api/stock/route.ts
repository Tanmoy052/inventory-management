import { NextResponse } from "next/server";
import { getStockCollection } from "@/lib/db/collections";
import { ObjectId } from "mongodb";
import type { StockWithDetails } from "@/lib/db/models";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Number.parseInt(searchParams.get("page") || "1");
    const limit = Number.parseInt(searchParams.get("limit") || "10");
    const locationFilter = searchParams.get("location");
    const itemFilter = searchParams.get("item");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;
    const stockCollection = await getStockCollection();

    const matchStage: any = {};
    if (
      locationFilter &&
      ObjectId.isValid(locationFilter) &&
      locationFilter !== "all"
    ) {
      matchStage.locationId = new ObjectId(locationFilter);
    }
    if (itemFilter && ObjectId.isValid(itemFilter) && itemFilter !== "all") {
      matchStage.itemId = new ObjectId(itemFilter);
    }

    const pipeline: any[] = [
      { $match: matchStage },
      {
        $lookup: {
          from: "items",
          localField: "itemId",
          foreignField: "_id",
          as: "item",
        },
      },
      { $unwind: "$item" },
      {
        $lookup: {
          from: "locations",
          localField: "locationId",
          foreignField: "_id",
          as: "location",
        },
      },
      { $unwind: "$location" },
    ];

    if (search && search.trim().length > 0) {
      const regex = new RegExp(search.trim(), "i");
      pipeline.push({
        $match: {
          $or: [{ "item.name": regex }, { "item.sku": regex }],
        },
      });
    }

    pipeline.push(
      {
        $addFields: {
          itemName: "$item.name",
          itemSku: "$item.sku",
          locationName: "$location.name",
          lowStockThreshold: "$item.lowStockThreshold",
          isLowStock: { $lte: ["$currentQuantity", "$item.lowStockThreshold"] },
        },
      },
      {
        $facet: {
          data: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                _id: 1,
                itemId: 1,
                locationId: 1,
                currentQuantity: 1,
                createdAt: 1,
                updatedAt: 1,
                itemName: 1,
                itemSku: 1,
                locationName: 1,
                lowStockThreshold: 1,
                isLowStock: 1,
              },
            },
          ],
          totalCount: [{ $count: "count" }],
        },
      }
    );

    const result = await stockCollection.aggregate(pipeline).toArray();
    const facet = result[0] || { data: [], totalCount: [] };
    const data: StockWithDetails[] = facet.data as StockWithDetails[];
    const total = facet.totalCount.length > 0 ? facet.totalCount[0].count : 0;
    const totalPages = Math.ceil(total / limit) || 1;

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Error fetching stock:", error);
    return NextResponse.json(
      { error: "Failed to fetch stock" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { itemId, locationId, currentQuantity } = body;

    if (!itemId || !locationId || currentQuantity === undefined) {
      return NextResponse.json(
        { error: "Item ID, Location ID, and currentQuantity are required" },
        { status: 400 }
      );
    }

    if (currentQuantity < 0) {
      return NextResponse.json(
        { error: "Quantity cannot be negative" },
        { status: 400 }
      );
    }

    const stockCollection = await getStockCollection();

    // Check if stock record already exists
    const existingStock = await stockCollection.findOne({
      itemId: new ObjectId(itemId),
      locationId: new ObjectId(locationId),
    });

    if (existingStock) {
      return NextResponse.json(
        { error: "Stock record already exists for this item and location" },
        { status: 400 }
      );
    }

    const result = await stockCollection.insertOne({
      itemId: new ObjectId(itemId),
      locationId: new ObjectId(locationId),
      currentQuantity: Math.max(0, currentQuantity),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const newStock = await stockCollection.findOne({ _id: result.insertedId });
    return NextResponse.json(newStock, { status: 201 });
  } catch (error) {
    console.error("Error creating stock:", error);
    return NextResponse.json(
      { error: "Failed to create stock" },
      { status: 500 }
    );
  }
}
