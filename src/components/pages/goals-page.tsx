"use client"

import type React from "react"

import { useState } from "react"
import { Plus, Calendar, Edit, Trash2, Target, TrendingUp, PiggyBank } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format, parseISO, addMonths, differenceInMonths } from "date-fns"
import { toast } from "@/components/ui/use-toast"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useGoalsStore, type Goal } from "@/hooks/use-goals-store"

export function GoalsPage() {
  const [activeTab, setActiveTab] = useState("all")
  const { goals, addGoal, updateGoal, deleteGoal } = useGoalsStore()
  const [isAddingGoal, setIsAddingGoal] = useState(false)
  const [editingGoal, setEditingGoal] = useState<string | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [targetAmount, setTargetAmount] = useState("")
  const [currentAmount, setCurrentAmount] = useState("")
  const [targetDate, setTargetDate] = useState<Date>(addMonths(new Date(), 6))
  const [category, setCategory] = useState("Savings")
  const [icon, setIcon] = useState<"target" | "trending-up" | "piggy-bank">("target")
  const [description, setDescription] = useState("")
  const [referenceUrl, setReferenceUrl] = useState("")
  const [notes, setNotes] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  // Reset form
  const resetForm = () => {
    setName("")
    setTargetAmount("")
    setCurrentAmount("")
    setTargetDate(addMonths(new Date(), 6))
    setCategory("Savings")
    setIcon("target")
    setDescription("")
    setReferenceUrl("")
    setNotes("")
    setImageUrl("")
  }

  // Load goal data for editing
  const loadGoalForEditing = (goalId: string) => {
    const goal = goals.find((g) => g.id === goalId)
    if (!goal) return

    setName(goal.name)
    setTargetAmount(goal.targetAmount.toString())
    setCurrentAmount(goal.currentAmount.toString())
    setTargetDate(parseISO(goal.targetDate))
    setCategory(goal.category)
    setIcon(goal.icon)
    setDescription(goal.description || "")
    setReferenceUrl(goal.referenceUrl || "")
    setNotes(goal.notes || "")
    setImageUrl(goal.imageUrl || "")
    setEditingGoal(goalId)
  }

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const targetAmountValue = Number.parseFloat(targetAmount)
      const currentAmountValue = Number.parseFloat(currentAmount)

      if (isNaN(targetAmountValue) || targetAmountValue <= 0) {
        toast({
          variant: "destructive",
          title: "Invalid target amount",
          description: "Please enter a valid positive number for the target amount",
        })
        return
      }

      if (isNaN(currentAmountValue) || currentAmountValue < 0) {
        toast({
          variant: "destructive",
          title: "Invalid current amount",
          description: "Please enter a valid non-negative number for the current amount",
        })
        return
      }

      const goalData = {
        name,
        targetAmount: targetAmountValue,
        currentAmount: currentAmountValue,
        targetDate: targetDate.toISOString(),
        category,
        icon,
        description: description || undefined,
        referenceUrl: referenceUrl || undefined,
        notes: notes || undefined,
        imageUrl: imageUrl || undefined,
      }

      if (editingGoal) {
        updateGoal(editingGoal, goalData)
      } else {
        addGoal(goalData)
      }

      resetForm()
      setIsAddingGoal(false)
      setEditingGoal(null)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save goal",
      })
    }
  }

  // Handle goal deletion
  const handleDeleteGoal = (goalId: string) => {
    if (confirm("Are you sure you want to delete this goal?")) {
      deleteGoal(goalId)
    }
  }

  // Get icon component
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "target":
        return <Target className="h-5 w-5" />
      case "trending-up":
        return <TrendingUp className="h-5 w-5" />
      case "piggy-bank":
        return <PiggyBank className="h-5 w-5" />
      default:
        return <Target className="h-5 w-5" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Financial Goals</h1>
          <p className="text-muted-foreground">Track progress towards your financial goals</p>
        </div>

        <Button
          onClick={() => {
            resetForm()
            setIsAddingGoal(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Goal
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Goals</TabsTrigger>
          <TabsTrigger value="savings">Savings</TabsTrigger>
          <TabsTrigger value="investment">Investment</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {goals.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Target className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Financial Goals Yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Set financial goals to help you stay on track with your savings and investments.
                </p>
                <Button
                  onClick={() => {
                    resetForm()
                    setIsAddingGoal(true)
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Goal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map((goal) => {
                const percentage = (goal.currentAmount / goal.targetAmount) * 100
                const remaining = goal.targetAmount - goal.currentAmount

                // Calculate months remaining
                const today = new Date()
                const targetDate = parseISO(goal.targetDate)
                const monthsRemaining = differenceInMonths(targetDate, today)

                // Calculate monthly contribution needed
                const monthlyContribution = monthsRemaining > 0 ? remaining / monthsRemaining : remaining

                return (
                  <Card key={goal.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {goal.icon === "target" && <Target className="h-5 w-5 text-primary" />}
                          {goal.icon === "trending-up" && <TrendingUp className="h-5 w-5 text-green-600" />}
                          {goal.icon === "piggy-bank" && <PiggyBank className="h-5 w-5 text-blue-600" />}
                          <CardTitle className="text-lg">{goal.name}</CardTitle>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => handleEditGoal(goal)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteGoal(goal.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <CardDescription>{goal.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span>Progress</span>
                            <span>{percentage.toFixed(1)}%</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Current</p>
                            <p className="font-medium">${goal.currentAmount.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Target</p>
                            <p className="font-medium">${goal.targetAmount.toLocaleString()}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Remaining</p>
                            <p className="font-medium">${remaining.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Target Date</p>
                            <p className="font-medium">{format(parseISO(goal.targetDate), "MMM yyyy")}</p>
                          </div>
                        </div>

                        {monthsRemaining > 0 && (
                          <div className="text-sm">
                            <p className="text-muted-foreground">Monthly contribution needed</p>
                            <p className="font-medium">${monthlyContribution.toFixed(2)}</p>
                          </div>
                        )}

                        {goal.category && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                              {goal.category}
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="savings" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.filter(g => g.category === 'Savings').map((goal) => {
              const percentage = (goal.currentAmount / goal.targetAmount) * 100
              return (
                <Card key={goal.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{goal.name}</CardTitle>
                    <CardDescription>{goal.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>{percentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Current</p>
                          <p className="font-medium">${goal.currentAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Target</p>
                          <p className="font-medium">${goal.targetAmount.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="investment" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.filter(g => g.category === 'Investment').map((goal) => {
              const percentage = (goal.currentAmount / goal.targetAmount) * 100
              return (
                <Card key={goal.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{goal.name}</CardTitle>
                    <CardDescription>{goal.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>{percentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Current</p>
                          <p className="font-medium">${goal.currentAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Target</p>
                          <p className="font-medium">${goal.targetAmount.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.filter(g => g.currentAmount >= g.targetAmount).map((goal) => (
              <Card key={goal.id} className="border-green-200 bg-green-50/50">
                <CardHeader>
                  <CardTitle className="text-lg text-green-700">{goal.name}</CardTitle>
                  <CardDescription>{goal.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">Completed!</div>
                      <p className="text-sm text-muted-foreground">Target achieved</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Final Amount</p>
                        <p className="font-medium">${goal.currentAmount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Target</p>
                        <p className="font-medium">${goal.targetAmount.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Goal Dialog */}
      <Dialog
        open={isAddingGoal || editingGoal !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddingGoal(false)
            setEditingGoal(null)
            resetForm()
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingGoal ? "Edit Goal" : "Add Goal"}</DialogTitle>
            <DialogDescription>
              {editingGoal ? "Update your financial goal" : "Set a new financial goal to track your progress"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="name">Goal Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Emergency Fund"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="targetAmount">Target Amount</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <span className="text-muted-foreground">$</span>
                    </div>
                    <Input
                      id="targetAmount"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="pl-7"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentAmount">Current Amount</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <span className="text-muted-foreground">$</span>
                    </div>
                    <Input
                      id="currentAmount"
                      value={currentAmount}
                      onChange={(e) => setCurrentAmount(e.target.value)}
                      className="pl-7"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetDate">Target Date</Label>
                <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {format(targetDate, "PPP")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={targetDate}
                      onSelect={(date) => {
                        if (date) {
                          setTargetDate(date)
                          setIsDatePickerOpen(false)
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Savings">Savings</SelectItem>
                      <SelectItem value="Investment">Investment</SelectItem>
                      <SelectItem value="Retirement">Retirement</SelectItem>
                      <SelectItem value="Travel">Travel</SelectItem>
                      <SelectItem value="Education">Education</SelectItem>
                      <SelectItem value="Home">Home</SelectItem>
                      <SelectItem value="Vehicle">Vehicle</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="icon">Icon</Label>
                  <Select
                    value={icon}
                    onValueChange={(value: "target" | "trending-up" | "piggy-bank") => setIcon(value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select icon" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="target">Target</SelectItem>
                      <SelectItem value="trending-up">Growth</SelectItem>
                      <SelectItem value="piggy-bank">Savings</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide a detailed description of this goal"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="referenceUrl">Reference URL (Optional)</Label>
                <Input
                  id="referenceUrl"
                  value={referenceUrl}
                  onChange={(e) => setReferenceUrl(e.target.value)}
                  placeholder="https://example.com/reference"
                />
                <p className="text-xs text-muted-foreground">Enter a URL for reference or more information</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any additional details about this goal"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageUrl">Image URL (Optional)</Label>
                <Input
                  id="imageUrl"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
                <p className="text-xs text-muted-foreground">Enter a URL for an image that represents your goal</p>
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddingGoal(false)
                  setEditingGoal(null)
                  resetForm()
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{editingGoal ? "Save Changes" : "Add Goal"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

