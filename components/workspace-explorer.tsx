"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, Send, X, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import WorkspaceGraph from "./workspace-graph"
import { useOrganizationData } from "@/hooks/use-organization-data"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function WorkspaceExplorer() {
  const { data: organizationData, loading, error } = useOrganizationData()
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null)
  const [chatInput, setChatInput] = useState("")
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([])

  const handleWorkspaceSelect = (workspaceId: string | null) => {
    setSelectedWorkspace(workspaceId)

    if (!organizationData) return

    if (workspaceId) {
      // Check if it's the company view
      if (workspaceId === organizationData.id) {
        setMessages([
          {
            role: "assistant",
            content: `Chat focused on ${organizationData.name}. Ask me anything about the company, all departments, or cross-department insights.`,
          },
        ])
      } else {
        // Check if it's a department
        const department = organizationData.departments.find((d) => d.id === workspaceId)

        if (department) {
          const totalTeams = department.teams.length
          const totalEmployees = department.teams.flatMap((t) => t.employees).length

          setMessages([
            {
              role: "assistant",
              content: `Chat focused on ${department.name} department. Ask me anything about the ${totalTeams} teams, ${totalEmployees} employees, or department-wide activities.`,
            },
          ])
        } else {
          // Check if it's a team
          const team = organizationData.departments
            .flatMap((d) => d.teams)
            .find((t) => t.id === workspaceId)

          if (team) {
            const totalEmployees = team.employees.length

            setMessages([
              {
                role: "assistant",
                content: `Chat focused on ${team.name} team. Ask me anything about the ${totalEmployees} employees, team projects, or team-wide activities.`,
              },
            ])
          } else {
            // Check if it's an employee
            const employee = organizationData.departments
              .flatMap((d) => d.teams)
              .flatMap((t) => t.employees)
              .find((e) => e.id === workspaceId)

            if (employee) {
              setMessages([
                {
                  role: "assistant",
                  content: `Chat focused on ${employee.name}, ${employee.role}. Ask me anything about their work, experience, or projects.`,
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
    if (!chatInput.trim() || !organizationData) return

    setMessages((prev) => [...prev, { role: "user", content: chatInput }])

    // Simulate AI response
    setTimeout(() => {
      let response = ""

      if (selectedWorkspace === organizationData.id) {
        // Company view response
        const totalTeams = organizationData.departments.flatMap((d) => d.teams).length
        const totalEmployees = organizationData.departments.flatMap((d) => d.teams).flatMap((t) => t.employees).length

        response = `Company overview: ${organizationData.name} has ${organizationData.departments.length} departments with ${totalTeams} teams and ${totalEmployees} employees. I can provide insights across departments or help you drill down into specific areas.`
      } else if (selectedWorkspace) {
        // Check if it's a department
        const department = organizationData.departments.find((d) => d.id === selectedWorkspace)

        if (department) {
          const totalEmployees = department.teams.flatMap((t) => t.employees).length
          response = `${department.name} is one of our key departments. With ${department.teams.length} teams and ${totalEmployees} employees, we're working on cutting-edge projects. What would you like to know about this department?`
        } else {
          // Check if it's a team
          const team = organizationData.departments
            .flatMap((d) => d.teams)
            .find((t) => t.id === selectedWorkspace)

          if (team) {
            response = `${team.name} has ${team.employees.length} employees focused on their specialized area. I can provide details about their ongoing projects, team members, and achievements.`
          } else {
            // Check if it's an employee
            const employee = organizationData.departments
              .flatMap((d) => d.teams)
              .flatMap((t) => t.employees)
              .find((e) => e.id === selectedWorkspace)

            if (employee) {
              response = `${employee.name} is a ${employee.role}. ${employee.identity_context} I can help you learn more about their work and experience.`
            } else {
              response = `I can help you explore the company. Try clicking on a department, team, or employee to focus the conversation.`
            }
          }
        }
      } else {
        response = `I can help you explore ${organizationData.name}. Try clicking on a department, team, or employee to focus the conversation.`
      }

      setMessages((prev) => [...prev, { role: "assistant", content: response }])
    }, 500)

    setChatInput("")
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center p-8">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error loading organization data</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="flex h-screen">
      <div className="flex-1 relative">
        <WorkspaceGraph
          onWorkspaceSelect={handleWorkspaceSelect}
          selectedWorkspace={selectedWorkspace}
          organizationData={organizationData}
        />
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
          {selectedWorkspace && organizationData ? (
            <Badge variant="outline" className="text-xs">
              Focused on{" "}
              {selectedWorkspace === organizationData.id
                ? organizationData.name
                : organizationData.departments.find((d) => d.id === selectedWorkspace)?.name ||
                  organizationData.departments
                    .flatMap((d) => d.teams)
                    .find((t) => t.id === selectedWorkspace)?.name ||
                  organizationData.departments
                    .flatMap((d) => d.teams)
                    .flatMap((t) => t.employees)
                    .find((e) => e.id === selectedWorkspace)?.name}
            </Badge>
          ) : (
            <p className="text-xs text-muted-foreground">Ask about any entity or click one to focus</p>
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
