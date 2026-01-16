"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MessageCircle, Users, Activity, Shield } from "lucide-react"

const categories = [
  {
    name: "Budgeting & Planning",
    description: "Share templates, ask for feedback, and compare envelopes.",
    postsToday: 8,
    lastActivity: "2m ago",
    icon: MessageCircle,
  },
  {
    name: "Investment Strategies",
    description: "Discuss long-term allocations, DCA tactics, and on-chain plays.",
    postsToday: 12,
    lastActivity: "14m ago",
    icon: Activity,
  },
  {
    name: "Tax & Legal",
    description: "Ask questions about compliance, filings, and entity structure.",
    postsToday: 3,
    lastActivity: "41m ago",
    icon: Shield,
  },
  {
    name: "General Discussion",
    description: "Hang out with other TinTin operators and share wins.",
    postsToday: 17,
    lastActivity: "just now",
    icon: Users,
  },
]

const recentPosts = [
  {
    title: "How are you modeling AI tool expenses?",
    author: "@piperlabs",
    category: "Budgeting & Planning",
    timeAgo: "12m ago",
  },
  {
    title: "Biweekly vs monthly DCA triggers",
    author: "@algojim",
    category: "Investment Strategies",
    timeAgo: "29m ago",
  },
  {
    title: "Preparing K-1s for DAO grants",
    author: "@sapphire",
    category: "Tax & Legal",
    timeAgo: "1h ago",
  },
]

export function CommunityForumPage() {
  return (
    <div className="p-6 space-y-8">
      <header className="space-y-2">
        <Badge variant="outline" className="rounded-full border-primary/40 text-xs uppercase tracking-wide">
          Community
        </Badge>
        <h1 className="text-3xl font-bold">Community Forum</h1>
        <p className="text-muted-foreground max-w-2xl">
          Connect with TinTin operators to swap budgeting tactics, automation recipes, and compliance advice. Everything
          is wallet verified to keep spam out.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {categories.map((category) => (
          <Card key={category.name} className="border-border/50">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <category.icon className="h-5 w-5 text-primary" />
                  {category.name}
                </CardTitle>
                <CardDescription>{category.description}</CardDescription>
              </div>
              <Badge variant="secondary" className="rounded-full">
                {category.postsToday} posts today
              </Badge>
            </CardHeader>
            <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Last activity {category.lastActivity}</span>
              <Button variant="outline" size="sm" className="rounded-full">
                Enter category
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent posts</h2>
          <Button variant="ghost" className="text-sm">
            View all threads →
          </Button>
        </div>
        <div className="grid gap-3">
          {recentPosts.map((post) => (
            <Card key={post.title} className="border-border/40">
              <CardContent className="flex flex-col gap-1 py-4">
                <div className="text-sm text-muted-foreground">{post.category}</div>
                <h3 className="text-lg font-semibold">{post.title}</h3>
                <div className="text-sm text-muted-foreground">
                  Posted by <span className="font-medium text-foreground">{post.author}</span> · {post.timeAgo}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}