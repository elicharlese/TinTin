import { NextRequest, NextResponse } from "next/server"

// In-memory data store (in production, use a real database)
const userDataStore = new Map<string, any>()

// Get user data
export async function GET(request: NextRequest) {
  try {
    const walletAddress = request.headers.get("x-wallet-address")
    
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userData = userDataStore.get(walletAddress) || {
      transactions: [],
      accounts: [],
      cryptoWallets: [],
      cryptoAssets: [],
      budgets: [],
      goals: [],
      recurringTransactions: [],
    }

    return NextResponse.json(userData, { status: 200 })
  } catch (error) {
    console.error("Get user data error:", error)
    return NextResponse.json(
      { error: "Failed to fetch user data" },
      { status: 500 }
    )
  }
}

// Save user data
export async function POST(request: NextRequest) {
  try {
    const walletAddress = request.headers.get("x-wallet-address")
    
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const data = await request.json()
    
    // Merge with existing data
    const existingData = userDataStore.get(walletAddress) || {}
    const updatedData = { ...existingData, ...data }
    
    userDataStore.set(walletAddress, updatedData)

    return NextResponse.json(
      { message: "Data saved successfully", data: updatedData },
      { status: 200 }
    )
  } catch (error) {
    console.error("Save user data error:", error)
    return NextResponse.json(
      { error: "Failed to save user data" },
      { status: 500 }
    )
  }
}

// Update specific data type
export async function PATCH(request: NextRequest) {
  try {
    const walletAddress = request.headers.get("x-wallet-address")
    
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { dataType, data } = await request.json()
    
    if (!dataType) {
      return NextResponse.json(
        { error: "Missing dataType" },
        { status: 400 }
      )
    }

    const existingData = userDataStore.get(walletAddress) || {}
    existingData[dataType] = data
    
    userDataStore.set(walletAddress, existingData)

    return NextResponse.json(
      { message: "Data updated successfully", data: existingData[dataType] },
      { status: 200 }
    )
  } catch (error) {
    console.error("Update user data error:", error)
    return NextResponse.json(
      { error: "Failed to update user data" },
      { status: 500 }
    )
  }
}

// Delete user data
export async function DELETE(request: NextRequest) {
  try {
    const walletAddress = request.headers.get("x-wallet-address")
    
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    userDataStore.delete(walletAddress)

    return NextResponse.json(
      { message: "Data deleted successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Delete user data error:", error)
    return NextResponse.json(
      { error: "Failed to delete user data" },
      { status: 500 }
    )
  }
}
