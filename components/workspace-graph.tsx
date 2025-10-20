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
  const isExpanded = isHovered || data.selected

  return (
    <div className={cn(isExpanded && "relative z-50")} style={isExpanded ? { zIndex: 1000 } : undefined}>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <Card
        className={cn(
          "p-6 min-w-[280px] border-[3px] transition-all duration-300 hover:scale-105 cursor-pointer shadow-lg",
          data.selected
            ? "border-primary shadow-2xl shadow-primary/50 bg-primary/5"
            : "border-primary/40 hover:border-primary/70 hover:shadow-xl",
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
      <div className="flex items-center gap-3 mb-2">
        <div className="p-3 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 ring-2 ring-primary/40">
          <Building2 className="h-7 w-7 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-lg text-foreground">{data.label}</h3>
          <p className="text-sm text-muted-foreground font-medium">{data.teams} teams</p>
        </div>
      </div>
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-border space-y-3">
          <div className="mt-2">
            <p className="text-xs text-muted-foreground">{data.context}</p>
          </div>
        </div>
      )}
      </Card>
    </div>
  )
}

function TeamNode({ data }: { data: any }) {
  const [isHovered, setIsHovered] = useState(false)
  const isExpanded = isHovered || data.selected

  return (
    <div className={cn(isExpanded && "relative z-50")} style={isExpanded ? { zIndex: 1000 } : undefined}>
      <Handle type="target" position={Position.Top} style={{ top: -2 }} />
      <Card
        className={cn(
          "p-4 min-w-[240px] border-2 transition-all duration-300 hover:scale-105 cursor-pointer relative",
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
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-border space-y-3">
          <div className="mt-2">
            <p className="text-xs text-muted-foreground">{data.context}</p>
          </div>
        </div>
      )}
      </Card>
      <Handle type="source" position={Position.Bottom} style={{ bottom: -8, position: 'absolute' }} />
    </div>
  )
}

