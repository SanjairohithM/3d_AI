import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { ProjectProvider } from "@/lib/project-context"
import { FloatingChatButton } from "@/components/floating-chat-button"
import "./globals.css"

export const metadata: Metadata = {
  title: "3D AI Studio - Generate 3D Applications with AI",
  description: "Search Sketchfab models and generate complete React Three Fiber applications using AI",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ProjectProvider>
            {children}
            <FloatingChatButton />
            <Toaster />
          </ProjectProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
