"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Home, AlertTriangle, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-emerald-50/60 to-slate-50 p-6 text-foreground">
      <Card className="w-full max-w-md border border-emerald-100 shadow-lg bg-card/95 backdrop-blur">
        <CardHeader className="text-center space-y-3">
          <div className="flex justify-center">
            <AlertTriangle className="h-16 w-16 text-emerald-500" />
          </div>
          <CardTitle className="text-3xl font-bold text-foreground">404</CardTitle>
          <CardDescription className="text-muted-foreground">Page not found</CardDescription>
        </CardHeader>

        <CardContent className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            The page you are looking for doesn&apos;t exist or has been moved.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="bg-emerald-600 hover:bg-emerald-500 text-white">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Go Home
              </Link>
            </Button>

            <Button variant="outline" onClick={() => window.history.back()} className="border-emerald-200 text-emerald-800 hover:bg-emerald-50">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </div>
        </CardContent>

        <CardFooter className="flex justify-center border-t pt-4">
          <p className="text-sm text-muted-foreground">
            If you believe this is an error, please contact support.
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}