function EmployeeNode({ data }: { data: any }) {
  const [isHovered, setIsHovered] = useState(false)
  const isExpanded = isHovered || data.selected
  const isRelevant = data.relevantPerson

  return (
    <div className={cn(isExpanded && "relative z-50")} style={isExpanded ? { zIndex: 1000 } : undefined}>
      <Handle type="target" position={Position.Top} />
      <Card
        className={cn(
          "p-4 min-w-[220px] max-w-[300px] border-2 transition-all duration-300 hover:scale-105 cursor-pointer",
          data.selected
            ? "border-primary shadow-md shadow-primary/20"
            : isRelevant
              ? "border-yellow-400 shadow-lg shadow-yellow-400/40 bg-yellow-50/60 ring-2 ring-yellow-400/30 hover:shadow-yellow-400/60 hover:ring-yellow-400/40"
              : "border-border hover:border-primary/30",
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
        {isRelevant && (
          <Badge className="text-xs bg-yellow-100 text-yellow-800 border-yellow-300 font-semibold">
            ⭐ {data.relevanceScore}%
          </Badge>
        )}
      </div>
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-border space-y-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground break-words">{data.identity_context}</p>
          </div>
          {isRelevant && data.justification && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-foreground">Why relevant:</p>
              <p className="text-xs text-muted-foreground bg-muted p-2 rounded border break-words">{data.justification}</p>
            </div>
          )}
          <div className="space-y-1">
            <div className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground break-words max-w-full">
              {data.experience}
            </div>
          </div>
        </div>
      )}
      </Card>
    </div>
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

interface PersonResult {
  object_id: string
  object_type: string
  name: string
  role: string
  justification: string
  relevance_score: number
}

interface WorkspaceGraphProps {
  onWorkspaceSelect: (workspaceId: string | null) => void
  selectedWorkspace: string | null
  organizationData: OrganizationData | null
  relevantPeople: PersonResult[]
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

function WorkspaceGraphInner({ onWorkspaceSelect, selectedWorkspace, organizationData, relevantPeople }: WorkspaceGraphProps) {
  const { fitView } = useReactFlow()

  const { initialNodes, initialEdges } = useMemo(() => {
    console.log("🏗️  Building initial nodes and edges...")
    console.log("📌 Selected Workspace:", selectedWorkspace)
    console.log("📊 Organization Data:", organizationData)
    console.log("👥 Relevant People:", relevantPeople)
    const nodes: Node[] = []
    const edges: Edge[] = []

    if (!organizationData) {
      console.log("⚠️ No organization data available, returning empty arrays")
      return { initialNodes: nodes, initialEdges: edges }
    }

    console.log("✅ Organization data available, building graph...")

    // Create a map of relevant people by object_id for easy lookup
    const relevantPeopleMap = new Map(relevantPeople.map(person => [person.object_id, person]))

    // Add company node at the top center
    nodes.push({
      id: organizationData.id,
      type: "company",
      position: { x: 0, y: 0 },
      width: 320,
      height: 200,
      zIndex: selectedWorkspace === organizationData.id ? 1000 : 20,
      data: {
        label: organizationData.name,
        totalDepartments: organizationData.departments.length,
        context: organizationData.identity_context,
        selected: selectedWorkspace === organizationData.id,
      },
    })
    console.log("✅ Created company node:", organizationData.id)

    const departmentSpacing = 800
    const totalWidth = organizationData.departments.length * departmentSpacing
    const startX = -totalWidth / 2 + departmentSpacing / 2

    organizationData.departments.forEach((dept, deptIndex) => {
      const deptX = startX + deptIndex * departmentSpacing
      const deptY = 800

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
        zIndex: selectedWorkspace === dept.id ? 1000 : 10,
        data: {
          label: dept.name,
          teams: dept.teams.length,
          context: dept.identity_context,
          selected: selectedWorkspace === dept.id,
        },
      })

      // Stagger teams vertically to prevent overlap between departments
      const baseTeamYOffset = 1600
      const yStagger = deptIndex === 1 ? -400 : 0
      const teamYOffset = baseTeamYOffset + yStagger

      const teamSpacing = 500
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
          zIndex: team.id === selectedWorkspace ? 1000 : 5,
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

        // Add employees for this team
        // Check if this team is selected OR if an employee from this team is selected
        const isTeamSelected = team.id === selectedWorkspace
        const isEmployeeFromTeamSelected = team.employees.some((e) => e.id === selectedWorkspace)
        const shouldShowAllEmployees = isTeamSelected || isEmployeeFromTeamSelected

        // Get relevant employees from this team
        const relevantEmployeesFromTeam = team.employees.filter(emp => relevantPeopleMap.has(emp.id))

        // Show all employees if team is selected, or show only relevant employees
        const employeesToShow = shouldShowAllEmployees ? team.employees : relevantEmployeesFromTeam

        if (employeesToShow.length > 0) {
          // Arrange employees in a grid layout
          const employeesPerRow = 3 // Distribute employees across multiple rows
          const employeeSpacingX = 350
          const employeeSpacingY = 280

          employeesToShow.forEach((employee, empIndex) => {
            const row = Math.floor(empIndex / employeesPerRow)
            const col = empIndex % employeesPerRow

            // Calculate position in grid
            const gridWidth = Math.min(employeesToShow.length, employeesPerRow) * employeeSpacingX
            const empX = teamX - gridWidth / 2 + col * employeeSpacingX + employeeSpacingX / 2
            const empY = teamY + 600 + row * employeeSpacingY

            const relevantPerson = relevantPeopleMap.get(employee.id)
            const isRelevant = !!relevantPerson

            nodes.push({
              id: employee.id,
              type: "employee",
              position: { x: empX, y: empY },
              width: 220,
              height: 140,
              zIndex: employee.id === selectedWorkspace ? 1000 : 1,
              data: {
                label: employee.name,
                role: employee.role,
                identity_context: employee.identity_context,
                experience: employee.context,
                selected: employee.id === selectedWorkspace,
                relevantPerson: isRelevant,
                relevanceScore: relevantPerson?.relevance_score,
                justification: relevantPerson?.justification,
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
  }, [selectedWorkspace, organizationData, relevantPeople])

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

  // No initial fitView - only zoom when backend returns relevant people

  // Auto-zoom to relevant people when they're found
  useEffect(() => {
    if (relevantPeople.length > 0) {
      const timer = setTimeout(() => {
        // Find nodes corresponding to relevant people
        const relevantNodeIds = relevantPeople.map(person => person.object_id)
        const relevantNodes = nodes.filter(node => relevantNodeIds.includes(node.id))

        if (relevantNodes.length > 0) {
          // Use fitView with the relevant nodes to zoom to them
          fitView({
            duration: 800,
            padding: 0.1,
            nodes: relevantNodes,
          })
        }
      }, 300) // Small delay to ensure nodes are rendered

      return () => clearTimeout(timer)
    }
  }, [relevantPeople, nodes, fitView])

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
