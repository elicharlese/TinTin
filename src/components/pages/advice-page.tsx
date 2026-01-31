"use client"

import type React from "react"

import Image from "next/image"
import { useState } from "react"
import {
  Search,
  BookOpen,
  TrendingUp,
  PiggyBank,
  CreditCard,
  Target,
  Calculator,
  Download,
  ExternalLink,
  Mail,
  Share2,
  Calendar,
  User,
  Tag,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// Mock data for articles
const categories = [
  { id: "budgeting", name: "Budgeting", icon: BookOpen },
  { id: "investing", name: "Investing", icon: TrendingUp },
  { id: "saving", name: "Saving Strategies", icon: PiggyBank },
  { id: "debt", name: "Debt Management", icon: CreditCard },
  { id: "retirement", name: "Retirement Planning", icon: Target },
]

const fallbackImage = "/placeholder.jpg"

const featuredArticle = {
  id: 1,
  title: "The Ultimate Guide to Early Retirement: Strategies That Work",
  summary: "Discover proven methods to accelerate your path to financial independence and retire earlier than you thought possible.",
  image: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1200&q=80",
  author: "Sarah Johnson",
  date: "2024-01-15",
  tags: ["Advanced", "Retirement Planning"],
  category: "retirement",
}

const articles = [
  {
    id: 2,
    title: "Zero-Based Budgeting: A Beginner's Guide",
    excerpt: "Learn how to create a budget where every dollar has a job, ensuring your money works for you.",
    image: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80",
    author: "Mike Chen",
    date: "2024-01-10",
    tags: ["Beginner", "Budgeting"],
    category: "budgeting",
  },
  {
    id: 3,
    title: "Index Funds vs. ETFs: Which is Right for You?",
    excerpt: "Understanding the differences between these popular investment vehicles and how to choose.",
    image: "https://images.unsplash.com/photo-1454165205744-3b78555e5572?auto=format&fit=crop&w=800&q=80",
    author: "Lisa Rodriguez",
    date: "2024-01-08",
    tags: ["Intermediate", "Investing"],
    category: "investing",
  },
  {
    id: 4,
    title: "Building an Emergency Fund: How Much Do You Really Need?",
    excerpt: "Calculate the right emergency fund size for your situation and learn strategies to build it quickly.",
    image: "/placeholder.jpg",
    author: "David Kim",
    date: "2024-01-05",
    tags: ["Beginner", "Saving Strategies"],
    category: "saving",
  },
  {
    id: 5,
    title: "Debt Snowball vs. Debt Avalanche: Which Method Wins?",
    excerpt: "Compare two popular debt payoff strategies and find out which one might work best for you.",
    image: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80",
    author: "Emma Thompson",
    date: "2024-01-03",
    tags: ["Intermediate", "Debt Management"],
    category: "debt",
  },
  {
    id: 6,
    title: "Maximizing Your 401(k): Tips for Early Retirees",
    excerpt: "Advanced strategies for leveraging retirement accounts to achieve financial independence sooner.",
    image: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80",
    author: "Robert Wilson",
    date: "2024-01-01",
    tags: ["Advanced", "Retirement Planning"],
    category: "retirement",
  },
]

type ImageWithFallbackProps = {
  src: string
  alt: string
  sizes?: string
  priority?: boolean
  className?: string
}

function ImageWithFallback({ src, alt, sizes, priority, className }: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false)

  return (
    <Image
      src={hasError ? fallbackImage : src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
      onError={() => setHasError(true)}
    />
  )
}

const resources = [
  {
    title: "Retirement Savings Calculator",
    description: "Calculate how much you need to save for retirement",
    icon: Calculator,
    type: "calculator",
  },
  {
    title: "Budget Template Download",
    description: "Free Excel template for monthly budgeting",
    icon: Download,
    type: "download",
  },
  {
    title: "Investment Risk Assessment",
    description: "Determine your risk tolerance for investing",
    icon: TrendingUp,
    type: "tool",
  },
  {
    title: "Debt Payoff Calculator",
    description: "Plan your debt elimination strategy",
    icon: CreditCard,
    type: "calculator",
  },
]

type AdvicePageProps = {
  variant?: "standalone" | "embedded"
}

export function AdvicePage({ variant = "standalone" }: AdvicePageProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const filteredArticles = articles.filter((article) => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || article.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div
      className={cn(
        variant === "standalone"
          ? "min-h-screen bg-gradient-to-br from-background via-background to-background"
          : "rounded-3xl border border-border/60 bg-card/50"
      )}
    >
      {/* Header with Navigation */}
      <header
        className={cn(
          "border-b shadow-sm",
          variant === "standalone" ? "bg-card" : "bg-card rounded-t-3xl"
        )}
      >
        <div className={cn(
          "mx-auto",
          variant === "standalone" ? "max-w-7xl px-4 sm:px-6 lg:px-8" : "px-6"
        )}>
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-foreground">Financial Resources Hub</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                    className={cn(
                      "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      selectedCategory === category.id
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{category.name}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </header>

      <div className={cn(
        variant === "standalone"
          ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
          : "px-6 py-6"
      )}>
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md mx-auto">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5"
              stroke="none"
              fill="currentColor"
            />
            <Input
              type="text"
              placeholder="Search articles by keyword or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 w-full rounded-full border border-border focus:border-primary focus:ring-primary"
            />
          </div>
        </div>

        {/* Hero Section */}
        <section className="mb-12">
          <Card className="overflow-hidden bg-gradient-to-r from-primary to-primary/70 text-primary-foreground">
            <div className="md:flex">
              <div className="md:flex-shrink-0">
                <div className="relative h-48 w-full md:h-full md:w-48">
                  <ImageWithFallback
                    src={featuredArticle.image}
                    alt={featuredArticle.title}
                    sizes="(max-width: 768px) 100vw, 240px"
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
              <div className="p-8 space-y-3">
                <div className="flex items-center space-x-2 mb-2">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    Featured
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    {featuredArticle.tags[0]}
                  </Badge>
                </div>
                <h2 className="text-3xl font-bold mb-4">{featuredArticle.title}</h2>
                <p className="text-primary-foreground/80 mb-6 text-lg">{featuredArticle.summary}</p>
                <div className="flex items-center space-x-4 mb-6 text-primary-foreground/90">
                  <div className="flex items-center space-x-2 text-sm">
                    <User className="h-4 w-4" />
                    <span>{featuredArticle.author}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(featuredArticle.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <Button className="bg-background text-primary hover:bg-primary/10 font-semibold">
                  Read More
                </Button>
              </div>
            </div>
          </Card>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <main className="lg:col-span-3">
            <h2 className="text-2xl font-bold text-foreground mb-6">Latest Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredArticles.map((article) => (
                <Card key={article.id} className="overflow-hidden hover:shadow-lg transition-shadow bg-card border-border/60">
                  <div className="relative h-48 w-full">
                    <ImageWithFallback
                      src={article.image}
                      alt={article.title}
                      sizes="(max-width: 768px) 100vw, 600px"
                      className="object-cover"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="text-xs">
                        {article.tags[0]}
                      </Badge>
                      <span className="text-sm text-muted-foreground">{new Date(article.date).toLocaleDateString()}</span>
                    </div>
                    <CardTitle className="text-lg">{article.title}</CardTitle>
                    <CardDescription>{article.excerpt}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <User className="h-4 w-4" />
                        <span>{article.author}</span>
                      </div>
                      <Button variant="outline" size="sm">
                        Read More
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </main>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="space-y-6">
              {/* Resources Section */}
              <Card className="bg-card border-border/60">
                <CardHeader>
                  <CardTitle className="text-lg">Resources & Tools</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {resources.map((resource, index) => {
                    const Icon = resource.icon
                    return (
                      <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted transition-colors">
                        <Icon className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <h4 className="font-medium text-sm">{resource.title}</h4>
                          <p className="text-xs text-muted-foreground">{resource.description}</p>
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              {/* Newsletter CTA */}
              <Card className="bg-gradient-to-r from-primary to-primary/70 text-primary-foreground">
                <CardContent className="p-6">
                  <Mail className="h-8 w-8 mb-4" />
                  <h3 className="text-lg font-bold mb-2">Stay Updated</h3>
                  <p className="text-sm mb-4 opacity-90">
                    Get the latest financial tips and strategies delivered to your inbox.
                  </p>
                  <Button className="w-full bg-background text-primary hover:bg-primary/10">
                    Subscribe to Newsletter
                  </Button>
                </CardContent>
              </Card>

              {/* Social Sharing */}
              <Card className="bg-card border-border/60">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <Share2 className="h-5 w-5" />
                    <span>Share This Hub</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Twitter
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      LinkedIn
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Facebook
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

