"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileCode, FolderOpen, Download, Copy, Edit3, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ProjectFile {
  [filePath: string]: string
}

interface ProjectFileExplorerProps {
  files: ProjectFile
  projectName: string
  onDownload: () => void
}

export function ProjectFileExplorer({ files, projectName, onDownload }: ProjectFileExplorerProps) {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [showFileContent, setShowFileContent] = useState(true)
  const [copiedFile, setCopiedFile] = useState<string | null>(null)
  const { toast } = useToast()

  const filePaths = Object.keys(files)
  const fileCount = filePaths.length

  // Group files by directory
  const groupedFiles = filePaths.reduce((acc, filePath) => {
    const parts = filePath.split('/')
    const directory = parts.length > 1 ? parts.slice(0, -1).join('/') : 'root'
    if (!acc[directory]) {
      acc[directory] = []
    }
    acc[directory].push(filePath)
    return acc
  }, {} as { [key: string]: string[] })

  const copyFileContent = async (filePath: string) => {
    try {
      await navigator.clipboard.writeText(files[filePath])
      setCopiedFile(filePath)
      toast({
        title: "File Content Copied!",
        description: `${filePath} content copied to clipboard`,
      })
      setTimeout(() => setCopiedFile(null), 2000)
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy file content",
        variant: "destructive",
      })
    }
  }

  const getFileIcon = (filePath: string) => {
    const extension = filePath.split('.').pop()?.toLowerCase()
    switch (extension) {
      case 'tsx':
      case 'ts':
        return <FileCode className="h-4 w-4 text-blue-500" />
      case 'jsx':
      case 'js':
        return <FileCode className="h-4 w-4 text-yellow-500" />
      case 'css':
        return <FileCode className="h-4 w-4 text-purple-500" />
      case 'json':
        return <FileCode className="h-4 w-4 text-green-500" />
      case 'md':
        return <FileCode className="h-4 w-4 text-gray-500" />
      default:
        return <FileCode className="h-4 w-4 text-gray-400" />
    }
  }

  const getFileSize = (content: string) => {
    const bytes = new Blob([content]).size
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      {/* Project Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-blue-500" />
            {projectName}
          </CardTitle>
          <CardDescription>Complete Next.js project with {fileCount} files</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <Badge variant="secondary">
              {fileCount} files
            </Badge>
            <Button onClick={onDownload} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Download Project
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* File Explorer */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileCode className="h-5 w-5" />
                Project Files
              </CardTitle>
              <CardDescription>Browse and explore generated files</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFileContent(!showFileContent)}
              >
                {showFileContent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showFileContent ? "Hide" : "Show"} Content
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* File Tree */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm">File Structure:</h4>
              <div className="max-h-96 overflow-y-auto space-y-2 border rounded-lg p-3">
                {Object.entries(groupedFiles).map(([directory, filePaths]) => (
                  <div key={directory} className="space-y-1">
                    <div className="font-medium text-xs text-muted-foreground uppercase tracking-wide">
                      {directory === 'root' ? 'Root' : directory}
                    </div>
                    {filePaths.map((filePath) => {
                      const fileName = filePath.split('/').pop() || filePath
                      const isSelected = selectedFile === filePath
                      return (
                        <div
                          key={filePath}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer text-sm hover:bg-muted/50 transition-colors ${
                            isSelected ? "bg-primary text-primary-foreground" : ""
                          }`}
                          onClick={() => setSelectedFile(filePath)}
                        >
                          {getFileIcon(filePath)}
                          <span className="font-mono flex-1 truncate">{fileName}</span>
                          <Badge variant="outline" className="text-xs">
                            {getFileSize(files[filePath])}
                          </Badge>
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* File Content */}
            {showFileContent && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm">File Content:</h4>
                  {selectedFile && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyFileContent(selectedFile)}
                        className={copiedFile === selectedFile ? "bg-green-100" : ""}
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        {copiedFile === selectedFile ? "Copied!" : "Copy"}
                      </Button>
                    </div>
                  )}
                </div>
                {selectedFile ? (
                  <div className="max-h-96 overflow-auto border rounded-lg">
                    <div className="bg-muted px-3 py-2 border-b text-xs font-medium text-muted-foreground">
                      {selectedFile}
                    </div>
                    <pre className="text-xs p-4 overflow-x-auto">
                      <code className="language-typescript">{files[selectedFile]}</code>
                    </pre>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Select a file to view its content</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* File Stats */}
          <div className="mt-6 pt-4 border-t">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="font-medium">{fileCount}</div>
                <div className="text-muted-foreground">Total Files</div>
              </div>
              <div className="text-center">
                <div className="font-medium">
                  {Object.values(files).reduce((acc, content) => acc + content.length, 0).toLocaleString()}
                </div>
                <div className="text-muted-foreground">Total Characters</div>
              </div>
              <div className="text-center">
                <div className="font-medium">
                  {Object.values(files).reduce((acc, content) => acc + content.split('\n').length, 0).toLocaleString()}
                </div>
                <div className="text-muted-foreground">Total Lines</div>
              </div>
              <div className="text-center">
                <div className="font-medium">
                  {Object.values(files).reduce((acc, content) => acc + new Blob([content]).size, 0).toLocaleString()} B
                </div>
                <div className="text-muted-foreground">Total Size</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
