"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Search, Send, X, AlertCircle, ChevronRight, ChevronLeft, Download } from "lucide-react"
import { cn } from "@/lib/utils"
import WorkspaceGraph from "./workspace-graph"
import { useOrganizationData } from "@/hooks/use-organization-data"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { DynamicCompanyStatus } from "./dynamic-company-status"
import { exportChatResultsToCSV } from "@/lib/export-utils"
import { useToast } from "@/hooks/use-toast"

export interface PersonResult {
  object_id: string
  object_type: string
  name: string
  role: string
  justification: string
  relevance_score: number
}

export interface Message {
  role: "user" | "assistant"
  content: string
  people?: PersonResult[]
}

export default function WorkspaceExplorer() {
  const { data: organizationData, loading, error } = useOrganizationData()
  const { toast } = useToast()
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null)
  const [chatInput, setChatInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [includePeople, setIncludePeople] = useState(false)
  const [relevantPeople, setRelevantPeople] = useState<PersonResult[]>([])
  const [isChatPanelVisible, setIsChatPanelVisible] = useState(true)
  const [isProcessingQuery, setIsProcessingQuery] = useState(false)
  const [currentQuery, setCurrentQuery] = useState<string>("")

  const handleDownloadResults = () => {
    try {
      const recordCount = exportChatResultsToCSV(messages)

      if (recordCount === 0) {
        toast({
          title: "No results to export",
          description: "There are no chat results with people data to export to CSV.",
          variant: "default",
        })
      } else {
        toast({
          title: "Download started",
          description: `Exported ${recordCount} record${recordCount === 1 ? '' : 's'} to CSV.`,
          variant: "default",
        })
      }
    } catch (error) {
      toast({
        title: "Export failed",
        description: "There was an error exporting the chat results. Please try again.",
        variant: "destructive",
      })
    }
  }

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

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !organizationData) return

    const userQuestion = chatInput
    setChatInput("")
    setCurrentQuery(userQuestion)
    setMessages((prev) => [...prev, { role: "user", content: userQuestion }])

    // Determine the entity ID based on selected workspace
    const entityId = selectedWorkspace || organizationData.id

    // Set loading state and add loading message
    setIsProcessingQuery(true)
    setMessages((prev) => [...prev, { role: "assistant", content: "processing_query" }])

    try {
      const peopleParam = includePeople ? "?people=true" : "?people=false"
      const response = await fetch(
        `https://milly-wishful-riley.ngrok-free.dev/api/agent/${entityId}/query${peopleParam}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: JSON.stringify({ question: userQuestion }),
        }
      )

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()

      // Replace loading message with actual response
      setMessages((prev) => {
        const newMessages = [...prev]

        // Check if the response has a data field with people (when includePeople is true)
        if (data.data && Array.isArray(data.data) && data.data.length > 0 && data.data[0].object_type === "employee") {
          const peopleData = data.data as PersonResult[]
          newMessages[newMessages.length - 1] = {
            role: "assistant",
            content: `I found ${peopleData.length} relevant ${peopleData.length === 1 ? 'person' : 'people'}:`,
            people: peopleData,
          }
          // Update relevant people to show in graph
          setRelevantPeople(peopleData)
        } else if (Array.isArray(data) && data.length > 0 && data[0].object_type === "employee") {
          // Fallback: Check if the response is directly an array of people
          const peopleData = data as PersonResult[]
          newMessages[newMessages.length - 1] = {
            role: "assistant",
            content: `I found ${peopleData.length} relevant ${peopleData.length === 1 ? 'person' : 'people'}:`,
            people: peopleData,
          }
          // Update relevant people to show in graph
          setRelevantPeople(peopleData)
        } else {
          // Standard text response
          newMessages[newMessages.length - 1] = {
            role: "assistant",
            content: data.answer || data.response || "I haven't found any matching entities.",
          }
        }

        return newMessages
      })
      setIsProcessingQuery(false)
      setCurrentQuery("")
    } catch (error) {
      console.error("Error querying agent:", error)

      // Replace loading message with error message
      setMessages((prev) => {
        const newMessages = [...prev]
        newMessages[newMessages.length - 1] = {
          role: "assistant",
          content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : "Unknown error"}. Please try again.`,
        }
        return newMessages
      })
      setIsProcessingQuery(false)
      setCurrentQuery("")
    }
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
    <div className="flex h-screen overflow-hidden">
      <div className="flex-1 relative overflow-hidden">
        <WorkspaceGraph
          onWorkspaceSelect={handleWorkspaceSelect}
          selectedWorkspace={selectedWorkspace}
          organizationData={organizationData}
          relevantPeople={relevantPeople}
        />

        {/* Toggle button for chat panel */}
        <Button
          variant="outline"
          size="icon"
          className="absolute top-4 right-4 z-10"
          onClick={() => setIsChatPanelVisible(!isChatPanelVisible)}
        >
          {isChatPanelVisible ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Chat Panel - with visibility toggle */}
      {isChatPanelVisible && (
        <div className="w-[400px] min-w-[300px] max-w-[400px] border-l border-border flex flex-col bg-card h-screen overflow-hidden">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-foreground">AI Assistant</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDownloadResults}
                  disabled={messages.length === 0}
                  title="Download results as CSV"
                >
                  <Download className="h-4 w-4" />
                </Button>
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
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Switch
                id="people-switch"
                checked={includePeople}
                onCheckedChange={setIncludePeople}
              />
              <label
                htmlFor="people-switch"
                className="text-sm font-medium text-foreground cursor-pointer"
              >
                Ask for people
              </label>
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
              <p className="text-xs text-muted-foreground">Ask about an entity or click one to focus.</p>
            )}
          </div>

          <ScrollArea className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4 min-w-0">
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
                      "p-3 rounded-lg min-w-0",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground ml-8"
                        : "bg-secondary text-secondary-foreground mr-8",
                    )}
                  >
                    {message.content === "processing_query" ? (
                      <DynamicCompanyStatus query={currentQuery} />
                    ) : (
                      <p className="text-sm leading-relaxed break-words">{message.content}</p>
                    )}
                    {message.people && message.people.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {message.people.map((person) => (
                          <div
                            key={person.object_id}
                            className="p-3 rounded-md bg-background/50 border border-border min-w-0"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="min-w-0 flex-1 mr-2">
                                <h4 className="font-semibold text-sm truncate">{person.name}</h4>
                                <p className="text-xs text-muted-foreground truncate">{person.role}</p>
                              </div>
                              <Badge variant="secondary" className="text-xs shrink-0">
                                {person.relevance_score}%
                              </Badge>
                            </div>
                            <p className="text-xs leading-relaxed text-foreground/80 break-words">
                              {person.justification}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t border-border">
            <div className="flex gap-2 items-center">
              <Input
                placeholder="Ask about workspaces..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSendMessage()
                  }
                }}
                className="flex-1 min-w-0 bg-background"
              />
              <Button onClick={handleSendMessage} size="icon" className="shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
