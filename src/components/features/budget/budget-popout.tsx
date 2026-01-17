"use client"

import type React from "react"
import { useMemo, useState } from "react"
import { PlusCircle } from "lucide-react"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

interface BudgetPopoutProps {
  triggerLabel?: string
  className?: string
  size?: React.ComponentProps<typeof Button>["size"]
  variant?: React.ComponentProps<typeof Button>["variant"]
}

export function BudgetPopout({
  triggerLabel = "Add budget",
  className,
  size = "sm",
  variant = "default",
}: BudgetPopoutProps) {
  const [open, setOpen] = useState(false)
  const [categoryId, setCategoryId] = useState("")
  const [periodId, setPeriodId] = useState("")
  const [amount, setAmount] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [referenceUrl, setReferenceUrl] = useState("")
  const [notes, setNotes] = useState("")

  const { categories, budgetPeriods, addBudget } = useBudgetStore()

  const expenseCategories = useMemo(
    () => categories.filter((category) => category.type === "expense" && category.parentId !== null),
    [categories],
  )

  const activePeriod = useMemo(
    () => budgetPeriods.find((period) => period.isActive) ?? budgetPeriods[0] ?? null,
    [budgetPeriods],
  )

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) {
      if (!categoryId && expenseCategories.length > 0) {
        setCategoryId(expenseCategories[0].id)
      }
      if (!periodId && activePeriod) {
        setPeriodId(activePeriod.id)
      }
    }
  }

  const resetForm = () => {
    setAmount("")
    setTitle("")
    setDescription("")
    setReferenceUrl("")
    setNotes("")
    if (expenseCategories.length > 0) {
      setCategoryId(expenseCategories[0].id)
    }
    if (activePeriod) {
      setPeriodId(activePeriod.id)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!categoryId) {
      toast({ variant: "destructive", title: "Select a category", description: "Choose a category for this budget." })
      return
    }

    if (!periodId) {
      toast({ variant: "destructive", title: "Select a budget period", description: "Choose which period this budget applies to." })
      return
    }

    const parsedAmount = Number(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      toast({ variant: "destructive", title: "Invalid amount", description: "Enter a positive budget amount." })
      return
    }

    const newId = await addBudget({
      categoryId,
      periodId,
      amount: parsedAmount,
      title: title || undefined,
      description: description || undefined,
      referenceUrl: referenceUrl || undefined,
      notes: notes || undefined,
    })

    if (!newId) {
      return
    }

    toast({ title: "Budget created", description: "Your budget has been added to the active period." })
    resetForm()
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button size={size} variant={variant} className={cn("gap-2", className)}>
          <PlusCircle className="h-4 w-4" />
          {triggerLabel}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Create a budget</SheetTitle>
          <SheetDescription>Choose a category, amount, and budget period.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6">
          <div className="space-y-2">
            <Label htmlFor="budget-category">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="budget-category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {expenseCategories.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-muted-foreground">No expense categories found</div>
                ) : (
                  expenseCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-period">Budget period</Label>
            <Select value={periodId} onValueChange={setPeriodId}>
              <SelectTrigger id="budget-period">
                <SelectValue placeholder="Select a period" />
              </SelectTrigger>
              <SelectContent>
                {budgetPeriods.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-muted-foreground">No periods configured</div>
                ) : (
                  budgetPeriods.map((period) => (
                    <SelectItem key={period.id} value={period.id}>
                      {period.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-amount">Monthly amount</Label>
            <Input
              id="budget-amount"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="500"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-title">Title (Optional)</Label>
            <Input
              id="budget-title"
              placeholder="e.g. Monthly Groceries Budget"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-description">Description (Optional)</Label>
            <Input
              id="budget-description"
              placeholder="Provide a detailed description of this budget"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-reference-url">Reference URL (Optional)</Label>
            <Input
              id="budget-reference-url"
              placeholder="https://example.com/reference"
              value={referenceUrl}
              onChange={(event) => setReferenceUrl(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">Enter a URL for reference or more information</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-notes">Notes (Optional)</Label>
            <Input
              id="budget-notes"
              placeholder="Add any additional details about this budget"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>

          <SheetFooter>
            <Button type="submit" className="w-full">Save budget</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
