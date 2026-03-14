"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { WalletReadyState, type WalletName } from "@solana/wallet-adapter-base"
import { useWallet } from "@solana/wallet-adapter-react"
import {
  WalletModalContext,
  type WalletModalProps,
} from "@solana/wallet-adapter-react-ui"
import { X, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProviderProps extends WalletModalProps {
  children: React.ReactNode
}

export function WalletModalProvider({ children, ...modalProps }: ProviderProps) {
  const [visible, setVisible] = useState(false)

  return (
    <WalletModalContext.Provider
      value={{
        visible,
        setVisible,
      }}
    >
      {children}
      {visible && <CustomWalletModal {...modalProps} onClose={() => setVisible(false)} />}
    </WalletModalContext.Provider>
  )
}

interface CustomWalletModalProps extends WalletModalProps {
  onClose: () => void
}

function CustomWalletModal({ className = "", container = "body", onClose }: CustomWalletModalProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const { wallets, select, connect } = useWallet()
  const [portal, setPortal] = useState<Element | null>(null)
  const [fadeIn, setFadeIn] = useState(false)

  const uniqueWallets = useMemo(() => {
    const seen = new Set<string>()
    return wallets.filter((wallet) => {
      const key = wallet.adapter.name ?? wallet.adapter.url ?? wallet.adapter.constructor.name
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [wallets])

  const installed = useMemo(
    () => uniqueWallets.filter((wallet) => wallet.readyState === WalletReadyState.Installed),
    [uniqueWallets],
  )
  const notInstalled = useMemo(
    () => uniqueWallets.filter((wallet) => wallet.readyState !== WalletReadyState.Installed),
    [uniqueWallets],
  )

  const handleClose = useCallback(() => {
    setFadeIn(false)
    setTimeout(() => onClose(), 120)
  }, [onClose])

  const handleWalletClick = useCallback(
    async (walletName: string) => {
      try {
        // Find the wallet first to check its ready state before selection
        const targetWallet = uniqueWallets.find(w => w.adapter.name === walletName)
        if (!targetWallet) {
          throw new Error(`Wallet ${walletName} not found`)
        }
        
        // If wallet is not installed, show helpful message instead of throwing error
        if (targetWallet.readyState !== WalletReadyState.Installed) {
          console.warn(`[wallet-modal] Wallet ${walletName} is not installed (readyState: ${targetWallet.readyState})`)
          // Don't throw error for non-installed wallets, just log and return
          return
        }
        
        await select(walletName as WalletName)
        
        // Wait a bit for the wallet to be selected, then check if it's ready
        await new Promise(resolve => setTimeout(resolve, 100))
        
        // Check if wallet is properly selected and ready before connecting
        const selectedWallet = wallets.find(w => w.adapter.name === walletName)
        if (!selectedWallet) {
          throw new Error(`Wallet ${walletName} not found after selection`)
        }
        
        if (selectedWallet.readyState !== WalletReadyState.Installed) {
          console.warn(`[wallet-modal] Wallet ${walletName} is not installed or ready after selection`)
          return
        }
        
        // Attempt connection with retry logic
        let connectionAttempts = 0
        const maxAttempts = 3
        
        while (connectionAttempts < maxAttempts) {
          try {
            await connect()
            handleClose()
            return // Success, exit the function
          } catch (connectError: any) {
            connectionAttempts++
            
            if (connectError.name === 'WalletNotReadyError' && connectionAttempts < maxAttempts) {
              console.warn(`[wallet-modal] Wallet ${walletName} not ready, retrying... (${connectionAttempts}/${maxAttempts})`)
              await new Promise(resolve => setTimeout(resolve, 500 * connectionAttempts)) // Exponential backoff
              continue
            }
            
            // Re-throw non-retryable errors or after max attempts
            throw connectError
          }
        }
      } catch (error) {
        console.error(`[wallet-modal] Failed to connect with ${walletName}:`, error)
      }
    },
    [select, connect, handleClose, wallets, uniqueWallets],
  )

  useLayoutEffect(() => {
    setPortal(document.querySelector(container))
  }, [container])

  useEffect(() => {
    setTimeout(() => setFadeIn(true), 0)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [handleClose])

  useEffect(() => {
    if (!portal) return
    const previouslyHidden = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previouslyHidden
    }
  }, [portal])

  if (!portal) return null

  return createPortal(
    <div
      ref={ref}
      className={cn(
        "wallet-modal fixed inset-0 z-50 flex items-center justify-center px-4",
        fadeIn ? "wallet-modal-fade-in" : "wallet-modal-fade-out",
      )}
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
      <div
        className={cn(
          "relative z-10 w-full max-w-lg rounded-3xl border border-white/10 bg-sidebar/95 p-6 text-sidebar-foreground shadow-2xl",
          "transition-all",
          className,
        )}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground transition hover:bg-white/5"
          aria-label="Close wallet modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-2 pr-6">
          <h1 className="text-lg font-semibold">Connect a wallet</h1>
          <p className="text-sm text-muted-foreground">
            Choose a wallet provider to connect with TinTin. You can install additional wallets at any time.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {installed.length > 0 && (
            <WalletListSection title="Detected" wallets={installed} onSelect={handleWalletClick} />
          )}
          <WalletListSection
            title={installed.length ? "More options" : "Wallets"}
            wallets={notInstalled}
            onSelect={handleWalletClick}
          />
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-2xl bg-muted/40 p-3 text-xs text-muted-foreground">
          <RefreshCw className="h-3.5 w-3.5" />
          <span>
            Don’t see your wallet? Open it manually or install an extension, then reopen this modal.
          </span>
        </div>
      </div>
    </div>,
    portal,
  )
}

interface WalletListSectionProps {
  title: string
  wallets: ReturnType<typeof useWallet>["wallets"]
  onSelect: (walletName: string) => void
}

const WalletListSection = ({ title, wallets, onSelect }: WalletListSectionProps) => {
  if (!wallets.length) return null

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="grid gap-2">
        {wallets.map((wallet, index) => (
          <button
            type="button"
            key={`${wallet.adapter.name}-${index}`}
            onClick={() => onSelect(wallet.adapter.name)}
            className="flex items-center justify-between rounded-2xl border border-border/60 bg-background/70 px-4 py-3 text-left transition hover:border-primary/40 hover:bg-primary/5"
          >
            <div>
              <p className="text-sm font-medium text-foreground">{wallet.adapter.name}</p>
              <p className="text-xs text-muted-foreground">
                {wallet.readyState === WalletReadyState.Installed ? "Extension detected" : "Install to connect"}
              </p>
            </div>
            <span className="h-2 w-2 rounded-full"
              style={{
                backgroundColor:
                  wallet.readyState === WalletReadyState.Installed ? "var(--primary)" : "rgba(255,255,255,0.4)",
              }}
            />
          </button>
        ))}
      </div>
    </div>
  )
}
