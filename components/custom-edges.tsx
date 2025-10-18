"use client"

import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath, getSmoothStepPath } from "@xyflow/react"
import { Badge } from "@/components/ui/badge"

// Custom edge for department to team connections with curved bezier path
export function DepartmentTeamEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={style} />
}

// Custom edge for organization to department connections with curved bezier path
export function OrganizationDepartmentEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={style} />
}

// Custom edge for cross-team collaboration (bi-directional)
export function CollaborationEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  data,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.25,
  })

  // Debug logging for edge rendering
  console.group(`🟣 CollaborationEdge: ${id}`)
  console.log("📍 Source Position:", { sourceX, sourceY, sourcePosition })
  console.log("🎯 Target Position:", { targetX, targetY, targetPosition })
  console.log("🎨 Style:", style)
  console.log("🏷️  Label Position:", { labelX, labelY })
  console.log("📏 Edge Path (first 100 chars):", edgePath.substring(0, 100))
  console.log("📦 Data:", data)
  console.groupEnd()

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          ...style,
          strokeDasharray: "5,5",
          strokeLinecap: "round",
        }}
      />
      {data?.collaborationType && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: "all",
            }}
            className="nodrag nopan"
          >
            <Badge
              variant="default"
              className="text-xs px-2 py-1 bg-primary/90 backdrop-blur-sm shadow-lg"
            >
              {data.collaborationType}
            </Badge>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}
