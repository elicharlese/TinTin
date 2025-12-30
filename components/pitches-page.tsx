"use client"

import { useState, useCallback, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material"
import { Icon } from "@/components/Icon"
import { cn } from "@/lib/utils"

interface Deck {
  id: string
  name: string
  fileName: string
  fileSize: number
  createdAt: string
  totalViews: number
  uniqueViews: number
  avgTimeSpent: string
  downloads: number
  versions: DeckVersion[]
}

interface DeckVersion {
  id: string
  fileName: string
  uploadedAt: string
  fileSize: number
}

const MOCK_DECKS: Deck[] = []

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return "a few seconds ago"
  if (diffMins < 60) return `${diffMins} minutes ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays < 7) return `${diffDays} days ago`
  return date.toLocaleDateString()
}

function EmptyState({ onUpload }: { onUpload: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-12 max-w-2xl w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-48 h-32 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
              <div className="space-y-2 w-32">
                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-full" />
                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                <div className="flex gap-2 mt-4">
                  <div className="h-6 w-6 bg-slate-200 dark:bg-slate-700 rounded" />
                  <div className="h-6 w-6 bg-slate-200 dark:bg-slate-700 rounded" />
                  <div className="h-6 w-6 bg-slate-200 dark:bg-slate-700 rounded" />
                </div>
              </div>
            </div>
            <div className="absolute -right-4 -top-2 w-16 h-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded shadow-sm flex items-center justify-center">
              <Icon name="InsertDriveFile" size={24} className="text-slate-400" />
            </div>
          </div>
        </div>

        <h2 className="text-xl font-semibold mb-2">You haven&apos;t uploaded any decks yet</h2>
        <p className="text-muted-foreground mb-2">
          <span className="font-medium">Drag and drop</span> your deck file or select a PDF file from your computer below.
        </p>
        <p className="text-sm text-primary mb-6">
          <span className="font-medium">Pro tip</span> The pitch decks that have the highest engagement include 12 or less slides.
        </p>

        <Button onClick={onUpload} variant="outline" className="px-6">
          Upload your deck
        </Button>
      </div>
    </div>
  )
}

function DeckDetailView({
  deck,
  onBack,
  onUploadVersion,
}: {
  deck: Deck
  onBack: () => void
  onUploadVersion: () => void
}) {
  return (
    <div className="flex flex-col h-full text-foreground">
      {/* Breadcrumb header */}
      <div className="flex items-center gap-2 p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <Icon name="Close" size={20} />
        </Button>
        <span className="text-muted-foreground">Decks</span>
        <span className="text-muted-foreground">/</span>
        <span className="font-medium">{deck.name}</span>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Icon name="ContentCopy" size={16} className="mr-2" />
            Copy link
          </Button>
          <Button variant="outline" size="sm">
            <Icon name="Share" size={16} className="mr-2" />
            Share
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Deck info and analytics */}
          <div className="lg:col-span-2 space-y-6">
            {/* Deck title and stats */}
            <div className="flex flex-col md:flex-row md:items-start gap-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold">{deck.name}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Created {formatDate(deck.createdAt)}
                </p>
              </div>
              <div className="flex gap-6 text-center">
                <div>
                  <p className="text-2xl font-bold">{deck.totalViews || "-"}</p>
                  <p className="text-xs text-muted-foreground">Total views</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{deck.uniqueViews || "-"}</p>
                  <p className="text-xs text-muted-foreground">Unique views</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{deck.avgTimeSpent || "-"}</p>
                  <p className="text-xs text-muted-foreground">Time spent (avg)</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{deck.downloads || "-"}</p>
                  <p className="text-xs text-muted-foreground">Downloads</p>
                </div>
              </div>
            </div>

            {/* Analytics placeholder */}
            <Card className="p-8">
              <div className="flex flex-col items-center justify-center text-center py-8">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                  <Icon name="BarChart" size={32} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No analytics yet</h3>
                <p className="text-muted-foreground text-sm max-w-sm">
                  Share your deck with other people to start tracking its engagement
                </p>
                <Button variant="outline" className="mt-4">
                  <Icon name="OpenInNew" size={16} className="mr-2" />
                  View deck
                </Button>
              </div>
            </Card>
          </div>

          {/* Right column - Actions and upload history */}
          <div className="space-y-6">
            {/* Share card */}
            <Card className="p-4">
              <div className="flex items-start gap-2 mb-3">
                <span className="text-xs font-medium px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded">
                  Growth
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Use your custom domain to share your deck by upgrading your plan.
              </p>
              <Button variant="outline" className="w-full">
                Customize your domain
              </Button>
            </Card>

            {/* Upload new version */}
            <Card className="p-4">
              <div
                className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
                onClick={onUploadVersion}
              >
                <Icon name="CloudUpload" size={32} className="mx-auto text-slate-400 mb-2" />
                <p className="text-sm font-medium">Upload new version here</p>
              </div>
            </Card>

            {/* Upload history */}
            <Card className="p-4">
              <h3 className="font-medium mb-4">Upload history</h3>
              <div className="space-y-3">
                {deck.versions.map((version) => (
                  <div key={version.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon name="InsertDriveFile" size={16} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{version.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(version.uploadedAt)}
                      </p>
                      <Button variant="link" size="sm" className="h-auto p-0 text-primary">
                        <Icon name="Download" size={14} className="mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PitchesPage() {
  const [decks, setDecks] = useState<Deck[]>(MOCK_DECKS)
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null)
  const [isUploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [deckName, setDeckName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      if (file.type === "application/pdf") {
        setUploadFile(file)
        setDeckName(file.name.replace(".pdf", ""))
        setUploadDialogOpen(true)
      }
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      setUploadFile(file)
      setDeckName(file.name.replace(".pdf", ""))
      setUploadDialogOpen(true)
    }
  }, [])

  const handleUpload = () => {
    if (!uploadFile) return

    const newDeck: Deck = {
      id: `d${Date.now()}`,
      name: deckName || uploadFile.name.replace(".pdf", ""),
      fileName: uploadFile.name,
      fileSize: uploadFile.size,
      createdAt: new Date().toISOString(),
      totalViews: 0,
      uniqueViews: 0,
      avgTimeSpent: "-",
      downloads: 0,
      versions: [
        {
          id: "v1",
          fileName: uploadFile.name,
          uploadedAt: new Date().toISOString(),
          fileSize: uploadFile.size,
        },
      ],
    }

    setDecks((prev) => [newDeck, ...prev])
    setUploadDialogOpen(false)
    setUploadFile(null)
    setDeckName("")
  }

  const handleUploadVersion = () => {
    if (!selectedDeck) return
    fileInputRef.current?.click()
  }

  const openUploadDialog = () => {
    fileInputRef.current?.click()
  }

  // Detail view
  if (selectedDeck) {
    return (
      <DeckDetailView
        deck={selectedDeck}
        onBack={() => setSelectedDeck(null)}
        onUploadVersion={handleUploadVersion}
      />
    )
  }

  // List view
  return (
    <div
      className={cn(
        "flex flex-col h-full transition-colors text-foreground",
        isDragging && "bg-primary/5"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h1 className="text-2xl font-bold">Decks</h1>
        {decks.length > 0 && (
          <Button onClick={openUploadDialog}>
            <Icon name="Add" size={16} className="mr-2" />
            Upload Deck
          </Button>
        )}
      </div>

      {/* Content */}
      {decks.length === 0 ? (
        <EmptyState onUpload={openUploadDialog} />
      ) : (
        <div className="flex-1 overflow-auto p-4">
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ bgcolor: "transparent", backgroundImage: "none", borderRadius: 2 }}
          >
            <Table
              size="small"
              aria-label="Decks table"
              sx={{
                color: "var(--foreground)",
                "& .MuiTableCell-root": {
                  color: "var(--foreground)",
                  borderColor: "rgba(148, 163, 184, 0.2)",
                },
                "& thead .MuiTableCell-root": {
                  color: "var(--foreground)",
                },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }} align="right">
                    Target amount
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }} align="right">
                    Created
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "action.hover" }} align="center">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {decks.map((deck) => (
                  <TableRow
                    key={deck.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => setSelectedDeck(deck)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <Icon name="InsertDriveFile" size={16} className="text-slate-500" />
                        </div>
                        <span className="font-medium">{deck.name}</span>
                      </div>
                    </TableCell>
                    <TableCell align="right">
                      {formatFileSize(deck.fileSize)}
                    </TableCell>
                    <TableCell align="right">{formatDate(deck.createdAt)}</TableCell>
                    <TableCell align="center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedDeck(deck)
                          }}
                        >
                          <Icon name="Visibility" size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation()
                          }}
                        >
                          <Icon name="Edit" size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation()
                          }}
                        >
                          <Icon name="MoreHoriz" size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Upload Deck</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {uploadFile && (
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <Icon name="InsertDriveFile" size={24} className="text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{uploadFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(uploadFile.size)}
                  </p>
                </div>
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="deckName">Deck Name</Label>
              <Input
                id="deckName"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
                placeholder="Enter deck name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpload}>Upload</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
