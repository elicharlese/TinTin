"use client"

import { useWallet } from "@solana/wallet-adapter-react"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"
import { WalletReadyState, WalletConnectionError } from "@solana/wallet-adapter-base"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Wallet, LogOut, ChevronDown, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"
import Image from "next/image"

type WalletButtonProps = React.ComponentProps<typeof Button> & {
  forceWallet?: string
}

const PRIORITIZED_WALLETS = ["MetaMask", "Phantom", "Solflare"] as const

export function WalletButton({ forceWallet, className, variant = "outline", size = "sm", ...props }: WalletButtonProps) {
  const { publicKey, disconnect, connected, select, wallets, wallet, connect } = useWallet()
  const { setVisible } = useWalletModal()

  const findWalletEntry = (name: string) => wallets.find((entry) => entry.adapter.name === name)
  const isWalletInstallReady = (entry: (typeof wallets)[number] | undefined) =>
    !!entry && [WalletReadyState.Installed, WalletReadyState.Loadable].includes(entry.readyState)

  const promptInstallToast = (name: string) =>
    toast({
      variant: "destructive",
      title: `${name} unavailable`,
      description: `Please install or open the ${name} extension, then try again.`,
    })

  const handleClick = async () => {
    if (connected) {
      disconnect()
      return
    }

    if (forceWallet && wallet?.adapter.name !== forceWallet) {
      const target = findWalletEntry(forceWallet)
      if (!target) {
        promptInstallToast(forceWallet)
        setVisible(true)
        return
      }
      if (!isWalletInstallReady(target)) {
        promptInstallToast(forceWallet)
        setVisible(true)
        return
      }
      try {
        await Promise.resolve(select(target.adapter.name))
        await connect()
        return
      } catch (error) {
        const isUserCancel = false
        const message = error instanceof WalletConnectionError
          ? "Connection rejected. Please approve the request in your wallet."
          : `Unable to connect with ${forceWallet}. Please confirm the prompt or try again.`
        console.error("Wallet connect error:", error)
        toast({
          variant: "destructive",
          title: "Connection failed",
          description: message,
        })
        setVisible(true)
      }
      return
    }

    setVisible(true)
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`
  }

  const connectLabel = forceWallet ? `Connect ${forceWallet}` : "Connect Wallet"

  const prioritizedWallets = PRIORITIZED_WALLETS.map((name) => {
    const entry = wallets.find((walletEntry) => walletEntry.adapter.name === name)
    return {
      name,
      entry,
      readyState: entry?.readyState,
      icon: entry?.adapter.icon,
    }
  })

  const handleQuickConnect = async (name: string) => {
    const target = findWalletEntry(name)
    if (!target || !isWalletInstallReady(target)) {
      promptInstallToast(name)
      setVisible(true)
      return
    }
    try {
      await Promise.resolve(select(name))
      await connect()
    } catch (error) {
      const description = error instanceof WalletConnectionError
        ? "Connection rejected. Please approve the request in your wallet."
        : "Please ensure the wallet extension is installed, unlocked, and that you approve the prompt."
      console.error(`Quick connect failed for ${name}:`, error)
      toast({
        variant: "destructive",
        title: `${name} connection failed`,
        description,
      })
      setVisible(true)
    }
  }

  if (forceWallet) {
    return (
      <Button
        variant={variant}
        size={size}
        onClick={handleClick}
        className={cn(
          "h-8 gap-2 text-xs",
          connected && "border-green-500/50 bg-green-500/10 text-green-700 hover:bg-green-500/20",
          className,
        )}
        {...props}
      >
        <Wallet className="h-3 w-3" />
        {connected ? (
          <>
            <span>{formatAddress(publicKey!.toBase58())}</span>
            <LogOut className="h-3 w-3 ml-1" />
          </>
        ) : (
          <span>{connectLabel}</span>
        )}
      </Button>
    )
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={cn(
            "h-8 gap-2 text-xs",
            connected && "border-green-500/50 bg-green-500/10 text-green-700 hover:bg-green-500/20",
            className,
          )}
          {...props}
        >
          <Wallet className="h-3 w-3" />
          {connected ? (
            <>
              <span>{formatAddress(publicKey!.toBase58())}</span>
              <LogOut className="h-3 w-3 ml-1" />
            </>
          ) : (
            <>
              <span>{connectLabel}</span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      {!connected && (
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>Select a wallet</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {prioritizedWallets.map(({ name, entry, readyState, icon }) => {
            const isInstalled = readyState === WalletReadyState.Installed || readyState === WalletReadyState.Loadable
            return (
              <DropdownMenuItem
                key={name}
                disabled={!entry}
                className="flex items-center gap-3 py-2"
                onClick={() => handleQuickConnect(name)}
              >
                {icon ? (
                  <Image src={icon} alt={`${name} logo`} width={24} height={24} className="h-6 w-6 rounded-full border border-border/50" unoptimized />
                ) : (
                  <div className="h-6 w-6 rounded-full border border-border/50 bg-muted" />
                )}
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-medium">{name}</span>
                  <span className="text-xs text-muted-foreground">
                    {isInstalled ? "Extension detected" : "Install extension to connect"}
                  </span>
                </div>
                {isInstalled && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              </DropdownMenuItem>
            )
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setVisible(true)} className="text-xs text-muted-foreground">
            View all wallets…
          </DropdownMenuItem>
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  )
}