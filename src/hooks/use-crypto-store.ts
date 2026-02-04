"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { toast } from "@/components/ui/use-toast"
import { useAuth } from "@/hooks/use-auth"

// CoinGecko API configuration
const COINGECKO_API_BASE = "https://api.coingecko.com/api/v3"
const COINGECKO_PRO_API_BASE = "https://pro-api.coingecko.com/api/v3" // For higher rate limits if available

// Rate limiting: CoinGecko free tier allows 10-50 calls per minute
const API_RATE_LIMIT_DELAY = 6000 // 6 seconds between calls
let lastApiCall = 0

// API helper functions with rate limiting and error handling
const fetchCryptoPrices = async (coinIds: string[]): Promise<Record<string, any> | null> => {
  try {
    // Rate limiting
    const now = Date.now()
    const timeSinceLastCall = now - lastApiCall
    if (timeSinceLastCall < API_RATE_LIMIT_DELAY) {
      await new Promise(resolve => setTimeout(resolve, API_RATE_LIMIT_DELAY - timeSinceLastCall))
    }
    lastApiCall = Date.now()

    const ids = coinIds.join(',')
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=250&page=1&sparkline=false&price_change_percentage=24h%2C7d`,
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    )

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.')
      } else if (response.status === 404) {
        throw new Error('Some cryptocurrencies not found.')
      } else {
        throw new Error(`API error: ${response.status} ${response.statusText}`)
      }
    }

    const data = await response.json()

    if (!Array.isArray(data)) {
      throw new Error('Invalid API response format')
    }

    return data.reduce((acc: Record<string, any>, coin: any) => {
      acc[coin.id] = coin
      return acc
    }, {})
  } catch (error) {
    console.error('Failed to fetch crypto prices from CoinGecko:', error)

    // Show user-friendly error toast
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch crypto prices'
    toast({
      variant: "destructive",
      title: "Price Update Failed",
      description: errorMessage,
    })

    return null
  }
}

const getCoinGeckoId = (symbol: string): string => {
  const symbolToId: Record<string, string> = {
    'btc': 'bitcoin',
    'eth': 'ethereum',
    'sol': 'solana',
    'link': 'chainlink',
    'uni': 'uniswap',
    'aave': 'aave',
    'matic': 'matic-network',
    'avax': 'avalanche-2',
    'bnb': 'binancecoin',
    'ada': 'cardano',
    'dot': 'polkadot',
    'doge': 'dogecoin',
    'shib': 'shiba-inu',
  }

  return symbolToId[symbol.toLowerCase()] || symbol.toLowerCase()
}

export type NetworkType = "ethereum" | "bitcoin" | "polygon" | "solana" | "avalanche" | "binance" | "other"
export type WalletType = "hot" | "cold" | "exchange" | "defi" | "other"
export type MarketType = "defi" | "cefi"

export interface CryptoAsset {
  id: string
  name: string
  symbol: string
  marketType: MarketType
  amount: number
  usdValue: number
  priceUsd: number
  protocol?: string
  network: NetworkType
  walletId: string
  lastUpdated: string
  marketData?: {
    change24h: number
    change7d: number
    high24h: number
    low24h: number
    marketCap: number
    volume24h: number
  }
  notes?: string
  isStaked?: boolean
  stakingApy?: number
  isLocked?: boolean
  unlockDate?: string
}

export interface CryptoWallet {
  id: string
  name: string
  type: WalletType
  address?: string
  network?: NetworkType
  exchange?: string
  balance: number
  lastUpdated: string
  isHidden?: boolean
  color?: string
  icon?: string
  notes?: string
}

export interface TokenPrice {
  id: string
  symbol: string
  name: string
  priceUsd: number
  change24h: number
  change7d: number
  lastUpdated: string
}

export interface CryptoTransaction {
  id: string
  type: "swap" | "buy" | "sell" | "transfer" | "deposit" | "withdraw"
  fromAsset?: string
  toAsset?: string
  fromAmount?: number
  toAmount?: number
  price: number
  fee?: number
  feeAsset?: string
  walletId: string
  timestamp: string
  txHash?: string
  status: "pending" | "completed" | "failed"
  notes?: string
}

interface CryptoStore {
  userId: string | null
  wallets: CryptoWallet[]
  assets: CryptoAsset[]
  tokenPrices: TokenPrice[]
  transactions: CryptoTransaction[]
  isLoading: boolean
  error: string | null
  version: number
  lastPriceUpdate: string | null

  // User management
  setUserId: (userId: string) => void

  // Wallet actions
  addWallet: (wallet: Omit<CryptoWallet, "id" | "balance" | "lastUpdated">) => string
  updateWallet: (id: string, wallet: Partial<Omit<CryptoWallet, "id" | "lastUpdated">>) => boolean
  deleteWallet: (id: string) => boolean

  // Asset actions
  addAsset: (asset: Omit<CryptoAsset, "id" | "usdValue" | "lastUpdated">) => string
  updateAsset: (id: string, asset: Partial<Omit<CryptoAsset, "id" | "lastUpdated">>) => boolean
  deleteAsset: (id: string) => boolean
  updateAssetPrices: () => Promise<void>

  // Transaction actions
  addTransaction: (transaction: Omit<CryptoTransaction, "id" | "timestamp">) => string
  executeSwap: (fromAssetId: string, toAssetSymbol: string, fromAmount: number, walletId: string) => Promise<boolean>

  // Import/Export
  importCryptoData: (data: string) => boolean
  exportCryptoData: () => string
  resetCryptoData: () => boolean
}

const CRYPTO_STORE_VERSION = 2

const createZeroMarketData = (): NonNullable<CryptoAsset["marketData"]> => ({
  change24h: 0,
  change7d: 0,
  high24h: 0,
  low24h: 0,
  marketCap: 0,
  volume24h: 0,
})

// Empty defaults - all data is user-generated
const createDefaultWallets = (): CryptoWallet[] => [
  {
    id: "demo-exchange-wallet",
    name: "Binance Exchange",
    type: "exchange",
    exchange: "Binance",
    balance: 26300, // Sum of CeFi assets
    lastUpdated: new Date().toISOString(),
    color: "#f59e0b",
    notes: "Centralized exchange wallet",
  },
  {
    id: "demo-defi-wallet",
    name: "MetaMask DeFi",
    type: "defi",
    network: "ethereum",
    balance: 2275, // Sum of DeFi assets
    lastUpdated: new Date().toISOString(),
    color: "#3b82f6",
    notes: "DeFi protocol wallet",
  },
]
const createDefaultAssets = (): CryptoAsset[] => [
  // Sample CeFi assets
  {
    id: "demo-btc-cefi",
    name: "Bitcoin",
    symbol: "BTC",
    marketType: "cefi",
    amount: 0.5,
    usdValue: 21500,
    priceUsd: 43000,
    network: "bitcoin",
    walletId: "demo-exchange-wallet",
    lastUpdated: new Date().toISOString(),
    marketData: {
      change24h: 2.5,
      change7d: -1.2,
      high24h: 44000,
      low24h: 42000,
      marketCap: 840000000000,
      volume24h: 28000000000,
    },
  },
  {
    id: "demo-eth-cefi",
    name: "Ethereum",
    symbol: "ETH",
    marketType: "cefi",
    amount: 2.0,
    usdValue: 4800,
    priceUsd: 2400,
    network: "ethereum",
    walletId: "demo-exchange-wallet",
    lastUpdated: new Date().toISOString(),
    marketData: {
      change24h: 3.1,
      change7d: 5.2,
      high24h: 2500,
      low24h: 2300,
      marketCap: 288000000000,
      volume24h: 15000000000,
    },
  },
  // Sample DeFi assets
  {
    id: "demo-uni-defi",
    name: "Uniswap",
    symbol: "UNI",
    marketType: "defi",
    amount: 100,
    usdValue: 650,
    priceUsd: 6.50,
    network: "ethereum",
    walletId: "demo-defi-wallet",
    protocol: "Uniswap V3",
    lastUpdated: new Date().toISOString(),
    marketData: {
      change24h: -1.8,
      change7d: 8.4,
      high24h: 6.80,
      low24h: 6.20,
      marketCap: 3900000000,
      volume24h: 120000000,
    },
  },
  {
    id: "demo-aave-defi",
    name: "Aave",
    symbol: "AAVE",
    marketType: "defi",
    amount: 25,
    usdValue: 1625,
    priceUsd: 65.00,
    network: "ethereum",
    walletId: "demo-defi-wallet",
    protocol: "Aave V3",
    isStaked: true,
    stakingApy: 4.2,
    lastUpdated: new Date().toISOString(),
    marketData: {
      change24h: 1.2,
      change7d: -2.1,
      high24h: 66.50,
      low24h: 63.80,
      marketCap: 950000000,
      volume24h: 45000000,
    },
  },
]
const createDefaultTokenPrices = (): TokenPrice[] => [
  {
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    priceUsd: 43000,
    change24h: 2.5,
    change7d: -1.2,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    priceUsd: 2400,
    change24h: 3.1,
    change7d: 5.2,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "uniswap",
    symbol: "UNI",
    name: "Uniswap",
    priceUsd: 6.50,
    change24h: -1.8,
    change7d: 8.4,
    lastUpdated: new Date().toISOString(),
  },
  {
    id: "aave",
    symbol: "AAVE",
    name: "Aave",
    priceUsd: 65.00,
    change24h: 1.2,
    change7d: -2.1,
    lastUpdated: new Date().toISOString(),
  },
]

export const useCryptoStore = create<CryptoStore>()(
  persist(
    (set, get) => ({
      userId: null,
      wallets: [],
      assets: [],
      tokenPrices: [],
      transactions: [],
      isLoading: false,
      error: null,
      version: CRYPTO_STORE_VERSION,
      lastPriceUpdate: null,

      setUserId: (userId: string) => {
        set({ userId })
      },

      // Wallet actions
      addWallet: (wallet) => {
        try {
          const id = crypto.randomUUID()
          const now = new Date().toISOString()

          set((state) => ({
            wallets: [
              ...state.wallets,
              {
                ...wallet,
                id,
                balance: 0,
                lastUpdated: now,
              },
            ],
          }))

          toast({
            title: "Wallet added",
            description: "Wallet has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add wallet" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add wallet",
          })
          return ""
        }
      },

      updateWallet: (id, wallet) => {
        try {
          const now = new Date().toISOString()

          set((state) => ({
            wallets: state.wallets.map((w) =>
              w.id === id
                ? {
                    ...w,
                    ...wallet,
                    lastUpdated: now,
                    // Recalculate balance if not explicitly provided
                    balance:
                      wallet.balance !== undefined
                        ? wallet.balance
                        : state.assets
                            .filter((asset) => asset.walletId === id)
                            .reduce((sum, asset) => sum + asset.usdValue, 0),
                  }
                : w,
            ),
          }))

          toast({
            title: "Wallet updated",
            description: "Wallet has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update wallet" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update wallet",
          })
          return false
        }
      },

      deleteWallet: (id) => {
        try {
          // Check if wallet has assets
          const hasAssets = get().assets.some((a) => a.walletId === id)

          if (hasAssets) {
            toast({
              variant: "destructive",
              title: "Cannot delete wallet",
              description: "This wallet contains assets. Please move or delete them first.",
            })
            return false
          }

          set((state) => ({
            wallets: state.wallets.filter((w) => w.id !== id),
          }))

          toast({
            title: "Wallet deleted",
            description: "Wallet has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete wallet" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete wallet",
          })
          return false
        }
      },

      // Asset actions
      addAsset: (asset) => {
        try {
          const id = crypto.randomUUID()
          const now = new Date().toISOString()

          // Get the current price from token prices
          const tokenPrice = get().tokenPrices.find((t) => t.symbol.toLowerCase() === asset.symbol.toLowerCase())

          const priceUsd = asset.priceUsd || (tokenPrice ? tokenPrice.priceUsd : 0)
          const usdValue = asset.amount * priceUsd

          const newAsset = {
            ...asset,
            id,
            priceUsd,
            usdValue,
            lastUpdated: now,
          }

          set((state) => ({
            assets: [...state.assets, newAsset],
          }))

          // Update wallet balance
          const wallets = get().wallets
          const wallet = wallets.find((w) => w.id === asset.walletId)

          if (wallet) {
            get().updateWallet(wallet.id, {
              balance: wallet.balance + usdValue,
            })
          }

          toast({
            title: "Asset added",
            description: "Crypto asset has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add asset" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add asset",
          })
          return ""
        }
      },

      updateAsset: (id, asset) => {
        try {
          const now = new Date().toISOString()
          const currentAsset = get().assets.find((a) => a.id === id)

          if (!currentAsset) {
            throw new Error("Asset not found")
          }

          let priceUsd = currentAsset.priceUsd
          if (asset.priceUsd) {
            priceUsd = asset.priceUsd
          } else {
            const lookupSymbol = (asset.symbol ?? currentAsset.symbol).toLowerCase()
            const tokenPrice = get().tokenPrices.find((t) => t.symbol.toLowerCase() === lookupSymbol)
            if (tokenPrice) {
              priceUsd = tokenPrice.priceUsd
            }
          }

          const amount = asset.amount !== undefined ? asset.amount : currentAsset.amount
          const usdValue = amount * priceUsd
          const oldValue = currentAsset.usdValue

          set((state) => ({
            assets: state.assets.map((a) =>
              a.id === id
                ? {
                    ...a,
                    ...asset,
                    priceUsd,
                    usdValue,
                    lastUpdated: now,
                  }
                : a,
            ),
          }))

          // Update wallet balance
          const wallets = get().wallets
          const wallet = wallets.find((w) => w.id === currentAsset.walletId)

          if (wallet) {
            get().updateWallet(wallet.id, {
              balance: wallet.balance - oldValue + usdValue,
            })
          }

          toast({
            title: "Asset updated",
            description: "Crypto asset has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update asset" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update asset",
          })
          return false
        }
      },

      deleteAsset: (id) => {
        try {
          const asset = get().assets.find((a) => a.id === id)

          if (!asset) {
            throw new Error("Asset not found")
          }

          set((state) => ({
            assets: state.assets.filter((a) => a.id !== id),
          }))

          // Update wallet balance
          const wallets = get().wallets
          const wallet = wallets.find((w) => w.id === asset.walletId)

          if (wallet) {
            get().updateWallet(wallet.id, {
              balance: wallet.balance - asset.usdValue,
            })
          }

          toast({
            title: "Asset deleted",
            description: "Crypto asset has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete asset" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete asset",
          })
          return false
        }
      },

      updateAssetPrices: async () => {
        const userId = get().userId
        if (!userId) {
          toast({
            variant: "destructive",
            title: "Authentication required",
            description: "Please log in to update crypto prices",
          })
          return
        }

        try {
          set({ isLoading: true, error: null })
          const now = new Date().toISOString()
          const assets = get().assets
          const tokenPrices = get().tokenPrices

          if (assets.length === 0) {
            set({ isLoading: false })
            return
          }

          // Get unique symbols from assets
          const symbols = [...new Set(assets.map(a => a.symbol.toLowerCase()))]
          const coinIds = symbols.map(getCoinGeckoId)

          // Fetch real data from CoinGecko
          const realData = await fetchCryptoPrices(coinIds)

          if (!realData) {
            // API call failed, don't update prices but don't show error again (already shown in fetchCryptoPrices)
            set({ isLoading: false })
            return
          }

          // Update token prices with real data
          const updatedTokenPrices = tokenPrices.map((token) => {
            const coinId = getCoinGeckoId(token.symbol)
            const coinData = realData[coinId]

            if (coinData) {
              return {
                ...token,
                priceUsd: coinData.current_price,
                change24h: coinData.price_change_percentage_24h || 0,
                change7d: coinData.price_change_percentage_7d || 0,
                lastUpdated: now,
              }
            }

            return token
          })

          // Update assets with new prices
          const updatedAssets = assets.map((asset) => {
            const tokenPrice = updatedTokenPrices.find((t) => t.symbol.toLowerCase() === asset.symbol.toLowerCase())

            if (tokenPrice) {
              const newPrice = tokenPrice.priceUsd
              const newValue = asset.amount * newPrice
              const marketData = asset.marketData ?? createZeroMarketData()

              return {
                ...asset,
                priceUsd: newPrice,
                usdValue: newValue,
                lastUpdated: now,
                marketData: {
                  ...marketData,
                  change24h: tokenPrice.change24h,
                  change7d: tokenPrice.change7d,
                  high24h: realData[getCoinGeckoId(asset.symbol)]?.high_24h || marketData.high24h,
                  low24h: realData[getCoinGeckoId(asset.symbol)]?.low_24h || marketData.low24h,
                  marketCap: realData[getCoinGeckoId(asset.symbol)]?.market_cap || marketData.marketCap,
                  volume24h: realData[getCoinGeckoId(asset.symbol)]?.total_volume || marketData.volume24h,
                },
              }
            }

            return asset
          })

          // Update wallet balances
          const wallets = get().wallets
          const walletBalances = new Map<string, number>()

          updatedAssets.forEach((asset) => {
            const currentBalance = walletBalances.get(asset.walletId) || 0
            walletBalances.set(asset.walletId, currentBalance + asset.usdValue)
          })

          const updatedWallets = wallets.map((wallet) => {
            const newBalance = walletBalances.get(wallet.id)

            if (newBalance !== undefined) {
              return {
                ...wallet,
                balance: newBalance,
                lastUpdated: now,
              }
            }

            return wallet
          })

          set({
            assets: updatedAssets,
            tokenPrices: updatedTokenPrices,
            wallets: updatedWallets,
            lastPriceUpdate: now,
            isLoading: false,
          })

          toast({
            title: "Prices updated",
            description: `Updated prices for ${symbols.length} cryptocurrencies`,
          })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Failed to update prices"
          set({ error: errorMessage, isLoading: false })
          toast({
            variant: "destructive",
            title: "Price Update Failed",
            description: errorMessage,
          })
        }
      },

      // Transaction actions
      addTransaction: (transaction) => {
        try {
          const id = crypto.randomUUID()
          const now = new Date().toISOString()

          set((state) => ({
            transactions: [
              ...state.transactions,
              {
                ...transaction,
                id,
                timestamp: now,
              },
            ],
          }))

          return id
        } catch (error) {
          set({ error: "Failed to add transaction" })
          return ""
        }
      },

      executeSwap: async (fromAssetId, toAssetSymbol, fromAmount, walletId) => {
        try {
          const assets = get().assets
          const tokenPrices = get().tokenPrices

          const fromAsset = assets.find(a => a.id === fromAssetId)
          if (!fromAsset || fromAsset.amount < fromAmount) {
            throw new Error("Insufficient balance")
          }

          const toTokenPrice = tokenPrices.find(t => t.symbol.toLowerCase() === toAssetSymbol.toLowerCase())
          if (!toTokenPrice) {
            throw new Error("Target asset not found")
          }

          // Calculate swap amount (simplified - no fees for demo)
          const toAmount = (fromAmount * fromAsset.priceUsd) / toTokenPrice.priceUsd

          // Update from asset
          get().updateAsset(fromAssetId, {
            amount: fromAsset.amount - fromAmount,
          })

          // Check if to asset exists in wallet
          const existingToAsset = assets.find(a =>
            a.symbol.toLowerCase() === toAssetSymbol.toLowerCase() &&
            a.walletId === walletId
          )

          if (existingToAsset) {
            // Update existing asset
            get().updateAsset(existingToAsset.id, {
              amount: existingToAsset.amount + toAmount,
            })
          } else {
            // Add new asset
            get().addAsset({
              name: toTokenPrice.name,
              symbol: toAssetSymbol,
              marketType: "cefi",
              amount: toAmount,
              priceUsd: toTokenPrice.priceUsd,
              network: fromAsset.network,
              walletId,
            })
          }

          // Record transaction
          get().addTransaction({
            type: "swap",
            fromAsset: fromAsset.symbol,
            toAsset: toAssetSymbol,
            fromAmount,
            toAmount,
            price: fromAsset.priceUsd,
            walletId,
            status: "completed",
          })

          toast({
            title: "Swap completed",
            description: `Swapped ${fromAmount} ${fromAsset.symbol} for ${toAmount.toFixed(4)} ${toAssetSymbol}`,
          })

          return true
        } catch (error) {
          const message = error instanceof Error ? error.message : "Swap failed"
          set({ error: message })
          toast({
            variant: "destructive",
            title: "Swap failed",
            description: message,
          })
          return false
        }
      },

      importCryptoData: (data) => {
        try {
          const parsedData = JSON.parse(data)

          if (!parsedData.wallets || !parsedData.assets || !parsedData.tokenPrices) {
            toast({
              variant: "destructive",
              title: "Invalid data format",
              description: "The imported data is not in a valid format",
            })
            return false
          }

          set({
            wallets: parsedData.wallets || [],
            assets: parsedData.assets || [],
            tokenPrices: parsedData.tokenPrices || [],
            transactions: parsedData.transactions || [],
            version: parsedData.version ?? CRYPTO_STORE_VERSION,
          })

          toast({
            title: "Data imported",
            description: "Crypto data has been imported successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to import data" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to import crypto data",
          })
          return false
        }
      },

      exportCryptoData: () => {
        try {
          const state = get()
          const data = {
            wallets: state.wallets,
            assets: state.assets,
            tokenPrices: state.tokenPrices,
            transactions: state.transactions,
            exportDate: new Date().toISOString(),
            version: state.version,
          }

          return JSON.stringify(data)
        } catch (error) {
          set({ error: "Failed to export data" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to export crypto data",
          })
          return ""
        }
      },

      resetCryptoData: () => {
        try {
          set({
            wallets: [],
            assets: [],
            tokenPrices: [],
            transactions: [],
            error: null,
            version: CRYPTO_STORE_VERSION,
            lastPriceUpdate: null,
          })

          toast({
            title: "Data reset",
            description: "All crypto data has been cleared",
          })

          return true
        } catch (error) {
          set({ error: "Failed to reset data" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to reset crypto data",
          })
          return false
        }
      },
    }),
    {
      name: "crypto-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        userId: state.userId,
        wallets: state.wallets,
        assets: state.assets,
        tokenPrices: state.tokenPrices,
        transactions: state.transactions,
        lastPriceUpdate: state.lastPriceUpdate,
        version: state.version,
      }),
    },
  ),
)

