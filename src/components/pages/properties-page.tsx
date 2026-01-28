"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Home,
  Plus,
  ChevronDown,
  FileText,
  User,
  Phone,
  Mail,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Share2,
  Printer,
  Pencil,
  Trash2,
} from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type PropertyHealthStatus = "healthy" | "needs-attention" | "critical"

interface Property {
  id: string
  name: string
  address: string
  type: string
  value: number
  status: PropertyHealthStatus
  pointsOfContact: {
    name: string
    role: string
    phone: string
    email: string
  }[]
  lastInspection: string
  nextMaintenance: string
}

interface LegalDoc {
  id: string
  title: string
  type: string
  date: string
  status: string
}

export function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([
    {
      id: "1",
      name: "Primary Residence",
      address: "123 Main St, Anytown, USA",
      type: "Single Family Home",
      value: 450000,
      status: "healthy",
      pointsOfContact: [
        {
          name: "John Smith",
          role: "Property Manager",
          phone: "(555) 123-4567",
          email: "john.smith@example.com",
        },
        {
          name: "Jane Doe",
          role: "Maintenance Contact",
          phone: "(555) 987-6543",
          email: "jane.doe@example.com",
        },
      ],
      lastInspection: "2024-01-15",
      nextMaintenance: "2024-06-15",
    },
    {
      id: "2",
      name: "Investment Property",
      address: "456 Oak Ave, Somewhere, USA",
      type: "Apartment Building",
      value: 750000,
      status: "needs-attention",
      pointsOfContact: [
        {
          name: "Bob Johnson",
          role: "Tenant Liaison",
          phone: "(555) 456-7890",
          email: "bob.johnson@example.com",
        },
      ],
      lastInspection: "2023-11-20",
      nextMaintenance: "2024-04-20",
    },
    {
      id: "3",
      name: "Vacation Home",
      address: "789 Beach Rd, Coast City, USA",
      type: "Condo",
      value: 325000,
      status: "critical",
      pointsOfContact: [
        {
          name: "Alice Brown",
          role: "Property Caretaker",
          phone: "(555) 321-0987",
          email: "alice.brown@example.com",
        },
      ],
      lastInspection: "2023-08-10",
      nextMaintenance: "2024-02-10",
    },
  ])

  const [legalDocs] = useState<LegalDoc[]>([
    {
      id: "1",
      title: "Deed - Primary Residence",
      type: "Property Deed",
      date: "2020-03-15",
      status: "Active",
    },
    {
      id: "2",
      title: "Mortgage Agreement - Primary Residence",
      type: "Loan Document",
      date: "2020-03-15",
      status: "Active",
    },
    {
      id: "3",
      title: "Insurance Policy - Primary Residence",
      type: "Insurance",
      date: "2024-01-01",
      status: "Active",
    },
    {
      id: "4",
      title: "Tax Assessment - Investment Property",
      type: "Tax Document",
      date: "2023-12-31",
      status: "Filed",
    },
  ])

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [condensedView, setCondensedView] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [formState, setFormState] = useState<Omit<Property, "id">>({
    name: "",
    address: "",
    type: "",
    value: 0,
    status: "healthy",
    pointsOfContact: [],
    lastInspection: "",
    nextMaintenance: "",
  })

  const getStatusIcon = (status: PropertyHealthStatus) => {
    switch (status) {
      case "healthy":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "needs-attention":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
    }
  }

  const statusTokens: Record<PropertyHealthStatus, { label: string; className: string }> = {
    healthy: { label: "healthy", className: "status-pill status-pill--healthy" },
    "needs-attention": { label: "needs attention", className: "status-pill status-pill--warning" },
    critical: { label: "critical", className: "status-pill status-pill--critical" },
  }

  const renderStatusTag = (status: PropertyHealthStatus) => {
    const token = statusTokens[status]
    return (
      <span className={token.className}>
        <span className="status-pill__dot" aria-hidden />
        {token.label}
      </span>
    )
  }

  const moveProperty = (propertyId: string, newStatus: PropertyHealthStatus) => {
    setProperties(properties.map(prop =>
      prop.id === propertyId ? { ...prop, status: newStatus } : prop
    ))
  }

  const handleDeleteProperty = (propertyId: string) => {
    setProperties((prev) => prev.filter((property) => property.id !== propertyId))
  }

  const openAddProperty = () => {
    setEditingProperty(null)
    setFormState({
      name: "",
      address: "",
      type: "",
      value: 0,
      status: "healthy",
      pointsOfContact: [],
      lastInspection: "",
      nextMaintenance: "",
    })
    setIsFormOpen(true)
  }

  const openEditProperty = (property: Property) => {
    setEditingProperty(property)
    setFormState({
      name: property.name,
      address: property.address,
      type: property.type,
      value: property.value,
      status: property.status,
      pointsOfContact: property.pointsOfContact,
      lastInspection: property.lastInspection,
      nextMaintenance: property.nextMaintenance,
    })
    setIsFormOpen(true)
  }

  const handleContactChange = (index: number, field: keyof Property["pointsOfContact"][number], value: string) => {
    setFormState((prev) => {
      const contacts = [...prev.pointsOfContact]
      contacts[index] = { ...contacts[index], [field]: value }
      return { ...prev, pointsOfContact: contacts }
    })
  }

  const addContactField = () => {
    setFormState((prev) => ({
      ...prev,
      pointsOfContact: [...prev.pointsOfContact, { name: "", role: "", phone: "", email: "" }],
    }))
  }

  const removeContactField = (index: number) => {
    setFormState((prev) => ({
      ...prev,
      pointsOfContact: prev.pointsOfContact.filter((_, contactIndex) => contactIndex !== index),
    }))
  }

  const handleFormSubmit = () => {
    const contacts = formState.pointsOfContact.filter((contact) => contact.name.trim())
    if (!editingProperty) {
      const newProperty: Property = {
        id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
        ...formState,
        pointsOfContact: contacts,
      }
      setProperties((prev) => [...prev, newProperty])
    } else {
      setProperties((prev) =>
        prev.map((property) =>
          property.id === editingProperty.id ? { ...editingProperty, ...formState, pointsOfContact: contacts } : property,
        ),
      )
    }
    setIsFormOpen(false)
  }

  const columns = useMemo<{ key: PropertyHealthStatus; title: string; description: string }[]>(
    () => [
      { key: "healthy", title: "Healthy", description: "Properties in good condition" },
      { key: "needs-attention", title: "Needs Attention", description: "Properties requiring maintenance" },
      { key: "critical", title: "Critical", description: "Properties needing immediate action" },
    ],
    [],
  )

  const columnProperties = useMemo(
    () =>
      columns.map((column) => ({
        ...column,
        items: properties.filter((property) => property.status === column.key),
      })),
    [properties, columns],
  )

  return (
    <div className="flex-1 space-y-6">
      <header className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Properties</h2>
            <p className="text-sm text-muted-foreground">Track health, contacts, and legal docs for every asset.</p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <Button className="gap-2" onClick={openAddProperty}>
              <Plus className="h-4 w-4" />
              Add Property
            </Button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Condensed view</span>
              <Switch checked={condensedView} onCheckedChange={setCondensedView} />
            </div>
          </div>
        </div>
      </header>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="legal-docs">Legal Docs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {columnProperties.map((column) => (
              <Card key={column.key} className="border transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(column.key)}
                    <CardTitle className="text-lg">{column.title}</CardTitle>
                  </div>
                  <CardDescription>{column.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96 scrollarea-hide-scrollbar" hideScrollbar>
                    <div className="space-y-3">
                      {column.items.map((property) => (
                        <Card key={property.id} className="border border-border/40">
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                              <div className="space-y-1">
                                <CardTitle className="text-sm font-medium">{property.name}</CardTitle>
                                <CardDescription className="text-xs">{property.address}</CardDescription>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button variant="ghost" size="icon" onClick={() => openEditProperty(property)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-500 hover:text-red-600"
                                  onClick={() => handleDeleteProperty(property.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0 flex flex-col h-full">
                            <div className="space-y-3">
                              <div className="text-xs text-muted-foreground">
                                <strong>Type:</strong> {property.type}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                <strong>Value:</strong> ${property.value.toLocaleString()}
                              </div>
                              {!condensedView && (
                                <div className="space-y-2">
                                  <Label className="text-xs font-medium">Points of Contact</Label>
                                  {property.pointsOfContact.map((contact, index) => (
                                    <div key={index} className="rounded-md bg-muted/50 p-2 text-xs">
                                      <div className="font-medium">{contact.name}</div>
                                      <div className="text-muted-foreground">{contact.role}</div>
                                      <div className="flex items-center gap-1 mt-1">
                                        <Phone className="h-3 w-3" />
                                        <span>{contact.phone}</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Mail className="h-3 w-3" />
                                        <span>{contact.email}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <div className="mt-auto flex items-center justify-between gap-2 text-xs">
                                {renderStatusTag(property.status)}
                                <Select
                                  value={property.status}
                                  onValueChange={(value) => moveProperty(property.id, value as PropertyHealthStatus)}
                                >
                                  <SelectTrigger className="h-7 w-40 text-xs">
                                    <SelectValue placeholder="Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {columns.map((columnOption) => (
                                      <SelectItem key={columnOption.key} value={columnOption.key}>
                                        {columnOption.title}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="legal-docs" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Legal Documents</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Printer className="mr-2 h-4 w-4" />
                Print All
              </Button>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Download All
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {legalDocs.map((doc) => (
              <Card key={doc.id} className="border transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <CardTitle className="text-base">{doc.title}</CardTitle>
                        <CardDescription>{doc.type}</CardDescription>
                      </div>
                    </div>
                    <Badge variant="secondary">{doc.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      Last updated: {new Date(doc.date).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProperty ? "Edit Property" : "Add Property"}</DialogTitle>
            <DialogDescription>Maintain your property details for quick reference.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="property-name">Name</Label>
              <Input
                id="property-name"
                value={formState.name}
                onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="property-address">Address</Label>
              <Textarea
                id="property-address"
                value={formState.address}
                onChange={(e) => setFormState((prev) => ({ ...prev, address: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="property-type">Type</Label>
                <Input
                  id="property-type"
                  value={formState.type}
                  onChange={(e) => setFormState((prev) => ({ ...prev, type: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="property-value">Value</Label>
                <Input
                  id="property-value"
                  type="number"
                  value={formState.value}
                  onChange={(e) => setFormState((prev) => ({ ...prev, value: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label>Status</Label>
                <Select
                  value={formState.status}
                  onValueChange={(value) => setFormState((prev) => ({ ...prev, status: value as PropertyHealthStatus }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((column) => (
                      <SelectItem key={column.key} value={column.key}>
                        {column.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="property-last-inspection">Last inspection</Label>
                <Input
                  id="property-last-inspection"
                  type="date"
                  value={formState.lastInspection}
                  onChange={(e) => setFormState((prev) => ({ ...prev, lastInspection: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="property-next-maintenance">Next maintenance</Label>
                <Input
                  id="property-next-maintenance"
                  type="date"
                  value={formState.nextMaintenance}
                  onChange={(e) => setFormState((prev) => ({ ...prev, nextMaintenance: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Points of contact</Label>
                <Button type="button" size="sm" variant="outline" onClick={addContactField}>
                  Add contact
                </Button>
              </div>
              {formState.pointsOfContact.length === 0 && (
                <p className="text-xs text-muted-foreground">No contacts yet. Add one to keep important info handy.</p>
              )}
              {formState.pointsOfContact.map((contact, index) => (
                <Card key={index} className="p-3">
                  <div className="grid gap-2 md:grid-cols-2">
                    <Input
                      placeholder="Name"
                      value={contact.name}
                      onChange={(e) => handleContactChange(index, "name", e.target.value)}
                    />
                    <Input
                      placeholder="Role"
                      value={contact.role}
                      onChange={(e) => handleContactChange(index, "role", e.target.value)}
                    />
                    <Input
                      placeholder="Phone"
                      value={contact.phone}
                      onChange={(e) => handleContactChange(index, "phone", e.target.value)}
                    />
                    <Input
                      placeholder="Email"
                      value={contact.email}
                      onChange={(e) => handleContactChange(index, "email", e.target.value)}
                    />
                  </div>
                  <div className="mt-2 flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() => removeContactField(index)}
                    >
                      Remove
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleFormSubmit}>{editingProperty ? "Save changes" : "Add property"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}