"use client"

import { WalletProvider } from "@solana/wallet-adapter-react"
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui"
import { PhantomWalletAdapter, SolflareWalletAdapter } from "@solana/wallet-adapter-wallets"
import { ConnectionProvider } from "@solana/wallet-adapter-react"
import { clusterApiUrl } from "@solana/web3.js"
import type { WalletAdapter } from "@solana/wallet-adapter-base"
import { ReactNode, useMemo } from "react"

const createUniqueAdapters = () => {
  const adapters: WalletAdapter[] = [new PhantomWalletAdapter(), new SolflareWalletAdapter()]

  if (process.env.NODE_ENV !== "production") {
    console.warn(
      "[wallet-providers] MetaMask adapter not bundled. Install the official package once it is published to enable MetaMask connectivity.",
    )
  }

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

export function WalletProviders({ children }: { children: ReactNode }) {
  const endpoint = useMemo(() => clusterApiUrl("mainnet-beta"), [])
  const wallets = useMemo(() => createUniqueAdapters(), [])

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}