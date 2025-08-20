"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Code, Play, Copy, Check } from "lucide-react"
import { CodeRenderer } from "@/components/code-renderer"
import { useToast } from "@/hooks/use-toast"

function SandboxContent() {
  const searchParams = useSearchParams()
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const modelId = searchParams.get("modelId")
  const modelName = searchParams.get("modelName")
  const code = searchParams.get("code") ? decodeURIComponent(searchParams.get("code")!) : ""
  const prompt = searchParams.get("prompt") ? decodeURIComponent(searchParams.get("prompt")!) : ""
  const description = searchParams.get("description") ? decodeURIComponent(searchParams.get("description")!) : ""

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast({
        title: "Code copied!",
        description: "The React Three Fiber code has been copied to your clipboard.",
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy code to clipboard.",
        variant: "destructive",
      })
    }
  }

  if (!modelId || !code) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Invalid Sandbox Session</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No animation data found. Please generate an animation first.
            </p>
            <Button onClick={() => window.close()}>Close Window</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => window.close()} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Close Sandbox
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Play className="h-6 w-6 text-purple-600" />
                3D Animation Sandbox
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                {modelName} • {prompt}
              </p>
            </div>
          </div>

          <Button onClick={copyCode} variant="outline" className="flex items-center gap-2 bg-transparent">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy Code"}
          </Button>
        </div>

        <div className="grid lg:grid-cols-1 gap-6 h-[calc(100vh-140px)]">
          {/* 3D Viewer - Takes up full width */}
          <div className="w-full">
            <Card className="h-full">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Play className="h-5 w-5 text-green-600" />
                  Generated Code Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[calc(100%-80px)]">
                <div className="h-full rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                  <CodeRenderer code={code} modelName={modelName || "Unknown Model"} />
                </div>

                {/* Animation Info */}
                <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <p className="text-sm font-medium text-purple-800 dark:text-purple-200">
                    🎬 Animation: <span className="font-normal">{prompt}</span>
                  </p>
                  {description && <p className="text-xs text-purple-600 dark:text-purple-300 mt-1">{description}</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SandboxPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading sandbox...</p>
          </div>
        </div>
      }
    >
      <SandboxContent />
    </Suspense>
  )
}
