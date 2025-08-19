"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Download, Trash2, CheckCircle, Loader2, HardDrive } from "lucide-react"
import { useProject } from "@/lib/project-context"
import { useToast } from "@/hooks/use-toast"
import { formatBytes } from "@/lib/utils"

interface ModelDownloadManagerProps {
  modelId?: string
  showAll?: boolean
}

export function ModelDownloadManager({ modelId, showAll = false }: ModelDownloadManagerProps) {
  const { state, downloadModel, getDownloadedModel, dispatch } = useProject()
  const { toast } = useToast()

  const handleDownload = async (model: any) => {
    try {
      await downloadModel(model)
      toast({
        title: "Model Downloaded!",
        description: `${model.name} is now available locally`,
      })
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download the GLB model. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleRemove = (downloadedModelId: string) => {
    dispatch({ type: "REMOVE_DOWNLOADED_MODEL", payload: downloadedModelId })
    toast({
      title: "Model Removed",
      description: "Downloaded model has been removed from local storage",
    })
  }

  // Show specific model download status
  if (modelId && !showAll) {
    const model = state.selectedModel || state.searchResults.find((m) => m.uid === modelId)
    if (!model) return null

    const downloadedModel = getDownloadedModel(modelId)
    const downloadProgress = state.downloadProgress[modelId]
    const isDownloading = downloadProgress !== undefined

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Model Storage
          </CardTitle>
          <CardDescription>Download GLB file for local use in generated applications</CardDescription>
        </CardHeader>
        <CardContent>
          {downloadedModel ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="font-medium">Model Downloaded</span>
                <Badge variant="secondary">{formatBytes(downloadedModel.fileSize)}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Downloaded on {downloadedModel.downloadedAt.toLocaleDateString()}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleRemove(downloadedModel.id)}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Remove
                </Button>
              </div>
            </div>
          ) : isDownloading ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Downloading GLB file...</span>
              </div>
              <Progress value={downloadProgress} className="w-full" />
              <p className="text-sm text-muted-foreground">{Math.round(downloadProgress)}% complete</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Download the GLB file to use it directly in your generated applications
              </p>
              <Button onClick={() => handleDownload(model)} className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Download GLB Model
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  // Show all downloaded models
  if (showAll) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Downloaded Models ({state.downloadedModels.length})
          </CardTitle>
          <CardDescription>Manage your locally stored GLB model files</CardDescription>
        </CardHeader>
        <CardContent>
          {state.downloadedModels.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No models downloaded yet</p>
          ) : (
            <div className="space-y-4">
              {state.downloadedModels.map((downloadedModel) => (
                <div key={downloadedModel.id} className="flex items-center gap-4 p-3 border rounded-lg">
                  <img
                    src={downloadedModel.model.thumbnails.images[0]?.url || "/placeholder.svg"}
                    alt={downloadedModel.model.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{downloadedModel.model.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {formatBytes(downloadedModel.fileSize)} • {downloadedModel.downloadedAt.toLocaleDateString()}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleRemove(downloadedModel.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return null
}
