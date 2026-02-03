"use client"

import React, { useMemo, useState } from "react"
import AppLayout from "@/components/app-layout"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tag } from "lucide-react"

type TagItem = {
  id: string
  name: string
  count: number
  colorClass: string
}

const colorOptions = [
  { label: "Emerald", className: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-200" },
  { label: "Blue", className: "bg-blue-500/20 text-blue-700 dark:text-blue-200" },
  { label: "Amber", className: "bg-amber-500/20 text-amber-700 dark:text-amber-200" },
  { label: "Rose", className: "bg-rose-500/20 text-rose-700 dark:text-rose-200" },
]

const initialTags: TagItem[] = [
  { id: "work", name: "Work", count: 12, colorClass: colorOptions[0].className },
  { id: "personal", name: "Personal", count: 7, colorClass: colorOptions[1].className },
  { id: "finance", name: "Finance", count: 5, colorClass: colorOptions[2].className },
  { id: "health", name: "Health", count: 4, colorClass: colorOptions[3].className },
]

export default function TagsPage() {
  const [tags, setTags] = useState<TagItem[]>(initialTags)
  const [search, setSearch] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<TagItem | null>(null)
  const [formState, setFormState] = useState({ name: "", count: 0, colorClass: colorOptions[0].className })

  const filteredTags = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return tags
    return tags.filter((t) => t.name.toLowerCase().includes(term))
  }, [search, tags])

  const openCreate = () => {
    setEditingTag(null)
    setFormState({ name: "", count: 0, colorClass: colorOptions[0].className })
    setIsDialogOpen(true)
  }

  const openEdit = (tag: TagItem) => {
    setEditingTag(tag)
    setFormState({ name: tag.name, count: tag.count, colorClass: tag.colorClass })
    setIsDialogOpen(true)
  }

  const handleRemove = (tagId: string) => {
    setTags((prev) => prev.filter((t) => t.id !== tagId))
  }

  const handleSubmit = () => {
    if (!formState.name.trim()) return
    if (editingTag) {
      setTags((prev) =>
        prev.map((t) =>
          t.id === editingTag.id ? { ...t, name: formState.name.trim(), count: formState.count, colorClass: formState.colorClass } : t,
        ),
      )
    } else {
      const id = `${formState.name.trim().toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`
      setTags((prev) => [...prev, { id, name: formState.name.trim(), count: formState.count, colorClass: formState.colorClass }])
    }
    setIsDialogOpen(false)
  }

  return (
    <AppLayout>
      <main className="p-4 md:p-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Tag className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-semibold">Tags</h1>
              <p className="text-sm text-muted-foreground">Organize items across the app with shared labels.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Input placeholder="Search tags" className="w-48" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button onClick={openCreate}>Add Tag</Button>
          </div>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTags.map((tag) => (
            <Card key={tag.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{tag.name}</h3>
                <Badge variant="secondary" className={tag.colorClass}>{tag.count}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Used across tasks, alerts, and insights.</p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => openEdit(tag)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => handleRemove(tag.id)}>Remove</Button>
              </div>
            </Card>
          ))}
          {!filteredTags.length && (
            <Card className="p-6 text-center text-sm text-muted-foreground">
              No tags found. Try a different search or add a new tag.
            </Card>
          )}
        </section>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingTag ? "Edit Tag" : "Add Tag"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="tag-name">Name</Label>
                <Input
                  id="tag-name"
                  value={formState.name}
                  onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Travel"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tag-count">Usage count</Label>
                <Input
                  id="tag-count"
                  type="number"
                  min={0}
                  value={formState.count}
                  onChange={(e) => setFormState((prev) => ({ ...prev, count: Number(e.target.value) }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="grid grid-cols-2 gap-2">
                  {colorOptions.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setFormState((prev) => ({ ...prev, colorClass: opt.className }))}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                        formState.colorClass === opt.className ? "border-primary bg-primary/5" : "border-border bg-muted/50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className={`h-4 w-4 rounded-full ${opt.className.replace("text-", "bg-")}`}></span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter className="flex gap-2 sm:gap-3">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1 sm:flex-none">
                Cancel
              </Button>
              <Button onClick={handleSubmit} className="flex-1 sm:flex-none">
                {editingTag ? "Save" : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </AppLayout>
  )
}
