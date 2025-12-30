"use client"

import { useMemo, useState, type FormEvent } from "react"
import { format, parseISO, differenceInMonths } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Target, TrendingUp, Calendar, PlusCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  targetDate: string
  category: string
  icon: "target" | "trending-up" | "calendar"
  imageUrl?: string
}

type GoalInput = {
  name: string
  category: string
  targetAmount: string
  currentAmount: string
  targetDate: string
}

export function GoalsSummary() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newGoal, setNewGoal] = useState<GoalInput>({
    name: "",
    category: "",
    targetAmount: "",
    currentAmount: "",
    targetDate: "",
  })

  const handleAddGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const name = newGoal.name.trim()
    const category = newGoal.category.trim() || "General"
    const targetAmount = Number(newGoal.targetAmount) || 0
    const currentAmount = Math.min(Number(newGoal.currentAmount) || 0, targetAmount)
    const targetDate = newGoal.targetDate
      ? new Date(newGoal.targetDate).toISOString()
      : new Date().toISOString()

    if (!name || targetAmount <= 0) {
      return
    }

    const generatedId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2)

    setGoals((prev) => [
      ...prev,
      {
        id: generatedId,
        name,
        category,
        targetAmount,
        currentAmount,
        targetDate,
        icon: "target",
      },
    ])

    setNewGoal({
      name: "",
      category: "",
      targetAmount: "",
      currentAmount: "",
      targetDate: "",
    })
    setIsDialogOpen(false)
  }

  // Calculate goal progress
  const goalsWithProgress = useMemo(() => {
    return goals.map((goal) => {
      const percentage = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0
      const remaining = goal.targetAmount - goal.currentAmount

      // Calculate months remaining
      const today = new Date()
      const targetDate = parseISO(goal.targetDate)
      const monthsRemaining = differenceInMonths(targetDate, today)

      // Calculate monthly contribution needed
      const monthlyContribution = monthsRemaining > 0 ? remaining / monthsRemaining : remaining

      return {
        ...goal,
        percentage,
        remaining,
        monthsRemaining,
        monthlyContribution,
      }
    })
  }, [goals])

  // Get icon component
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "target":
        return <Target className="h-5 w-5" />
      case "trending-up":
        return <TrendingUp className="h-5 w-5" />
      case "calendar":
        return <Calendar className="h-5 w-5" />
      default:
        return <Target className="h-5 w-5" />
    }
  }

  const dialogTriggerDisabled = !newGoal.name.trim() || !newGoal.targetAmount.trim()

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold">Financial Goals</h3>
            <p className="text-sm text-muted-foreground">Track your progress towards goals</p>
          </div>
          <DialogTrigger asChild>
            <Button size="sm">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add goal
            </Button>
          </DialogTrigger>
        </div>

        {goalsWithProgress.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
              <div className="rounded-full bg-muted/60 p-3">
                <Target className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h4 className="text-base font-semibold">No goals yet</h4>
                <p className="text-sm text-muted-foreground">
                  Start by defining a savings target, then track progress as you fund it.
                </p>
              </div>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Create your first goal
                </Button>
              </DialogTrigger>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {goalsWithProgress.map((goal) => (
              <Card key={goal.id} className="bg-transparent shadow-none supports-[backdrop-filter]:bg-transparent">
                {goal.imageUrl && (
                  <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
                    <img src={goal.imageUrl || "/placeholder.svg"} alt={goal.name} className="h-full w-full object-cover" />
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
                        {getIcon(goal.icon)}
                      </div>
                      <div>
                        <div className="text-lg font-medium">{goal.name}</div>
                        <div className="text-xs text-muted-foreground">{goal.category}</div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-2">
                    <div className="mb-1 flex justify-between">
                      <div className="text-sm text-muted-foreground">Progress</div>
                      <div className="text-sm font-medium">{goal.percentage.toFixed(0)}%</div>
                    </div>
                    <Progress value={goal.percentage} className="h-2" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <div className="text-muted-foreground">Current</div>
                      <div className="font-medium">
                        {goal.currentAmount.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Target</div>
                      <div className="font-medium">
                        {goal.targetAmount.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Monthly Need</div>
                      <div className="font-medium">
                        {goal.monthlyContribution.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                          maximumFractionDigits: 0,
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Target Date</div>
                      <div className="font-medium">{format(parseISO(goal.targetDate), "MMM d, yyyy")}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a goal</DialogTitle>
          <DialogDescription>Set a target amount and timeline to begin tracking progress.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleAddGoal}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="goal-name">Goal name</Label>
              <Input
                id="goal-name"
                value={newGoal.name}
                placeholder="Emergency fund"
                onChange={(event) => setNewGoal((prev) => ({ ...prev, name: event.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="goal-category">Category</Label>
              <Input
                id="goal-category"
                value={newGoal.category}
                placeholder="Savings"
                onChange={(event) => setNewGoal((prev) => ({ ...prev, category: event.target.value }))}
              />
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="goal-target">Target amount</Label>
                <Input
                  id="goal-target"
                  type="number"
                  min="0"
                  step="0.01"
                  value={newGoal.targetAmount}
                  placeholder="10000"
                  onChange={(event) => setNewGoal((prev) => ({ ...prev, targetAmount: event.target.value }))}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="goal-current">Current amount</Label>
                <Input
                  id="goal-current"
                  type="number"
                  min="0"
                  step="0.01"
                  value={newGoal.currentAmount}
                  placeholder="0"
                  onChange={(event) => setNewGoal((prev) => ({ ...prev, currentAmount: event.target.value }))}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="goal-date">Target date</Label>
              <Input
                id="goal-date"
                type="date"
                value={newGoal.targetDate}
                onChange={(event) => setNewGoal((prev) => ({ ...prev, targetDate: event.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={dialogTriggerDisabled}>
              Save goal
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

