"use client"

import React, { Suspense, useState, useEffect, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Environment } from "@react-three/drei"
import { useToast } from "@/hooks/use-toast"
import * as THREE from "three"

interface CodeRendererProps {
  code: string
  modelName?: string
}

// Code analyzer that extracts 3D elements and creates a corresponding scene
function analyzeCode(code: string) {
  let cleanCode = code
  
  // Remove markdown code blocks
  if (cleanCode.includes('```')) {
    const codeMatch = cleanCode.match(/```(?:tsx|typescript|jsx|javascript)?\n([\s\S]*?)\n```/)
    if (codeMatch) {
      cleanCode = codeMatch[1]
    }
  }

  const analysis = {
    hasMesh: false,
    hasSphere: false,
    hasCylinder: false,
    hasGroup: false,
    hasAnimation: false,
    hasLights: false,
    hasMaterials: false,
    componentName: 'GeneratedComponent',
    description: ''
  }

  // Analyze the code structure
  if (cleanCode.includes('<mesh')) analysis.hasMesh = true
  if (cleanCode.includes('sphereGeometry') || cleanCode.includes('<sphere')) analysis.hasSphere = true
  if (cleanCode.includes('cylinderGeometry') || cleanCode.includes('<cylinder')) analysis.hasCylinder = true
  if (cleanCode.includes('<group')) analysis.hasGroup = true
  if (cleanCode.includes('useFrame') || cleanCode.includes('rotation') || cleanCode.includes('position')) analysis.hasAnimation = true
  if (cleanCode.includes('<ambientLight') || cleanCode.includes('<directionalLight') || cleanCode.includes('<pointLight')) analysis.hasLights = true
  if (cleanCode.includes('meshStandardMaterial') || cleanCode.includes('color=')) analysis.hasMaterials = true

  // Extract component name
  if (cleanCode.includes('export default function')) {
    const exportMatch = cleanCode.match(/export default function (\w+)/)
    if (exportMatch) {
      analysis.componentName = exportMatch[1]
    }
  } else if (cleanCode.includes('function')) {
    const functionMatch = cleanCode.match(/function\s+(\w+)/)
    if (functionMatch) {
      analysis.componentName = functionMatch[1]
    }
  }

  // Generate description
  const elements = []
  if (analysis.hasMesh) elements.push('3D meshes')
  if (analysis.hasSphere) elements.push('spheres')
  if (analysis.hasCylinder) elements.push('cylinders')
  if (analysis.hasGroup) elements.push('grouped objects')
  if (analysis.hasAnimation) elements.push('animations')
  if (analysis.hasLights) elements.push('lighting')
  if (analysis.hasMaterials) elements.push('materials')

  analysis.description = elements.length > 0 
    ? `Scene with ${elements.join(', ')}`
    : 'Basic 3D scene'

  return analysis
}

// Dynamic component that renders based on code analysis
function DynamicCodeRenderer({ code }: { code: string }) {
  const [analysis, setAnalysis] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    if (!code) return

    try {
      setIsLoading(true)
      
      // Analyze the generated code
      const codeAnalysis = analyzeCode(code)
      setAnalysis(codeAnalysis)
      
      toast({
        title: "Code Analyzed",
        description: `Detected: ${codeAnalysis.description}`,
      })
      
    } catch (err) {
      console.error('Code analysis error:', err)
      // Don't show toast error inside Canvas - just set analysis to null
      setAnalysis(null)
    } finally {
      setIsLoading(false)
    }
  }, [code, toast])

  if (isLoading) {
    // Return a loading scene instead of HTML
    return <LoadingScene />
  }

  if (!analysis) {
    return <FallbackScene />
  }

  // Render a scene based on the code analysis
  return <AnalyzedScene analysis={analysis} />
}

// Scene component that renders based on code analysis
function AnalyzedScene({ analysis }: { analysis: any }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const sphereRef = useRef<THREE.Mesh>(null)
  const cylinderRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    try {
      if (analysis.hasAnimation) {
        if (meshRef.current) {
          meshRef.current.rotation.y += delta * 0.5
          meshRef.current.rotation.x += delta * 0.3
        }
        if (sphereRef.current) {
          sphereRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.5
          sphereRef.current.rotation.z += delta * 0.8
        }
        if (cylinderRef.current) {
          cylinderRef.current.rotation.x += delta * 0.4
          cylinderRef.current.position.y = Math.cos(state.clock.elapsedTime * 1.5) * 0.3
        }
        if (groupRef.current) {
          groupRef.current.rotation.y += delta * 0.2
        }
      }
    } catch (error) {
      console.error('Animation error:', error)
    }
  })

  // Ensure we always return valid Three.js objects
  try {
    return (
      <group>
        {/* Render elements based on code analysis */}
        {analysis.hasMesh && (
          <mesh ref={meshRef} position={[0, 0, 0]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="hotpink" />
          </mesh>
        )}
        
        {analysis.hasSphere && (
          <mesh ref={sphereRef} position={[2, 0, 0]}>
            <sphereGeometry args={[0.5, 16, 16]} />
            <meshStandardMaterial color="cyan" />
          </mesh>
        )}
        
        {analysis.hasCylinder && (
          <mesh ref={cylinderRef} position={[-2, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 1, 16]} />
            <meshStandardMaterial color="lime" />
          </mesh>
        )}
        
        {analysis.hasGroup && (
          <group ref={groupRef} position={[0, 1, 0]}>
            <mesh>
              <boxGeometry args={[0.5, 0.5, 0.5]} />
              <meshStandardMaterial color="orange" />
            </mesh>
            <mesh position={[1, 0, 0]}>
              <sphereGeometry args={[0.3, 12, 12]} />
              <meshStandardMaterial color="yellow" />
            </mesh>
          </group>
        )}
        
        {/* Add lights based on analysis */}
        {analysis.hasLights ? (
          <>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} />
          </>
        ) : (
          <>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
          </>
        )}
        
        {/* Add materials if none specified */}
        {!analysis.hasMaterials && (
          <mesh position={[0, -2, 0]}>
            <boxGeometry args={[3, 0.1, 3]} />
            <meshStandardMaterial color="gray" />
          </mesh>
        )}
      </group>
    )
  } catch (error) {
    console.error('Scene rendering error:', error)
    // Return fallback scene if there's an error
    return <FallbackScene />
  }
}

