"use client"

import { useCallback, useMemo, useState, useEffect } from "react"
import {
  ReactFlow,
  type Node,
  type Edge,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
  Panel,
  useReactFlow,
  ReactFlowProvider,
  Handle,
  Position,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, Users, Pill, TrendingUp, DollarSign, Target, Building } from "lucide-react"
import { cn } from "@/lib/utils"
import { DepartmentTeamEdge, OrganizationDepartmentEdge } from "./custom-edges"
import { useOrganizationData, type OrganizationData } from "@/hooks/use-organization-data"

function OrganizationNode({ data }: { data: any }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <>
      <Handle type="source" position={Position.Bottom} />
      <Card
        className={cn(
          "p-6 min-w-[320px] border-2 transition-all duration-300 hover:scale-105 cursor-pointer",
          data.selected ? "border-primary shadow-2xl shadow-primary/50" : "border-border hover:border-primary/60",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-4 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 ring-2 ring-primary/30">
          <Building className="h-8 w-8 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-xl text-foreground">{data.label}</h3>
          <p className="text-sm text-muted-foreground">Company Overview</p>
        </div>
      </div>
      {isHovered && (
        <div className="mt-4 pt-4 border-t border-border space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">{data.totalDepartments} Departments</span>
          </div>
          <div className="mt-2">
            <p className="text-xs text-muted-foreground">{data.context}</p>
          </div>
          <div className="mt-2 pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground italic">Click to view company overview</p>
          </div>
        </div>
      )}
      </Card>
    </>
  )
}

function DepartmentNode({ data }: { data: any }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <Card
        className={cn(
          "p-6 min-w-[280px] border-2 transition-all duration-300 hover:scale-105 cursor-pointer",
          data.selected ? "border-primary shadow-xl shadow-primary/40" : "border-border hover:border-primary/50",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 ring-2 ring-primary/20">
          <Building2 className="h-7 w-7 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-lg text-foreground">{data.label}</h3>
          <p className="text-sm text-muted-foreground">{data.teams} teams</p>
        </div>
      </div>
      {isHovered && (
        <div className="mt-4 pt-4 border-t border-border space-y-3">
          <div className="mt-2">
            <p className="text-xs text-muted-foreground">{data.context}</p>
          </div>
        </div>
      )}
      </Card>
    </>
  )
}

function TeamNode({ data }: { data: any }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <Card
        className={cn(
          "p-4 min-w-[240px] border-2 transition-all duration-300 hover:scale-105 cursor-pointer",
        data.selected ? "border-primary shadow-lg shadow-primary/30" : "border-border hover:border-primary/40",
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 ring-1 ring-primary/20">
          <Users className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-base text-foreground">{data.label}</h4>
          <p className="text-xs text-muted-foreground">{data.employeeCount} employees</p>
        </div>
      </div>
      {isHovered && (
        <div className="mt-3 pt-3 border-t border-border space-y-3">
          <div className="mt-2">
            <p className="text-xs text-muted-foreground">{data.context}</p>
          </div>
        </div>
      )}
      </Card>
    </>
  )
}

function EmployeeNode({ data }: { data: any }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Card
        className={cn(
          "p-4 min-w-[220px] border-2 transition-all duration-300 hover:scale-105 cursor-pointer",
          data.selected ? "border-primary shadow-md shadow-primary/20" : "border-border hover:border-primary/30",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 ring-1 ring-primary/15">
          <Users className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-sm text-foreground">{data.label}</h4>
          <p className="text-xs text-muted-foreground">{data.role}</p>
        </div>
      </div>
      {isHovered && (
        <div className="mt-3 pt-3 border-t border-border space-y-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">{data.identity_context}</p>
          </div>
          <div className="space-y-1">
            <Badge variant="secondary" className="text-xs px-2 py-0.5">
              {data.experience}
            </Badge>
          </div>
        </div>
      )}
      </Card>
    </>
  )
}

const nodeTypes = {
  company: OrganizationNode,
  department: DepartmentNode,
  team: TeamNode,
  employee: EmployeeNode,
}

const edgeTypes = {
  departmentTeam: DepartmentTeamEdge,
  organizationDepartment: OrganizationDepartmentEdge,
  teamEmployee: DepartmentTeamEdge,
}

interface WorkspaceGraphProps {
  onWorkspaceSelect: (workspaceId: string | null) => void
  selectedWorkspace: string | null
  organizationData: OrganizationData | null
}

if (typeof window !== "undefined") {
  const resizeObserverErr = window.console.error
  window.console.error = (...args: any[]) => {
    if (
      typeof args[0] === "string" &&
      args[0].includes("ResizeObserver loop completed with undelivered notifications")
    ) {
      return
    }
    resizeObserverErr(...args)
  }
}

function WorkspaceGraphInner({ onWorkspaceSelect, selectedWorkspace, organizationData }: WorkspaceGraphProps) {
  const { fitView } = useReactFlow()

  const { initialNodes, initialEdges } = useMemo(() => {
    console.log("🏗️  Building initial nodes and edges...")
    console.log("📌 Selected Workspace:", selectedWorkspace)
    console.log("📊 Organization Data:", organizationData)
    const nodes: Node[] = []
    const edges: Edge[] = []

    if (!organizationData) {
      console.log("⚠️ No organization data available, returning empty arrays")
      return { initialNodes: nodes, initialEdges: edges }
    }

    console.log("✅ Organization data available, building graph...")

    // Add company node at the top center
    nodes.push({
      id: organizationData.id,
      type: "company",
      position: { x: 0, y: 0 },
      width: 320,
      height: 200,
      data: {
        label: organizationData.name,
        totalDepartments: organizationData.departments.length,
        context: organizationData.identity_context,
        selected: selectedWorkspace === organizationData.id,
      },
    })
    console.log("✅ Created company node:", organizationData.id)

    const departmentSpacing = 600
    const totalWidth = organizationData.departments.length * departmentSpacing
    const startX = -totalWidth / 2 + departmentSpacing / 2

    organizationData.departments.forEach((dept, deptIndex) => {
      const deptX = startX + deptIndex * departmentSpacing
      const deptY = 600

      // Add edge from company to department
      const companyEdge = {
        id: `${organizationData.id}-${dept.id}`,
        source: organizationData.id,
        target: dept.id,
        type: "organizationDepartment",
        animated: selectedWorkspace === organizationData.id,
        style: {
          stroke: selectedWorkspace === organizationData.id ? "hsl(217 91% 60%)" : "hsl(240 5% 64%)",
          strokeWidth: selectedWorkspace === organizationData.id ? 3 : 2,
        },
      }
      edges.push(companyEdge)

      nodes.push({
        id: dept.id,
        type: "department",
        position: { x: deptX, y: deptY },
        width: 280,
        height: 150,
        data: {
          label: dept.name,
          teams: dept.teams.length,
          context: dept.identity_context,
          selected: selectedWorkspace === dept.id,
        },
      })

      // Stagger teams vertically to prevent overlap between departments
      const baseTeamYOffset = 1400
      const yStagger = deptIndex === 1 ? -100 : 0
      const teamYOffset = baseTeamYOffset + yStagger

      const teamSpacing = 400
      const teamStartX = deptX - ((dept.teams.length - 1) * teamSpacing) / 2

      dept.teams.forEach((team, teamIndex) => {
        const teamX = teamStartX + teamIndex * teamSpacing
        const teamY = teamYOffset

        nodes.push({
          id: team.id,
          type: "team",
          position: { x: teamX, y: teamY },
          width: 300,
          height: 180,
          data: {
            label: team.name,
            employeeCount: team.employees.length,
            context: team.identity_context,
            selected: team.id === selectedWorkspace,
          },
        })

        const teamEdge = {
          id: `${dept.id}-${team.id}`,
          source: dept.id,
          target: team.id,
          type: "departmentTeam",
          animated: team.id === selectedWorkspace,
          style: {
            stroke: team.id === selectedWorkspace ? "hsl(217 91% 60%)" : "hsl(240 5% 64%)",
            strokeWidth: team.id === selectedWorkspace ? 3 : 2,
          },
        }
        edges.push(teamEdge)

        // Add employees for this team - only if the team is selected
        // Check if this team is selected OR if an employee from this team is selected
        const isTeamSelected = team.id === selectedWorkspace
        const isEmployeeFromTeamSelected = team.employees.some((e) => e.id === selectedWorkspace)
        const shouldShowEmployees = isTeamSelected || isEmployeeFromTeamSelected

        if (shouldShowEmployees) {
          // Arrange employees in a grid layout
          const employeesPerRow = 3 // Distribute employees across multiple rows
          const employeeSpacingX = 350
          const employeeSpacingY = 280

          team.employees.forEach((employee, empIndex) => {
            const row = Math.floor(empIndex / employeesPerRow)
            const col = empIndex % employeesPerRow

            // Calculate position in grid
            const gridWidth = Math.min(team.employees.length, employeesPerRow) * employeeSpacingX
            const empX = teamX - gridWidth / 2 + col * employeeSpacingX + employeeSpacingX / 2
            const empY = teamY + 600 + row * employeeSpacingY

            nodes.push({
              id: employee.id,
              type: "employee",
              position: { x: empX, y: empY },
              width: 220,
              height: 140,
              data: {
                label: employee.name,
                role: employee.role,
                identity_context: employee.identity_context,
                experience: employee.context,
                selected: employee.id === selectedWorkspace,
              },
            })

            const employeeEdge = {
              id: `${team.id}-${employee.id}`,
              source: team.id,
              target: employee.id,
              type: "teamEmployee",
              animated: employee.id === selectedWorkspace,
              style: {
                stroke: employee.id === selectedWorkspace ? "hsl(217 91% 60%)" : "hsl(240 5% 64%)",
                strokeWidth: employee.id === selectedWorkspace ? 3 : 2,
              },
            }
            edges.push(employeeEdge)
          })
        }
      })
    })

    console.log("📊 Summary:", {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      companyToDeptEdges: edges.filter((e) => e.type === "organizationDepartment").length,
      deptToTeamEdges: edges.filter((e) => e.type === "departmentTeam").length,
      teamToEmpEdges: edges.filter((e) => e.type === "teamEmployee").length,
    })
    return { initialNodes: nodes, initialEdges: edges }
  }, [selectedWorkspace, organizationData])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  // Update nodes and edges when organizationData changes
  useEffect(() => {
    console.log("🔄 Updating graph with new data:", {
      nodesCount: initialNodes.length,
      edgesCount: initialEdges.length,
    })
    setNodes(initialNodes)
    setEdges(initialEdges)
  }, [initialNodes, initialEdges, setNodes, setEdges])

  // Debug: Log current state whenever it changes
  useEffect(() => {
    console.log("📌 Current State Update:")
    console.log("  Nodes:", nodes.length)
    console.log("  Edges:", edges.length)

    // Check if all edge sources and targets exist in nodes
    const nodeIds = new Set(nodes.map(n => n.id))
    const orphanedEdges = edges.filter(e => !nodeIds.has(e.source) || !nodeIds.has(e.target))

    if (orphanedEdges.length > 0) {
      console.error("❌ ORPHANED EDGES (source or target node doesn't exist):", orphanedEdges.map(e => ({
        id: e.id,
        source: e.source,
        sourceExists: nodeIds.has(e.source),
        target: e.target,
        targetExists: nodeIds.has(e.target),
      })))
    }

    // Log node positions to ensure they're initialized
    const nodesWithoutPosition = nodes.filter(n => !n.position || n.position.x === undefined || n.position.y === undefined)
    if (nodesWithoutPosition.length > 0) {
      console.error("❌ NODES WITHOUT VALID POSITION:", nodesWithoutPosition.map(n => ({
        id: n.id,
        position: n.position,
      })))
    }

    console.log("  Edge details:", edges.map((e) => ({
      id: e.id,
      type: e.type,
      source: e.source,
      target: e.target,
      animated: e.animated,
      stroke: e.style?.stroke,
      strokeWidth: e.style?.strokeWidth,
    })))
  }, [nodes, edges])

  useMemo(() => {
    console.log("🔄 Updating nodes and edges based on selection:", selectedWorkspace)

    if (!organizationData) return

    setNodes((nds) =>
      nds.map((node) => {
        const selected = node.id === selectedWorkspace
        console.log(`  Node ${node.id}: selected=${selected}`)
        return {
          ...node,
          data: {
            ...node.data,
            selected,
          },
        }
      }),
    )

    setEdges((eds) =>
      eds.map((edge) => {
        const isCompanySelected = selectedWorkspace === organizationData.id
        const isEdgeFromCompany = edge.source === organizationData.id
        const isTargetSelected = edge.target === selectedWorkspace
        const isSourceSelected = edge.source === selectedWorkspace
        const shouldAnimate = isTargetSelected || isSourceSelected || (isCompanySelected && isEdgeFromCompany)

        console.log(`  Edge ${edge.id}:`, {
          isCompanySelected,
          isEdgeFromCompany,
          isTargetSelected,
          isSourceSelected,
          shouldAnimate,
          newStroke: shouldAnimate ? "hsl(217 91% 60%)" : "hsl(240 5% 64%)",
          newStrokeWidth: shouldAnimate ? 3 : 2,
        })

        return {
          ...edge,
          animated: shouldAnimate,
          style: {
            stroke: shouldAnimate ? "hsl(217 91% 60%)" : "hsl(240 5% 64%)",
            strokeWidth: shouldAnimate ? 3 : 2,
          },
        }
      }),
    )
  }, [selectedWorkspace, organizationData, setNodes, setEdges])

  const onNodeClick = useCallback(
    (_: any, node: Node) => {
      if (node.type === "team") {
        onWorkspaceSelect(node.id === selectedWorkspace ? null : node.id)
      } else if (node.type === "company") {
        onWorkspaceSelect(node.id === selectedWorkspace ? null : node.id)
      } else if (node.type === "department") {
        onWorkspaceSelect(node.id === selectedWorkspace ? null : node.id)
      } else if (node.type === "employee") {
        onWorkspaceSelect(node.id === selectedWorkspace ? null : node.id)
      }
    },
    [onWorkspaceSelect, selectedWorkspace],
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ duration: 200, padding: 0.2 })
    }, 100)
    return () => clearTimeout(timer)
  }, [fitView])

  if (!organizationData) {
    return (
      <div className="w-full h-full bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
            <Building className="h-8 w-8 text-primary animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">Loading organization data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        minZoom={0.2}
        maxZoom={1.5}
        defaultViewport={{ x: 0, y: 0, zoom: 0.6 }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background color="hsl(var(--muted))" gap={20} size={1} />
        <Controls className="bg-card border-border shadow-lg" />
        <Panel
          position="top-left"
          className="bg-card/95 backdrop-blur-md p-5 rounded-xl border border-border shadow-xl"
        >
          <h2 className="text-xl font-bold text-foreground mb-2">Lab Company Workspace</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Company → Departments → Teams → Employees • Click to focus • Hover for details
          </p>
        </Panel>
      </ReactFlow>
    </div>
  )
}

export default function WorkspaceGraph(props: WorkspaceGraphProps) {
  return (
    <ReactFlowProvider>
      <WorkspaceGraphInner {...props} />
    </ReactFlowProvider>
  )
}
