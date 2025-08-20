"use client"

import type React from "react"
import { createContext, useContext, useReducer, type ReactNode } from "react"

interface SketchfabModel {
  uid: string
  name: string
  description: string
  thumbnails: {
    images: Array<{
      url: string
      width: number
      height: number
    }>
  }
  user: {
    displayName: string
    username?: string
    avatar?: string
  }
  viewCount: number
  likeCount: number
  commentCount?: number
  publishedAt?: string
  tags?: Array<{ name: string; slug: string }>
  categories?: Array<{ name: string; slug: string }>
  isAnimated?: boolean
  faceCount?: number
  vertexCount?: number
  license?: any
  embedUrl?: string
  downloadUrl?: string
}

interface DownloadedModel {
  id: string
  model: SketchfabModel
  glbUrl: string // Local blob URL
  downloadedAt: Date
  fileSize: number
}

interface GeneratedProject {
  id: string
  name: string
  model: SketchfabModel
  downloadedModel?: DownloadedModel
  files: { [filePath: string]: string } // Multi-file project structure
  instructions?: string // Setup and usage instructions
  conversation: Array<{
    role: "user" | "assistant"
    content: string
    timestamp: Date
  }>
  createdAt: Date
  updatedAt: Date
}

interface ProjectState {
  selectedModel: SketchfabModel | null
  currentProject: GeneratedProject | null
  projects: GeneratedProject[]
  searchResults: SketchfabModel[]
  downloadedModels: DownloadedModel[]
  isLoading: boolean
  downloadProgress: { [modelId: string]: number }
}

type ProjectAction =
  | { type: "SET_SELECTED_MODEL"; payload: SketchfabModel | null }
  | { type: "SET_SEARCH_RESULTS"; payload: SketchfabModel[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "CREATE_PROJECT"; payload: { model: SketchfabModel; name: string } }
  | { type: "UPDATE_PROJECT"; payload: { id: string; files: { [filePath: string]: string }; instructions?: string; conversation: any[] } }
  | { type: "SET_CURRENT_PROJECT"; payload: GeneratedProject | null }
  | { type: "DELETE_PROJECT"; payload: string }
  | { type: "ADD_DOWNLOADED_MODEL"; payload: DownloadedModel }
  | { type: "REMOVE_DOWNLOADED_MODEL"; payload: string }
  | { type: "SET_DOWNLOAD_PROGRESS"; payload: { modelId: string; progress: number } }
  | { type: "CLEAR_DOWNLOAD_PROGRESS"; payload: string }

const initialState: ProjectState = {
  selectedModel: null,
  currentProject: null,
  projects: [],
  searchResults: [],
  downloadedModels: [],
  isLoading: false,
  downloadProgress: {},
}

function projectReducer(state: ProjectState, action: ProjectAction): ProjectState {
  switch (action.type) {
    case "SET_SELECTED_MODEL":
      return { ...state, selectedModel: action.payload }
    case "SET_SEARCH_RESULTS":
      return { ...state, searchResults: action.payload }
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }
    case "CREATE_PROJECT":
      const newProject: GeneratedProject = {
        id: Date.now().toString(),
        name: action.payload.name,
        model: action.payload.model,
        downloadedModel: state.downloadedModels.find((dm) => dm.model.uid === action.payload.model.uid),
        files: {},
        instructions: "",
        conversation: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      return {
        ...state,
        projects: [...state.projects, newProject],
        currentProject: newProject,
      }
    case "UPDATE_PROJECT":
      const updatedProjects = state.projects.map((project) =>
        project.id === action.payload.id
          ? {
              ...project,
              files: action.payload.files,
              instructions: action.payload.instructions || project.instructions,
              conversation: action.payload.conversation,
              updatedAt: new Date(),
            }
          : project,
      )
      return {
        ...state,
        projects: updatedProjects,
        currentProject: updatedProjects.find((p) => p.id === action.payload.id) || null,
      }
    case "SET_CURRENT_PROJECT":
      return { ...state, currentProject: action.payload }
    case "DELETE_PROJECT":
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.payload),
        currentProject: state.currentProject?.id === action.payload ? null : state.currentProject,
      }
    case "ADD_DOWNLOADED_MODEL":
      return {
        ...state,
        downloadedModels: [...state.downloadedModels.filter((dm) => dm.id !== action.payload.id), action.payload],
      }
    case "REMOVE_DOWNLOADED_MODEL":
      const modelToRemove = state.downloadedModels.find((dm) => dm.id === action.payload)
      if (modelToRemove) {
        // Revoke the blob URL to free memory
        URL.revokeObjectURL(modelToRemove.glbUrl)
      }
      return {
        ...state,
        downloadedModels: state.downloadedModels.filter((dm) => dm.id !== action.payload),
      }
    case "SET_DOWNLOAD_PROGRESS":
      return {
        ...state,
        downloadProgress: {
          ...state.downloadProgress,
          [action.payload.modelId]: action.payload.progress,
        },
      }
    case "CLEAR_DOWNLOAD_PROGRESS":
      const { [action.payload]: removed, ...remainingProgress } = state.downloadProgress
      return {
        ...state,
        downloadProgress: remainingProgress,
      }
    default:
      return state
  }
}

const ProjectContext = createContext<{
  state: ProjectState
  dispatch: React.Dispatch<ProjectAction>
  downloadModel: (model: SketchfabModel) => Promise<void>
  getDownloadedModel: (modelId: string) => DownloadedModel | undefined
} | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(projectReducer, initialState)

  const downloadModel = async (model: SketchfabModel) => {
    // Check if already downloaded
    const existing = state.downloadedModels.find((dm) => dm.model.uid === model.uid)
    if (existing) {
      return
    }

    dispatch({ type: "SET_DOWNLOAD_PROGRESS", payload: { modelId: model.uid, progress: 0 } })

    try {
      const response = await fetch("/api/download-model", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          modelId: model.uid,
          modelName: model.name,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to download model")
      }

      // Track download progress
      const reader = response.body?.getReader()
      const contentLength = Number.parseInt(response.headers.get("Content-Length") || "0")
      let receivedLength = 0
      const chunks: Uint8Array[] = []

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          chunks.push(value)
          receivedLength += value.length

          const progress = contentLength > 0 ? (receivedLength / contentLength) * 100 : 50
          dispatch({ type: "SET_DOWNLOAD_PROGRESS", payload: { modelId: model.uid, progress } })
        }
      }

      // Create blob from chunks - fix the type issue
      const blob = new Blob(chunks as BlobPart[], { type: "model/gltf-binary" })
      const glbUrl = URL.createObjectURL(blob)

      const downloadedModel: DownloadedModel = {
        id: model.uid,
        model,
        glbUrl,
        downloadedAt: new Date(),
        fileSize: blob.size,
      }

      dispatch({ type: "ADD_DOWNLOADED_MODEL", payload: downloadedModel })
      dispatch({ type: "CLEAR_DOWNLOAD_PROGRESS", payload: model.uid })
    } catch (error) {
      console.error("Download error:", error)
      dispatch({ type: "CLEAR_DOWNLOAD_PROGRESS", payload: model.uid })
      throw error
    }
  }

  const getDownloadedModel = (modelId: string) => {
    return state.downloadedModels.find((dm) => dm.model.uid === modelId)
  }

  return (
    <ProjectContext.Provider value={{ state, dispatch, downloadModel, getDownloadedModel }}>
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const context = useContext(ProjectContext)
  if (!context) {
    throw new Error("useProject must be used within a ProjectProvider")
  }
  return context
}
