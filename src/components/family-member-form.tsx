"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Plus, Upload } from "lucide-react"
import { CreateFamilyMember } from "@/lib/schemas"

type FormMember = Omit<CreateFamilyMember, "userId">

interface FamilyMemberFormProps {
  member?: Partial<FormMember> & { id?: string }
  onSubmit: (data: FormMember) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const RELATIONSHIP_OPTIONS = [
  { value: "SPOUSE", label: "Spouse" },
  { value: "CHILD", label: "Child" },
  { value: "PARENT", label: "Parent" },
  { value: "SIBLING", label: "Sibling" },
  { value: "GRANDPARENT", label: "Grandparent" },
  { value: "GRANDCHILD", label: "Grandchild" },
  { value: "AUNT_UNCLE", label: "Aunt/Uncle" },
  { value: "NIECE_NEPHEW", label: "Niece/Nephew" },
  { value: "COUSIN", label: "Cousin" },
  { value: "IN_LAW", label: "In-law" },
  { value: "OTHER", label: "Other" },
]

type RelationshipValue = (typeof RELATIONSHIP_OPTIONS)[number]["value"]

type FormState = {
  name: string
  dateOfBirth: string
  relationship: RelationshipValue | ""
  tags: string[]
  profileImage: string
  groupId: string
}

export function FamilyMemberForm({ member, onSubmit, onCancel, isLoading }: FamilyMemberFormProps) {
  const NO_GROUP_VALUE = "none"

  const [formData, setFormData] = useState<FormState>({
    name: member?.name || "",
    dateOfBirth: member?.dateOfBirth || "",
    relationship: (member?.relationship as RelationshipValue) || "",
    tags: member?.tags || [],
    profileImage: member?.profileImage || "",
    groupId: member?.groupId || "",
  })

  const [newTag, setNewTag] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    // Basic validation
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Name is required"
    if (!formData.relationship) newErrors.relationship = "Relationship is required"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const relationship = formData.relationship as RelationshipValue

    try {
      await onSubmit({
        ...formData,
        relationship,
        name: formData.name.trim(),
        tags: formData.tags.filter((tag) => tag.trim() !== ""),
        dateOfBirth: formData.dateOfBirth || undefined,
        profileImage: formData.profileImage || undefined,
        groupId: formData.groupId || undefined,
      })
    } catch (error) {
      console.error("Error submitting form:", error)
    }
  }

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }))
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addTag()
    }
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{member?.id ? "Edit Family Member" : "Add Family Member"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Image */}
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={formData.profileImage} />
              <AvatarFallback className="text-lg">
                {formData.name.charAt(0).toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Label htmlFor="profileImage">Profile Image (Optional)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="profileImage"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.profileImage}
                  onChange={(e) => setFormData(prev => ({ ...prev, profileImage: e.target.value }))}
                />
                <Button type="button" variant="outline" size="icon">
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter full name"
              required
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
          </div>

          {/* Date of Birth */}
          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">Date of Birth (Optional)</Label>
            <Input
              id="dateOfBirth"
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
            />
          </div>

          {/* Relationship */}
          <div className="space-y-2">
            <Label htmlFor="relationship">Relationship *</Label>
            <Select
              value={formData.relationship}
              onValueChange={(value) => setFormData(prev => ({ ...prev, relationship: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select relationship" />
              </SelectTrigger>
              <SelectContent>
                {RELATIONSHIP_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.relationship && <p className="text-sm text-red-600">{errors.relationship}</p>}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags (Optional)</Label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a tag"
                className="flex-1"
              />
              <Button type="button" onClick={addTag} variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Group Assignment - This would be populated from API */}
          <div className="space-y-2">
            <Label htmlFor="groupId">Family Group (Optional)</Label>
            <Select
              value={formData.groupId || NO_GROUP_VALUE}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, groupId: value === NO_GROUP_VALUE ? "" : value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a family group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_GROUP_VALUE}>No Group</SelectItem>
                <SelectItem value="immediate">Immediate Family</SelectItem>
                <SelectItem value="extended">Extended Family</SelectItem>
                <SelectItem value="dependents">Dependents</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : member?.id ? "Update Member" : "Add Member"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}