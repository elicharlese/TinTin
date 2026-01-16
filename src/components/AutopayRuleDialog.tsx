"use client"

import { useMemo, useState } from "react"

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Account, Category } from "@/hooks/use-budget-store"
import { useAuth } from "@/hooks/use-auth"
import type { AutopayFrequency, AutopayRule } from "@/lib/schemas"

type AutopayRuleDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  accounts: Account[]
  categories: Category[]
  onCreated: (rule: AutopayRule) => void
}

const FREQUENCIES: Array<{ value: AutopayFrequency; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Every 2 weeks" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
  { value: "custom", label: "Custom" },
]

const toDateInputValue = (date: Date) => date.toISOString().split("T")[0]

export function AutopayRuleDialog({ open, onOpenChange, accounts, categories, onCreated }: AutopayRuleDialogProps) {
  const { getWalletAuthHeaders } = useAuth()

  const selectableCategories = useMemo(
    () => categories.filter((category) => category.type === "expense"),
    [categories],
  )

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [accountId, setAccountId] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [frequency, setFrequency] = useState<AutopayFrequency>("monthly")
  const [customDays, setCustomDays] = useState("30")
  const [nextDate, setNextDate] = useState(toDateInputValue(new Date()))
  const [endDate, setEndDate] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const reset = () => {
    setName("")
    setDescription("")
    setAmount("")
    setAccountId("")
    setCategoryId("")
    setFrequency("monthly")
    setCustomDays("30")
    setNextDate(toDateInputValue(new Date()))
    setEndDate("")
  }

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      reset()
    }
  }

  const submit = async () => {
    if (!name.trim()) return
    const parsedAmount = Number(amount)
    if (!parsedAmount || parsedAmount <= 0) return
    if (!accountId || !categoryId) return

    const customDaysValue = frequency === "custom" ? Number(customDays) : undefined
    if (frequency === "custom" && (!customDaysValue || customDaysValue <= 0)) return

    setIsSaving(true)
    try {
      const headers = await getWalletAuthHeaders()
      const response = await fetch("/api/autopay-rules", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim().length ? description.trim() : undefined,
          amount: parsedAmount,
          accountId,
          categoryId,
          frequency,
          customDays: customDaysValue,
          nextDate,
          endDate: endDate || undefined,
          isActive: true,
        }),
      })

      const json = (await response.json()) as { success?: boolean; data?: AutopayRule; error?: { message?: string } }
      if (!response.ok || !json.success || !json.data) {
        throw new Error(json.error?.message || "Failed to create autopay")
      }

      onCreated(json.data)
      handleOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Create autopay</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="autopay-name">Name</Label>
            <Input id="autopay-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Electric bill" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="autopay-description">Description</Label>
            <Input id="autopay-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional note" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="autopay-amount">Amount</Label>
              <Input
                id="autopay-amount"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="120.00"
              />
            </div>

            <div className="grid gap-2">
              <Label>Account</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger>
                  <SelectValue placeholder={accounts.length ? "Select account" : "No accounts"} />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder={selectableCategories.length ? "Select category" : "No categories"} />
                </SelectTrigger>
                <SelectContent>
                  {selectableCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Frequency</Label>
              <Select value={frequency} onValueChange={(value) => setFrequency(value as AutopayFrequency)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCIES.map((entry) => (
                    <SelectItem key={entry.value} value={entry.value}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {frequency === "custom" && (
            <div className="grid gap-2">
              <Label htmlFor="autopay-custom">Custom days</Label>
              <Input
                id="autopay-custom"
                type="number"
                min="1"
                step="1"
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
                placeholder="30"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="autopay-next-date">Next date</Label>
              <Input id="autopay-next-date" type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="autopay-end-date">End date</Label>
              <Input id="autopay-end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={isSaving}>
            {isSaving ? "Saving" : "Save autopay"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
