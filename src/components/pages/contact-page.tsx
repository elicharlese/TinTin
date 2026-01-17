"use client"

import { Mail, MessageSquare, Phone, Clock, MapPin, Send } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

const contactMethods = [
  {
    title: "Email Support",
    description: "Send us an email and we'll respond within 24 hours",
    icon: Mail,
    contact: "support@tintin.app",
    availability: "24/7",
  },
  {
    title: "Live Chat",
    description: "Chat with our support team in real-time",
    icon: MessageSquare,
    contact: "Available 9 AM - 6 PM EST",
    availability: "Mon-Fri",
  },
  {
    title: "Phone Support",
    description: "Speak directly with our customer service team",
    icon: Phone,
    contact: "+1 (555) 123-4567",
    availability: "Mon-Fri, 9 AM - 6 PM EST",
  },
]

const offices = [
  {
    city: "San Francisco",
    address: "123 Financial Street, Suite 456\nSan Francisco, CA 94105",
    phone: "+1 (555) 123-4567",
  },
  {
    city: "New York",
    address: "456 Wall Street, Floor 12\nNew York, NY 10005",
    phone: "+1 (555) 987-6543",
  },
]

export function ContactPage() {
  return (
    <div className="p-6 space-y-8">
      <header className="space-y-2">
        <Badge variant="outline" className="border-primary/30 text-primary">
          Support
        </Badge>
        <h1 className="text-3xl font-semibold">Contact Us</h1>
        <p className="text-muted-foreground max-w-3xl">
          Need help? We're here to assist you. Choose the best way to reach out to our team.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {contactMethods.map((method) => (
          <Card key={method.title} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <method.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">{method.title}</CardTitle>
                  <Badge variant="secondary" className="text-xs mt-1">
                    {method.availability}
                  </Badge>
                </div>
              </div>
              <CardDescription>{method.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium text-primary">{method.contact}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Send us a Message</CardTitle>
            <CardDescription>
              Fill out the form below and we'll get back to you as soon as possible.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="firstName" className="text-sm font-medium">
                  First Name
                </label>
                <Input id="firstName" placeholder="John" />
              </div>
              <div className="space-y-2">
                <label htmlFor="lastName" className="text-sm font-medium">
                  Last Name
                </label>
                <Input id="lastName" placeholder="Doe" />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input id="email" type="email" placeholder="john@example.com" />
            </div>
            <div className="space-y-2">
              <label htmlFor="subject" className="text-sm font-medium">
                Subject
              </label>
              <Input id="subject" placeholder="How can we help you?" />
            </div>
            <div className="space-y-2">
              <label htmlFor="message" className="text-sm font-medium">
                Message
              </label>
              <Textarea
                id="message"
                placeholder="Tell us more about your question or issue..."
                rows={5}
              />
            </div>
            <Button className="w-full">
              <Send className="h-4 w-4 mr-2" />
              Send Message
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Support Hours
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Monday - Friday</span>
                <span className="text-sm font-medium">9:00 AM - 6:00 PM EST</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Saturday</span>
                <span className="text-sm font-medium">10:00 AM - 4:00 PM EST</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Sunday</span>
                <span className="text-sm font-medium">Closed</span>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Emergency support available 24/7 for critical account issues.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Our Offices
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {offices.map((office) => (
                <div key={office.city} className="space-y-2">
                  <h4 className="font-medium">{office.city}</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {office.address}
                  </p>
                  <p className="text-sm font-medium">{office.phone}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}