"use client"

import Link from "next/link"
import { ArrowLeft, Home } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  const sphereRef = useRef<HTMLDivElement>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e
      const { innerWidth, innerHeight } = window
      
      // Normalize mouse position to range [-1, 1]
      const x = (clientX - innerWidth / 2) / (innerWidth / 2)
      const y = (clientY - innerHeight / 2) / (innerHeight / 2)
      
      setMousePosition({ x, y })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  // Calculate sphere rotation and tilt based on mouse position
  const rotateX = mousePosition.y * 20
  const rotateY = mousePosition.x * -20
  const tiltX = mousePosition.y * -5
  const tiltY = mousePosition.x * 5

  // Calculate glow intensity based on mouse distance from center
  const distance = Math.sqrt(mousePosition.x ** 2 + mousePosition.y ** 2)
  const glowIntensity = Math.min(distance * 0.8 + 0.2, 1)

  return (
    <main className="relative flex min-h-screen items-center justify-center px-6 py-16 overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-primary/20 via-accent/20 to-ai/20 transition-all duration-700 ease-out" />
      
      {/* Animated Sphere */}
      <div 
        ref={sphereRef}
        className="absolute z-10 w-64 h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 rounded-full bg-gradient-to-br from-primary via-accent to-ai shadow-2xl animate-spin"
        style={{
          animationDuration: `${15 - distance * 5}s`,
          transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          boxShadow: `0 0 ${glowIntensity * 60}px ${glowIntensity * 20}px hsla(var(--primary), ${glowIntensity * 0.6})`
        }}
      >
        {/* Inner Glow */}
        <div 
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle at ${50 + mousePosition.x * 20}% ${50 + mousePosition.y * 20}%, hsla(var(--primary-foreground), ${glowIntensity * 0.8}) 0%, hsla(var(--primary-foreground), 0) 70%)`,
            filter: `blur(${glowIntensity * 10}px)`
          }}
        />
        {/* Core */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary/80 via-accent/80 to-ai/80" />
      </div>

      {/* Content Container */}
      <div className="relative z-20 isolate flex flex-col items-center gap-8 max-w-3xl text-center">
        <div className="space-y-4">
          <p className="text-6xl md:text-8xl lg:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary via-accent to-ai tracking-tighter">
            404
          </p>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground">
            Page Not Found
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back on track.
          </p>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
          <Button 
            variant="default" 
            asChild 
            className="gap-2 px-6 py-3 text-base transition-all duration-300 hover:shadow-lg"
          >
            <Link href="/app">
              <Home className="h-4 w-4" aria-hidden />
              Dashboard
            </Link>
          </Button>
          <Button 
            variant="secondary" 
            asChild 
            className="gap-2 px-6 py-3 text-base transition-all duration-300 hover:shadow-lg"
          >
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Homepage
            </Link>
          </Button>
        </div>
      </div>

      {/* Background Particles */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white/20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${5 + Math.random() * 10}s infinite ease-in-out`,
              animationDelay: `${Math.random() * 5}s`
            }}
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px) scale(1);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-20px) translateX(10px) scale(1.2);
            opacity: 0.6;
          }
        }
        .animate-spin {
          animation: spin 15s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </main>
  )
}