// Fallback scene when analysis fails
function FallbackScene() {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5
    }
  })

  return (
    <group>
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="red" />
      </mesh>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
    </group>
  )
}

// Loading scene component (3D objects only)
function LoadingScene() {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5
    }
  })

  return (
    <group>
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="blue" />
      </mesh>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
    </group>
  )
}

// Error boundary component for R3F
function CanvasErrorBoundary({ children }: { children: React.ReactNode }) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <div className="text-center p-6">
          <div className="text-red-600 dark:text-red-400 text-4xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
            Canvas Error
          </h3>
          <p className="text-sm text-red-600 dark:text-red-400 mb-4">
            There was an error rendering the 3D scene.
          </p>
          <button
            onClick={() => setHasError(false)}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary onError={() => setHasError(true)}>
      {children}
    </ErrorBoundary>
  )
}

// Simple error boundary component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Canvas error:', error, errorInfo)
    this.props.onError()
  }

  render() {
    if (this.state.hasError) {
      return null
    }

    return this.props.children
  }
}

// Main CodeRenderer component
export function CodeRenderer({ code, modelName }: CodeRendererProps) {
  const [showCode, setShowCode] = useState(false)
  const { toast } = useToast()

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      toast({
        title: "Code copied!",
        description: "The generated code has been copied to your clipboard.",
      })
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy code to clipboard.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="h-full w-full flex flex-col">
      {/* Toggle buttons */}
      <div className="flex gap-2 p-4 border-b bg-gray-50 dark:bg-gray-800">
        <button
          onClick={() => setShowCode(false)}
          className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            !showCode 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          🎮 Live Preview
        </button>
        <button
          onClick={() => setShowCode(true)}
          className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            showCode 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          📝 Code View
        </button>
        <button
          onClick={copyCode}
          className="px-3 py-2 rounded-md text-sm font-medium bg-green-500 text-white hover:bg-green-600 transition-colors"
        >
          📋 Copy Code
        </button>
      </div>

      {/* Content area */}
      <div className="flex-1">
        {!showCode ? (
          // Live 3D Preview
          <div className="h-full w-full relative">
            <CanvasErrorBoundary>
              <Canvas
                camera={{ position: [5, 5, 5], fov: 75 }}
                shadows
                className="w-full h-full"
              >
                <Suspense fallback={null}>
                  <DynamicCodeRenderer code={code} />
                  <Environment preset="city" />
                  <OrbitControls 
                    enablePan={true}
                    enableZoom={true}
                    enableRotate={true}
                    minPolarAngle={Math.PI / 6}
                    maxPolarAngle={Math.PI / 2}
                  />
                </Suspense>
              </Canvas>
            </CanvasErrorBoundary>
            
            {/* Preview info overlay */}
            <div className="absolute bottom-4 left-4 bg-black/70 text-white p-3 rounded-lg max-w-sm">
              <h4 className="font-semibold mb-2">🎯 Smart Code Preview</h4>
              <p className="text-sm text-gray-300 mb-2">
                This scene is generated based on your code structure analysis.
              </p>
              <p className="text-xs text-gray-400">
                Click "Code View" to see the source code.
              </p>
            </div>
          </div>
        ) : (
          // Code View
          <div className="h-full w-full bg-gray-900 p-4 overflow-auto">
            <div className="mb-4">
              <h3 className="text-white font-semibold mb-2">Generated React Three Fiber Code:</h3>
              <p className="text-gray-400 text-sm">
                This is the AI-generated code for your 3D scene. Copy it to use in your project.
              </p>
            </div>
            
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap overflow-x-auto">
                <code>{code}</code>
              </pre>
            </div>
            
            <div className="mt-4 text-center">
              <div className="inline-flex items-center gap-2 bg-blue-900/30 text-blue-300 px-4 py-2 rounded-lg border border-blue-700">
                <span className="text-lg">💡</span>
                <span className="text-sm">
                  This code can be used in any React Three Fiber project
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
