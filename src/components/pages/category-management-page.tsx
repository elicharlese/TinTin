"use client"

import { useState } from "react"
import { PlusCircle, Filter, ArrowDownUp, Download, Pencil } from "lucide-react"
import { useBudgetStore, type Category } from "@/hooks/use-budget-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { CategoryForm } from "@/components/forms/category-form"
import { CategoryTransactionsList } from "@/components/category-transactions-list"
import { ScrollArea } from "@/components/ui/scroll-area"

export function CategoryManagementPage() {
  const { categories, transactions } = useBudgetStore()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [timeframe, setTimeframe] = useState("all")
  const [sortBy, setSortBy] = useState("amount")

  // Get top-level categories
  const topLevelCategories = categories.filter(
    (c) => !c.parentId || c.parentId === "income" || c.parentId === "expenses",
  )

  // Get all subcategories for a given parent
  const getSubcategories = (parentId: string): Category[] => {
    return categories.filter((c) => c.parentId === parentId)
  }

  // Calculate total amount for a category (including subcategories)
  const getCategoryTotal = (categoryId: string): number => {
    // Direct transactions in this category
    const directAmount = transactions.filter((t) => t.categoryId === categoryId).reduce((sum, t) => sum + t.amount, 0)

    // Transactions in subcategories
    const subcategories = getSubcategories(categoryId)
    const subcategoryAmount = subcategories.reduce((sum, subcat) => sum + getCategoryTotal(subcat.id), 0)

    return directAmount + subcategoryAmount
  }

  // Filter categories based on search
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  // Get transaction count for a category
  const getCategoryTransactionCount = (categoryId: string): number => {
    // Direct transactions
    const directCount = transactions.filter((t) => t.categoryId === categoryId).length

    // Transactions in subcategories
    const subcategories = getSubcategories(categoryId)
    const subcategoryCount = subcategories.reduce((sum, subcat) => sum + getCategoryTransactionCount(subcat.id), 0)

    return directCount + subcategoryCount
  }

  return (
    <div className="container mx-auto py-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Categories</h1>
        <div className="flex gap-2">
          <Dialog open={!!editingCategory} onOpenChange={(open) => !open && setEditingCategory(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Category</DialogTitle>
              </DialogHeader>
              {editingCategory && (
                <CategoryForm
                  category={editingCategory}
                  onSubmit={() => setEditingCategory(null)}
                  onCancel={() => setEditingCategory(null)}
                />
              )}
            </DialogContent>
          </Dialog>

          <Dialog open={isAddingCategory} onOpenChange={setIsAddingCategory}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Category</DialogTitle>
              </DialogHeader>
              <CategoryForm onSubmit={() => setIsAddingCategory(false)} onCancel={() => setIsAddingCategory(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center">
              <CardTitle>Categories</CardTitle>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Search categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-[200px]"
                />
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <ArrowDownUp className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-4">
                  <TabsTrigger value="categories">Categories</TabsTrigger>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="income">Income</TabsTrigger>
                  <TabsTrigger value="expenses">Expenses</TabsTrigger>
                  {selectedCategory && <TabsTrigger value="details">Category Details</TabsTrigger>}
                </TabsList>

                <TabsContent value="categories" className="space-y-4">
                  <ScrollArea className="h-[550px] pr-4">
                    <div className="space-y-6">
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg">Total Categories</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-3xl font-bold">{categories.length}</div>
                            <p className="text-sm text-muted-foreground">Active categories</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg">Income Categories</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-3xl font-bold text-green-600">
                              {categories.filter(c => c.type === 'income').length}
                            </div>
                            <p className="text-sm text-muted-foreground">Income sources</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg">Expense Categories</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-3xl font-bold text-red-600">
                              {categories.filter(c => c.type === 'expense').length}
                            </div>
                            <p className="text-sm text-muted-foreground">Expense types</p>
                          </CardContent>
                        </Card>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-xl font-semibold">All Categories</h3>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                          {categories.map((category) => (
                            <Card key={category.id} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                                    <CardTitle className="text-base">{category.name}</CardTitle>
                                  </div>
                                  <Button
                                    variant="link"
                                    size="icon"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingCategory(category);
                                    }}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </div>
                              </CardHeader>
                              <CardContent>
                                <div className="space-y-2">
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Type:</span>
                                    <span className={`font-medium ${category.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                      {category.type.charAt(0).toUpperCase() + category.type.slice(1)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Transactions:</span>
                                    <span className="font-medium">{getCategoryTransactionCount(category.id)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Total:</span>
                                    <span className={`font-medium ${category.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                      {getCategoryTotal(category.id).toLocaleString("en-US", {
                                        style: "currency",
                                        currency: "USD",
                                      })}
                                    </span>
                                  </div>
                                  {category.parentId && (
                                    <div className="flex justify-between text-sm">
                                      <span className="text-muted-foreground">Parent:</span>
                                      <span className="font-medium">
                                        {categories.find(c => c.id === category.parentId)?.name || 'Unknown'}
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="w-full mt-3"
                                  onClick={() => setSelectedCategory(category.id)}
                                >
                                  View Details
                                </Button>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="overview" className="space-y-4">
                  <ScrollArea className="h-[550px] pr-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {topLevelCategories.map((category) => (
                        <div
                          key={category.id}
                          className="p-[5px] border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => setSelectedCategory(category.id)}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                            <h3 className="font-medium">{category.name}</h3>
                            <Button
                              variant="link"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingCategory(category);
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>{getCategoryTransactionCount(category.id)} transactions</span>
                            <span className={category.type === "income" ? "text-green-500" : ""}>
                              {getCategoryTotal(category.id).toLocaleString("en-US", {
                                style: "currency",
                                currency: "USD",
                              })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="income">
                  <ScrollArea className="h-[550px] pr-4">
                    <div className="space-y-4">
                      {filteredCategories
                        .filter((c) => c.type === "income")
                        .map((category) => (
                          <div
                            key={category.id}
                            className="p-[5px] border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                            onClick={() => setSelectedCategory(category.id)}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                              <h3 className="font-medium">{category.name}</h3>
                            </div>
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>{getCategoryTransactionCount(category.id)} transactions</span>
                              <span className="text-green-500">
                                {getCategoryTotal(category.id).toLocaleString("en-US", {
                                  style: "currency",
                                  currency: "USD",
                                })}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="expenses">
                  <ScrollArea className="h-[550px] pr-4">
                    <div className="space-y-4">
                      {filteredCategories
                        .filter((c) => c.type === "expense")
                        .map((category) => (
                          <div
                            key={category.id}
                            className="p-[5px] border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                            onClick={() => setSelectedCategory(category.id)}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: category.color }} />
                              <h3 className="font-medium">{category.name}</h3>
                            </div>
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>{getCategoryTransactionCount(category.id)} transactions</span>
                              <span>
                                {getCategoryTotal(category.id).toLocaleString("en-US", {
                                  style: "currency",
                                  currency: "USD",
                                })}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {selectedCategory && (
                  <TabsContent value="details">
                    <CategoryTransactionsList categoryId={selectedCategory} />
                  </TabsContent>
                )}
              </Tabs>
            </CardContent>
          </Card>
      </div>
    </div>
  )
}

