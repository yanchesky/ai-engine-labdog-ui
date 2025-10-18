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

const mockData = {
  organization: {
    id: "global",
    name: "PharmaCorp Research",
    totalBudget: "$30.5M",
    totalDepartments: 3,
  },
  departments: [
    {
      id: "oncology",
      name: "Oncology Research",
      budget: "$12.5M",
      projects: [
        { name: "ONCO-247", phase: "Phase III", target: "Breast Cancer" },
        { name: "ONCO-189", phase: "Phase II", target: "Lung Cancer" },
        { name: "ONCO-312", phase: "Phase I", target: "Melanoma" },
      ],
      teams: [
        {
          id: "solid-tumors",
          name: "Solid Tumors",
          members: ["Dr. Sarah Chen (Lead)", "Dr. Marcus Johnson", "Dr. Emily Zhang", "Alex Kumar", "Priya Patel"],
          compounds: ["ONCO-247", "ONCO-312"],
          status: "Active - Phase III trials ongoing",
          publications: 18,
          milestones: "Q2 2025: Phase III completion",
        },
        {
          id: "hematology",
          name: "Hematological Malignancies",
          members: ["Dr. Lisa Martinez (Lead)", "James Wilson", "Anna Kowalski"],
          compounds: ["ONCO-189"],
          status: "Active - Patient enrollment",
          publications: 12,
          milestones: "Q3 2025: Phase II interim analysis",
        },
      ],
    },
    {
      id: "neurology",
      name: "Neurology & CNS",
      budget: "$9.8M",
      projects: [
        { name: "NEURO-451", phase: "Phase II", target: "Alzheimer's Disease" },
        { name: "NEURO-523", phase: "Phase I", target: "Parkinson's Disease" },
        { name: "NEURO-678", phase: "Preclinical", target: "Multiple Sclerosis" },
      ],
      teams: [
        {
          id: "neurodegen",
          name: "Neurodegenerative Diseases",
          members: ["Dr. Robert Kim (Lead)", "Dr. Jennifer Lee", "Michael Torres", "Sofia Andersson"],
          compounds: ["NEURO-451", "NEURO-523"],
          status: "Active - Biomarker validation",
          publications: 15,
          milestones: "Q4 2025: Phase II data readout",
        },
        {
          id: "neuroimmune",
          name: "Neuroimmunology",
          members: ["Dr. David Park (Lead)", "Emma Watson", "Carlos Rodriguez"],
          compounds: ["NEURO-678"],
          status: "Preclinical - IND preparation",
          publications: 9,
          milestones: "Q1 2026: IND submission",
        },
      ],
    },
    {
      id: "cardio",
      name: "Cardiovascular",
      budget: "$8.2M",
      projects: [
        { name: "CARDIO-892", phase: "Phase III", target: "Heart Failure" },
        { name: "CARDIO-734", phase: "Phase II", target: "Hypertension" },
      ],
      teams: [
        {
          id: "heart-failure",
          name: "Heart Failure Research",
          members: ["Dr. Amanda Foster (Lead)", "Dr. Kevin Nguyen", "Rachel Green", "Tom Anderson"],
          compounds: ["CARDIO-892"],
          status: "Active - Pivotal trial",
          publications: 22,
          milestones: "Q3 2025: NDA submission",
        },
        {
          id: "metabolic-cardio",
          name: "Metabolic Cardiovascular",
          members: ["Dr. Patricia Moore (Lead)", "Daniel Kim", "Laura Santos"],
          compounds: ["CARDIO-734"],
          status: "Active - Dose optimization",
          publications: 11,
          milestones: "Q4 2025: Phase II completion",
        },
      ],
    },
  ],
}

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
          <p className="text-sm text-muted-foreground">Organization Overview</p>
        </div>
      </div>
      {isHovered && (
        <div className="mt-4 pt-4 border-t border-border space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">Total Budget: {data.totalBudget}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">{data.totalDepartments} Departments</span>
          </div>
          <div className="mt-2 pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground italic">Click to view global overview</p>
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
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">{data.budget}</span>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Active Projects</p>
            {data.projects.map((project: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-foreground">{project.name}</span>
                <div className="flex gap-1">
                  <Badge variant="secondary" className="text-xs px-2 py-0.5">
                    {project.phase}
                  </Badge>
                </div>
              </div>
            ))}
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
          <p className="text-xs text-muted-foreground">{data.memberCount} members</p>
        </div>
      </div>
      {isHovered && (
        <div className="mt-3 pt-3 border-t border-border space-y-3">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Team Members</p>
            {data.members.map((member: string, idx: number) => (
              <p key={idx} className="text-xs text-foreground leading-relaxed">
                {member}
              </p>
            ))}
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Compounds</p>
            <div className="flex gap-1 flex-wrap">
              {data.compounds.map((compound: string, idx: number) => (
                <Badge key={idx} variant="secondary" className="text-xs px-2 py-0.5">
                  <Pill className="h-3 w-3 mr-1" />
                  {compound}
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-primary" />
              <p className="text-xs text-foreground font-medium">{data.status}</p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
              <p className="text-xs text-muted-foreground">{data.milestones}</p>
            </div>
          </div>
        </div>
      )}
      </Card>
    </>
  )
}

const nodeTypes = {
  organization: OrganizationNode,
  department: DepartmentNode,
  team: TeamNode,
}

const edgeTypes = {
  departmentTeam: DepartmentTeamEdge,
  organizationDepartment: OrganizationDepartmentEdge,
}

interface WorkspaceGraphProps {
  onWorkspaceSelect: (workspaceId: string | null) => void
  selectedWorkspace: string | null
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

function WorkspaceGraphInner({ onWorkspaceSelect, selectedWorkspace }: WorkspaceGraphProps) {
  const { fitView } = useReactFlow()

  const { initialNodes, initialEdges } = useMemo(() => {
    console.log("🏗️  Building initial nodes and edges...")
    console.log("📌 Selected Workspace:", selectedWorkspace)
    const nodes: Node[] = []
    const edges: Edge[] = []

    // Add organization node at the top center
    nodes.push({
      id: mockData.organization.id,
      type: "organization",
      position: { x: 0, y: -300 },
      width: 320,
      height: 200,
      data: {
        label: mockData.organization.name,
        totalBudget: mockData.organization.totalBudget,
        totalDepartments: mockData.organization.totalDepartments,
        selected: selectedWorkspace === mockData.organization.id,
      },
    })
    console.log("✅ Created organization node:", mockData.organization.id)

    const departmentSpacing = 500
    const totalWidth = mockData.departments.length * departmentSpacing
    const startX = -totalWidth / 2 + departmentSpacing / 2

    mockData.departments.forEach((dept, deptIndex) => {
      const deptX = startX + deptIndex * departmentSpacing
      const deptY = 0

      // Add edge from organization to department
      const orgEdge = {
        id: `${mockData.organization.id}-${dept.id}`,
        source: mockData.organization.id,
        target: dept.id,
        type: "organizationDepartment",
        animated: selectedWorkspace === mockData.organization.id,
        style: {
          stroke: selectedWorkspace === mockData.organization.id ? "hsl(217 91% 60%)" : "hsl(240 5% 64%)",
          strokeWidth: selectedWorkspace === mockData.organization.id ? 3 : 2,
        },
      }
      console.log(`➕ Creating org→dept edge: ${orgEdge.id}`, {
        animated: orgEdge.animated,
        stroke: orgEdge.style.stroke,
        strokeWidth: orgEdge.style.strokeWidth,
      })
      edges.push(orgEdge)

      nodes.push({
        id: dept.id,
        type: "department",
        position: { x: deptX, y: deptY },
        width: 280,
        height: 150,
        data: {
          label: dept.name,
          teams: dept.teams.length,
          budget: dept.budget,
          projects: dept.projects,
          selected: selectedWorkspace === dept.id,
        },
      })

      // Stagger teams vertically to prevent overlap between departments
      // Middle department (index 1) teams go higher, outer departments go lower
      const baseTeamYOffset = 500
      const yStagger = deptIndex === 1 ? -200 : 0 // Middle department teams 200px higher
      const teamYOffset = baseTeamYOffset + yStagger

      const teamSpacing = 350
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
            memberCount: team.members.length,
            members: team.members,
            compounds: team.compounds,
            status: team.status,
            publications: team.publications,
            milestones: team.milestones,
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
        console.log(`➕ Creating dept→team edge: ${teamEdge.id}`, {
          animated: teamEdge.animated,
          stroke: teamEdge.style.stroke,
          strokeWidth: teamEdge.style.strokeWidth,
        })
        edges.push(teamEdge)
      })
    })

    console.log("📊 Summary:", {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      orgToDepEdges: edges.filter((e) => e.type === "organizationDepartment").length,
      deptToTeamEdges: edges.filter((e) => e.type === "departmentTeam").length,
    })
    return { initialNodes: nodes, initialEdges: edges }
  }, [selectedWorkspace])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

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
        const isOrgSelected = selectedWorkspace === mockData.organization.id
        const isEdgeFromOrg = edge.source === mockData.organization.id
        const isTargetSelected = edge.target === selectedWorkspace
        const isSourceSelected = edge.source === selectedWorkspace
        const shouldAnimate = isTargetSelected || isSourceSelected || (isOrgSelected && isEdgeFromOrg)

        console.log(`  Edge ${edge.id}:`, {
          isOrgSelected,
          isEdgeFromOrg,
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
  }, [selectedWorkspace, setNodes, setEdges])

  const onNodeClick = useCallback(
    (_: any, node: Node) => {
      if (node.type === "team") {
        onWorkspaceSelect(node.id === selectedWorkspace ? null : node.id)
      } else if (node.type === "organization") {
        onWorkspaceSelect(node.id === selectedWorkspace ? null : node.id)
      } else if (node.type === "department") {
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
          <h2 className="text-xl font-bold text-foreground mb-2">Drug Research Facility</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Departments → Research Teams • Click team to focus • Hover for details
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
