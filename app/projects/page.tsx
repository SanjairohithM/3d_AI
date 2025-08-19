"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Download, Trash2, Eye, Calendar, Code, Search, FolderOpen, Plus, ExternalLink } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { ModelDownloadManager } from "@/components/model-download-manager"
import { useProject } from "@/lib/project-context"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function ProjectsPage() {
  const { state, dispatch, getDownloadedModel } = useProject()
  const { toast } = useToast()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")

  const filteredProjects = state.projects.filter(
    (project) =>
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.model.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleDownloadProject = async (project: any) => {
    const downloadedModel = getDownloadedModel(project.model.uid)

    try {
      const response = await fetch("/api/download-project", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          modelId: project.model.uid,
          modelName: project.model.name,
          generatedCode: project.code,
          codeDescription: `AI-generated 3D scene for ${project.model.name}`,
          currentAnimation: project.conversation.find((msg: any) => msg.role === "user")?.content || "Custom animation",
          modelThumbnail: project.model.thumbnails.images[0]?.url,
          modelAuthor: project.model.user.displayName,
          projectTitle: project.name,
          conversationHistory: project.conversation,
          includeGLB: !!downloadedModel,
          glbData: downloadedModel ? await fetch(downloadedModel.glbUrl).then((r) => r.arrayBuffer()) : null,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create download package")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${project.name.replace(/[^a-zA-Z0-9]/g, "-")}.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: "Project Downloaded!",
        description: `Complete project package with ${downloadedModel ? "GLB model included" : "setup instructions"}`,
      })
    } catch (error) {
      console.error("Download error:", error)
      toast({
        title: "Download Failed",
        description: "Failed to create project package. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteProject = (projectId: string) => {
    dispatch({ type: "DELETE_PROJECT", payload: projectId })
    toast({
      title: "Project Deleted",
      description: "Project has been removed from your workspace",
    })
  }

  const handleViewProject = (project: any) => {
    dispatch({ type: "SET_CURRENT_PROJECT", payload: project })
    dispatch({ type: "SET_SELECTED_MODEL", payload: project.model })
    router.push("/generator")
  }

  const handleViewSandbox = (project: any) => {
    const params = new URLSearchParams({
      modelId: project.model.uid,
      modelName: project.model.name,
      code: encodeURIComponent(project.code),
      prompt: encodeURIComponent(project.conversation.find((msg: any) => msg.role === "user")?.content || ""),
      description: encodeURIComponent(`AI-generated 3D scene for ${project.model.name}`),
    })
    window.open(`/sandbox?${params.toString()}`, "_blank")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <FolderOpen className="h-8 w-8 text-primary" />
              My Projects
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your AI-generated 3D applications and download complete project packages
            </p>
          </div>
          <Button onClick={() => router.push("/")} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Projects List - 3 columns */}
          <div className="lg:col-span-3 space-y-6">
            {/* Search */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search projects..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Projects Grid */}
            {filteredProjects.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Projects Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? "No projects match your search."
                      : "Start by searching for a 3D model and generating your first project."}
                  </p>
                  <Button onClick={() => router.push("/")} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Create First Project
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredProjects.map((project) => {
                  const downloadedModel = getDownloadedModel(project.model.uid)
                  const lastUserMessage = project.conversation.filter((msg: any) => msg.role === "user").pop()

                  return (
                    <Card key={project.id} className="group hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-start gap-3">
                          <img
                            src={project.model.thumbnails.images[0]?.url || "/placeholder.svg"}
                            alt={project.model.name}
                            className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg truncate">{project.name}</CardTitle>
                            <CardDescription className="flex items-center gap-2">
                              <span>Model: {project.model.name}</span>
                              {downloadedModel && (
                                <Badge variant="default" className="bg-green-500 text-xs">
                                  GLB Downloaded
                                </Badge>
                              )}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {lastUserMessage && (
                          <div className="p-2 bg-muted rounded text-sm">
                            <strong>Last Prompt:</strong> {lastUserMessage.content.slice(0, 100)}
                            {lastUserMessage.content.length > 100 && "..."}
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {project.updatedAt.toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <Code className="h-3 w-3" />
                            {Math.floor(project.conversation.length / 2)} iterations
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewProject(project)}
                            className="flex-1"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleViewSandbox(project)}>
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDownloadProject(project)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteProject(project.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>

          {/* Sidebar - 1 column */}
          <div className="space-y-6">
            {/* Downloaded Models Manager */}
            <ModelDownloadManager showAll={true} />

            {/* Project Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Project Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Total Projects:</span>
                  <Badge variant="secondary">{state.projects.length}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Downloaded Models:</span>
                  <Badge variant="secondary">{state.downloadedModels.length}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Total Conversations:</span>
                  <Badge variant="secondary">
                    {state.projects.reduce((acc, p) => acc + Math.floor(p.conversation.length / 2), 0)}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Export Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">💡 Export Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>• Download models first for complete packages</p>
                <p>• Projects include full React Three Fiber setup</p>
                <p>• All dependencies and configs are included</p>
                <p>• Ready for deployment to Vercel, Netlify, etc.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
