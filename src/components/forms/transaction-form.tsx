"use client"

import type React from "react"

import { Fragment, useMemo, useState } from "react"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useBudgetStore, type Transaction } from "@/hooks/use-budget-store"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CategoryForm } from "@/components/forms/category-form"

interface TransactionFormProps {
  transaction?: Transaction
  onSubmit: () => void
  onCancel: () => void
}

export function TransactionForm({ transaction, onSubmit, onCancel }: TransactionFormProps) {
  const { categories, accounts, addTransaction, updateTransaction } = useBudgetStore()

  const [date, setDate] = useState<Date | undefined>(transaction ? (transaction.date ? new Date(transaction.date) : undefined) : new Date())
  const [description, setDescription] = useState(transaction?.description || "")
  const [amount, setAmount] = useState(transaction ? Math.abs(transaction.amount).toString() : "")
  const [isExpense, setIsExpense] = useState(transaction ? transaction.amount < 0 : true)
  const [categoryId, setCategoryId] = useState(transaction?.categoryId || "")
  const [accountId, setAccountId] = useState(transaction?.accountId || (accounts.length > 0 ? accounts[0].id : ""))
  const [notes, setNotes] = useState(transaction?.notes || "")

  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)

  // Flatten category hierarchy for select options
  const renderCategoryOptions = useMemo(() => {
    const renderChildren = (parentId: string, depth = 1): React.ReactNode[] => {
      return categories
        .filter((c) => c.parentId === parentId)
        .flatMap((child) => [
          <SelectItem key={child.id} value={child.id}>
            <span style={{ paddingLeft: depth * 12 }} className="inline-block w-full">
              {depth > 1 ? "└ " : ""}
              {child.name}
            </span>
          </SelectItem>,
          ...renderChildren(child.id, depth + 1),
        ])
    }

    return {
      income: renderChildren("income"),
      expenses: renderChildren("expenses"),
    }
  }, [categories])

  const hasIncomeCategories = renderCategoryOptions.income.length > 0
  const hasExpenseCategories = renderCategoryOptions.expenses.length > 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const finalAmount = Number.parseFloat(amount) * (isExpense ? -1 : 1)

    if (transaction) {
      updateTransaction(transaction.id, {
        date: date ? format(date, "yyyy-MM-dd") : undefined,
        description,
        amount: finalAmount,
        categoryId,
        accountId,
        notes,
      })
    } else {
      addTransaction({
        date: date ? format(date, "yyyy-MM-dd") : undefined,
        description,
        amount: finalAmount,
        categoryId,
        accountId,
        notes,
      })
    }

    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-4">
        <div className="w-1/2 space-y-2">
          <Label htmlFor="date">Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : "No date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
            </PopoverContent>
          </Popover>
        </div>

        <div className="w-1/2 space-y-2">
          <Label htmlFor="account">Account</Label>
          <Select value={accountId} onValueChange={setAccountId} required>
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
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

      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <Select value={isExpense ? "expense" : "income"} onValueChange={(value) => setIsExpense(value === "expense")}>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="expense">Expense</SelectItem>
            <SelectItem value="income">Income</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={categoryId} onValueChange={setCategoryId} required>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="placeholder" disabled>
              Select a category
            </SelectItem>

            <SelectItem value="section-income" disabled className="font-semibold">
              Income
            </SelectItem>
            {hasIncomeCategories ? (
              renderCategoryOptions.income
            ) : (
              <SelectItem value="no-income" disabled className="pl-4 italic">
                No income categories yet
              </SelectItem>
            )}

            <SelectItem value="section-expenses" disabled className="font-semibold mt-2">
              Expenses
            </SelectItem>
            {hasExpenseCategories ? (
              renderCategoryOptions.expenses
            ) : (
              <SelectItem value="no-expenses" disabled className="pl-4 italic">
                No expense categories yet
              </SelectItem>
            )}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1"
          onClick={() => setIsCategoryDialogOpen(true)}
        >
          + New {isExpense ? "Expense" : "Income"} Category
        </Button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{transaction ? "Update" : "Add"} Transaction</Button>
      </div>

      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add {isExpense ? "Expense" : "Income"} Category</DialogTitle>
          </DialogHeader>
          <CategoryForm
            defaultParentId={isExpense ? "expenses" : "income"}
            onCreate={(newId) => setCategoryId(newId)}
            onSubmit={() => setIsCategoryDialogOpen(false)}
            onCancel={() => setIsCategoryDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </form>
  )
}

