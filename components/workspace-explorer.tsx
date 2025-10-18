"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, Send, X } from "lucide-react"
import { cn } from "@/lib/utils"
import WorkspaceGraph from "./workspace-graph"

// Mock data structure
const mockData = {
  departments: [
    {
      id: "oncology",
      name: "Oncology Research",
      teams: [
        {
          id: "solid-tumors",
          name: "Solid Tumors",
          workspaces: [],
        },
        {
          id: "hematology",
          name: "Hematological Malignancies",
          workspaces: [],
        },
      ],
    },
    {
      id: "neurology",
      name: "Neurology & CNS",
      teams: [
        {
          id: "neurodegen",
          name: "Neurodegenerative Diseases",
          workspaces: [],
        },
        {
          id: "neuroimmune",
          name: "Neuroimmunology",
          workspaces: [],
        },
      ],
    },
    {
      id: "cardio",
      name: "Cardiovascular",
      teams: [
        {
          id: "heart-failure",
          name: "Heart Failure Research",
          workspaces: [],
        },
        {
          id: "metabolic-cardio",
          name: "Metabolic Cardiovascular",
          workspaces: [],
        },
      ],
    },
  ],
}

export default function WorkspaceExplorer() {
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null)
  const [chatInput, setChatInput] = useState("")
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([])

  const handleWorkspaceSelect = (workspaceId: string | null) => {
    setSelectedWorkspace(workspaceId)

    if (workspaceId) {
      // Check if it's the global/organization view
      if (workspaceId === "global") {
        setMessages([
          {
            role: "assistant",
            content: `Chat focused on global department overview. Ask me anything about the organization, all departments, or cross-department insights.`,
          },
        ])
      } else {
        // Check if it's a department
        const department = mockData.departments.find((d) => d.id === workspaceId)

        if (department) {
          const totalTeams = department.teams.length
          const totalWorkspaces = department.teams.flatMap((t) => t.workspaces).length

          setMessages([
            {
              role: "assistant",
              content: `Chat focused on ${department.name} department. Ask me anything about the ${totalTeams} teams, ${totalWorkspaces} workspaces, or department-wide activities.`,
            },
          ])
        } else {
          // Check if it's a team
          const team = mockData.departments
            .flatMap((d) => d.teams)
            .find((t) => t.id === workspaceId)

          if (team) {
            const totalWorkspaces = team.workspaces.length

            setMessages([
              {
                role: "assistant",
                content: `Chat focused on ${team.name} team. Ask me anything about the ${totalWorkspaces} workspaces, team members, or team-wide activities.`,
              },
            ])
          } else {
            // Check if it's a workspace
            const workspace = mockData.departments
              .flatMap((d) => d.teams)
              .flatMap((t) => t.workspaces)
              .find((w) => w.id === workspaceId)

            if (workspace) {
              setMessages([
                {
                  role: "assistant",
                  content: `Chat focused on ${workspace.name}'s workspace. Ask me anything about their notes, experiments, or publications.`,
                },
              ])
            }
          }
        }
      }
    } else {
      setMessages([])
    }
  }

  const handleSendMessage = () => {
    if (!chatInput.trim()) return

    setMessages((prev) => [...prev, { role: "user", content: chatInput }])

    // Simulate AI response
    setTimeout(() => {
      let response = ""

      if (selectedWorkspace === "global") {
        // Global/organization view response
        const totalTeams = mockData.departments.flatMap((d) => d.teams).length

        response = `Global overview: PharmaCorp Research has ${mockData.departments.length} departments with ${totalTeams} research teams. I can provide insights across departments or help you drill down into specific therapeutic areas.`
      } else if (selectedWorkspace) {
        // Check if it's a department
        const department = mockData.departments.find((d) => d.id === selectedWorkspace)

        if (department) {
          response = `${department.name} is one of our key therapeutic areas. With ${department.teams.length} specialized teams, we're advancing multiple research programs. What would you like to know about this department?`
        } else {
          // Check if it's a team
          const team = mockData.departments
            .flatMap((d) => d.teams)
            .find((t) => t.id === selectedWorkspace)

          if (team) {
            response = `${team.name} is focused on critical research in their therapeutic area. I can provide details about their ongoing projects, team members, and research milestones.`
          } else {
            response = `I can help you explore the research facility. Try clicking on a department or team to focus the conversation.`
          }
        }
      } else {
        response = `I can help you explore all research areas across PharmaCorp. Try clicking on a department or team to focus the conversation.`
      }

      setMessages((prev) => [...prev, { role: "assistant", content: response }])
    }, 500)

    setChatInput("")
  }

  return (
    <div className="flex h-screen">
      <div className="flex-1 relative">
        <WorkspaceGraph onWorkspaceSelect={handleWorkspaceSelect} selectedWorkspace={selectedWorkspace} />
      </div>

      {/* Chat Panel - unchanged */}
      <div className="w-[400px] border-l border-border flex flex-col bg-card">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-foreground">AI Assistant</h2>
            {selectedWorkspace && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  handleWorkspaceSelect(null)
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          {selectedWorkspace ? (
            <Badge variant="outline" className="text-xs">
              Focused on{" "}
              {selectedWorkspace === "global"
                ? "Global Department"
                : mockData.departments.find((d) => d.id === selectedWorkspace)?.name ||
                  mockData.departments
                    .flatMap((d) => d.teams)
                    .find((t) => t.id === selectedWorkspace)?.name}
            </Badge>
          ) : (
            <p className="text-xs text-muted-foreground">Ask about any workspace or click one to focus</p>
          )}
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Start by asking a question or click a workspace to focus the conversation
                </p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    "p-3 rounded-lg",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground ml-8"
                      : "bg-secondary text-secondary-foreground mr-8",
                  )}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border">
          <div className="flex gap-2">
            <Input
              placeholder="Ask about workspaces..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSendMessage()
                }
              }}
              className="flex-1 bg-background"
            />
            <Button onClick={handleSendMessage} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
