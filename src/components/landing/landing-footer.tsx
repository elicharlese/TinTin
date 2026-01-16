import React from "react"
import Link from "next/link"
import { DollarSign } from "lucide-react"

export default function LandingFooter() {
  return (
    <footer className="bg-muted/30 py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-6 md:mb-0">
            <DollarSign className="h-8 w-8 text-primary mr-2" />
            <span className="text-2xl font-bold">TinTin</span>
          </div>

          <div className="flex gap-8">
            <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="/help" className="text-muted-foreground hover:text-foreground transition-colors">
              Help
            </Link>
            <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} TinTin. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
