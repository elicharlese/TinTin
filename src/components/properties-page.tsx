"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
} from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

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

  const getStatusColor = (status: PropertyHealthStatus) => {
    switch (status) {
      case "healthy":
        return "bg-green-100 text-green-800 hover:bg-green-200"
      case "needs-attention":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
      case "critical":
        return "bg-red-100 text-red-800 hover:bg-red-200"
    }
  }

  const moveProperty = (propertyId: string, newStatus: PropertyHealthStatus) => {
    setProperties(properties.map(prop =>
      prop.id === propertyId ? { ...prop, status: newStatus } : prop
    ))
  }

  const columns: { key: PropertyHealthStatus; title: string; description: string }[] = [
    { key: "healthy", title: "Healthy", description: "Properties in good condition" },
    { key: "needs-attention", title: "Needs Attention", description: "Properties requiring maintenance" },
    { key: "critical", title: "Critical", description: "Properties needing immediate action" },
  ]

  return (
    <div className="flex-1 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Properties</h2>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Property
        </Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="legal-docs">Legal Docs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {columns.map((column) => (
              <Card key={column.key} className="border transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(column.key)}
                    <CardTitle className="text-lg">{column.title}</CardTitle>
                  </div>
                  <CardDescription>{column.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {properties
                        .filter((property) => property.status === column.key)
                        .map((property) => (
                          <Card key={property.id} className="border border-border/40">
                            <CardHeader className="pb-2">
                              <div className="flex items-start justify-between">
                                <div className="space-y-1">
                                  <CardTitle className="text-sm font-medium">{property.name}</CardTitle>
                                  <CardDescription className="text-xs">{property.address}</CardDescription>
                                </div>
                                <Badge className={getStatusColor(property.status)}>
                                  {property.status.replace("-", " ")}
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <div className="space-y-3">
                                <div className="text-xs text-muted-foreground">
                                  <strong>Type:</strong> {property.type}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  <strong>Value:</strong> ${property.value.toLocaleString()}
                                </div>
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
                                <div className="flex gap-1">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => moveProperty(property.id, "healthy")}
                                    disabled={property.status === "healthy"}
                                  >
                                    Healthy
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => moveProperty(property.id, "needs-attention")}
                                    disabled={property.status === "needs-attention"}
                                  >
                                    Attention
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => moveProperty(property.id, "critical")}
                                    disabled={property.status === "critical"}
                                  >
                                    Critical
                                  </Button>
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
    </div>
  )
}