"use client"

import { WalletProvider, useWallet } from "@solana/wallet-adapter-react"
import { PhantomWalletAdapter, SolflareWalletAdapter } from "@solana/wallet-adapter-wallets"
import { ConnectionProvider } from "@solana/wallet-adapter-react"
import { clusterApiUrl } from "@solana/web3.js"
import type { WalletAdapter, WalletName } from "@solana/wallet-adapter-base"
import { ReactNode, useEffect, useMemo, useRef } from "react"
import { WalletModalProvider } from "@/components/solana-wallet-modal-provider"
import { WalletReadyState } from "@solana/wallet-adapter-base"
import { toast } from "@/components/ui/use-toast"

const createUniqueAdapters = () => {
  const adapters: WalletAdapter[] = [new PhantomWalletAdapter(), new SolflareWalletAdapter()]

  const seen = new Set<string>()
  return adapters.filter((adapter) => {
    const key = adapter.name ?? adapter.constructor.name
    if (seen.has(key)) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[wallet-providers] Skipping duplicate wallet adapter: ${key}`)
      }
      return false
    }
    seen.add(key)
    return true
  })
}

const WALLET_PERSISTENCE_KEY = "tintin_wallet_preference"

function WalletPersistenceBridge() {
  const { wallet, connected, connecting, select, connect } = useWallet()
  const hasAttemptedPersistRef = useRef(false)

  // Cache the last connected wallet so we can reconnect on reloads.
  useEffect(() => {
    if (typeof window === "undefined") return
    const adapterName = wallet?.adapter?.name
    if (connected && adapterName) {
      localStorage.setItem(WALLET_PERSISTENCE_KEY, adapterName)
      return
    }

    if (!connected && !connecting) {
      // If the current wallet was disconnected manually, clear the preference.
      localStorage.removeItem(WALLET_PERSISTENCE_KEY)
    }
  }, [connected, connecting, wallet?.adapter?.name])

  // Attempt to restore a previously connected wallet without prompting the user.
  useEffect(() => {
    if (typeof window === "undefined") return
    if (connected || connecting || hasAttemptedPersistRef.current) return

    const stored = localStorage.getItem(WALLET_PERSISTENCE_KEY)
    if (!stored) return

    const reconnect = async () => {
      try {
        hasAttemptedPersistRef.current = true
        await select(stored as WalletName)
        await connect()
      } catch (error) {
        console.warn("[wallet-persist] Failed to auto-reconnect", error)
        localStorage.removeItem(WALLET_PERSISTENCE_KEY)
      }
    }

    reconnect()
  }, [connected, connecting, select, connect])

  // Detect and warn about incompatible wallets
  useEffect(() => {
    if (typeof window === "undefined") return
    
    // Check for MetaMask and show helpful message
    if (window.ethereum?.isMetaMask) {
      console.warn("[wallet] MetaMask detected but this app uses Solana wallets. Please install Phantom or Solflare wallet.")
      toast({
        title: "Solana Wallet Required",
        description: "This app uses Solana blockchain. Please install Phantom or Solflare wallet instead of MetaMask.",
        variant: "destructive",
        action: (
          <div className="flex gap-2 mt-2">
            <a 
              href="https://phantom.app/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs underline hover:no-underline"
            >
              Install Phantom
            </a>
            <span className="text-xs">or</span>
            <a 
              href="https://solflare.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs underline hover:no-underline"
            >
              Install Solflare
            </a>
          </div>
        ),
      })
    }
    
    // Check for Solflare and warn about standard wallet registration
    if ((window as any).solflare) {
      console.warn("[wallet] Solflare was registered as a Standard Wallet. Consider removing Solflare adapter if not needed.")
    }
  }, [])

  return null
}

export function WalletProviders({ children }: { children: ReactNode }) {
  const endpoint = useMemo(() => {
    // Use a more reliable RPC endpoint with higher rate limits
    return process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 
           process.env.SOLANA_RPC_URL ||
           "https://solana-mainnet.rpc.extrnode.com"
  }, [])
  const wallets = useMemo(() => createUniqueAdapters(), [])
  const curatedWalletNames = useMemo(() => new Set(wallets.map((wallet) => wallet.name)), [wallets])

  // Only enable autoConnect if at least one wallet is installed, and only attempt
  // to auto-connect adapters that report the Installed ready state. This avoids
  // triggering WalletNotReadyError when an adapter is merely loadable.
  const autoConnect = useMemo(() => {
    const hasInstalledCuratedWallet = wallets.some((wallet) => wallet.readyState === WalletReadyState.Installed)
    if (!hasInstalledCuratedWallet) {
      return false
    }
    return async (adapter: WalletAdapter) => {
      const isStandardAdapter = (adapter as { standard?: unknown }).standard === true
      if (isStandardAdapter) {
        return false
      }
      if (!curatedWalletNames.has(adapter.name)) {
        return false
      }
      return adapter.readyState === WalletReadyState.Installed
    }
  }, [curatedWalletNames, wallets])

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect={autoConnect}>
        <WalletModalProvider>
          <WalletPersistenceBridge />
          {children}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}