"use client"

import { Suspense, useRef, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { OrbitControls, Environment, Html, useProgress } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import { RotateCcw, Loader2 } from "lucide-react"

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2 text-white">
        <Loader2 className="h-8 w-8 animate-spin" />
        <div className="text-sm">{progress.toFixed(0)}% loaded</div>
      </div>
    </Html>
  )
}

function SketchfabEmbed({ modelId }: { modelId: string }) {
  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden">
      <iframe
        src={`https://sketchfab.com/models/${modelId}/embed?autostart=1&ui_controls=1&ui_infos=0&ui_inspector=0&ui_stop=0&ui_watermark=0&ui_ar=0&ui_help=0&ui_settings=0&ui_vr=0&ui_fullscreen=1&ui_annotations=0`}
        width="100%"
        height="100%"
        frameBorder="0"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        className="border-0"
      />
    </div>
  )
}

interface ModelViewerProps {
  modelId: string
}

export function ModelViewer({ modelId }: ModelViewerProps) {
  type ViewMode = "embed" | "3d"
  const EMBED_MODE: ViewMode = "embed"
  const THREE_D_MODE: ViewMode = "3d"
  const [viewMode, setViewMode] = useState<ViewMode>(EMBED_MODE)
  const controlsRef = useRef<any>(null)

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset()
    }
  }

  if (viewMode === EMBED_MODE) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <Button
              variant={viewMode === EMBED_MODE ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode(EMBED_MODE)}
            >
              Sketchfab Viewer
            </Button>
            <Button 
              variant={viewMode === THREE_D_MODE ? "default" : "outline"} 
              size="sm" 
              onClick={() => setViewMode(THREE_D_MODE)}
            >
              Custom 3D View
            </Button>
          </div>
        </div>
        <SketchfabEmbed modelId={modelId} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button variant={viewMode === EMBED_MODE ? "default" : "outline"} size="sm" onClick={() => setViewMode(EMBED_MODE)}>
            Sketchfab Viewer
          </Button>
          <Button variant={viewMode === THREE_D_MODE ? "default" : "outline"} size="sm" onClick={() => setViewMode(THREE_D_MODE)}>
            Custom 3D View
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={resetCamera}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="w-full h-[400px] bg-gray-900 rounded-lg overflow-hidden">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <Suspense fallback={<Loader />}>
            <Environment preset="studio" />
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />

            {/* Placeholder 3D content - in a real implementation, you'd load the actual model */}
            <mesh>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#4F46E5" />
            </mesh>

            <OrbitControls
              ref={controlsRef}
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={2}
              maxDistance={10}
            />
          </Suspense>
        </Canvas>
      </div>

      <div className="text-sm text-gray-500 dark:text-gray-400 text-center">
        Use mouse to rotate, zoom, and pan the 3D model
      </div>
    </div>
  )
}
