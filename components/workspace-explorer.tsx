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
  id: "company_001",
  name: "Lab_Company",
  type: "company",
  identity_context: "Research and development lab focused on cutting-edge technology solutions in AI, data processing, and cloud infrastructure",
  departments: [
    {
      id: "dept_001",
      name: "Engineering",
      type: "department",
      identity_context: "Engineering Department specializing in software development, infrastructure, and system architecture",
      teams: [
        {
          id: "team_001",
          name: "Backend_Team",
          type: "team",
          identity_context: "Development team focused on backend systems, APIs, and microservices architecture",
          employees: [
            {
              id: "emp_001",
              name: "John Doe",
              role: "Python Backend Developer",
              type: "employee",
              identity_context: "Expert in FastAPI, Django, and async Python. 5 years experience with microservices and RESTful API design.",
              work_record: [],
              context: "8 years of professional experience in Python Backend Developer"
            },
            {
              id: "emp_002",
              name: "Jane Smith",
              role: "Data Engineer",
              type: "employee",
              identity_context: "Specialist in Apache Kafka and Spark. Expert in building real-time data pipelines with 4 years experience.",
              work_record: [],
              context: "8 years of professional experience in Data Engineer"
            },
            {
              id: "emp_003",
              name: "Mike Johnson",
              role: "Python Backend Developer",
              type: "employee",
              identity_context: "Senior backend developer with Django expertise. Strong focus on scalable architecture and API performance.",
              work_record: [],
              context: "8 years of professional experience in Python Backend Developer"
            }
          ]
        },
        {
          id: "team_002",
          name: "Infrastructure_Team",
          type: "team",
          identity_context: "Team focused on DevOps, cloud infrastructure, and platform engineering",
          employees: [
            {
              id: "emp_004",
              name: "Sarah Wilson",
              role: "DevOps Engineer",
              type: "employee",
              identity_context: "Kubernetes and Docker expert. AWS certified with 6 years experience in CI/CD and infrastructure automation.",
              work_record: [],
              context: "5 years of professional experience in DevOps Engineer"
            },
            {
              id: "emp_005",
              name: "Tom Brown",
              role: "DevOps Engineer",
              type: "employee",
              identity_context: "Terraform specialist. Expert in infrastructure as code and cloud cost optimization.",
              work_record: [],
              context: "5 years of professional experience in DevOps Engineer"
            }
          ]
        }
      ]
    },
    {
      id: "dept_002",
      name: "Data_Science",
      type: "department",
      identity_context: "Data Science Department specializing in machine learning, data engineering, and analytics",
      teams: [
        {
          id: "team_003",
          name: "ML_Team",
          type: "team",
          identity_context: "Team focused on machine learning model development and deployment",
          employees: [
            {
              id: "emp_006",
              name: "Emily Chen",
              role: "ML Engineer",
              type: "employee",
              identity_context: "ML Engineer with TensorFlow and PyTorch expertise. Specialized in NLP and computer vision with 5 years experience.",
              work_record: [],
              context: "5 years of professional experience in ML Engineer"
            },
            {
              id: "emp_007",
              name: "David Lee",
              role: "ML Engineer",
              type: "employee",
              identity_context: "MLOps specialist focused on model deployment and monitoring. Strong Python and Kubernetes skills.",
              work_record: [],
              context: "4 years of professional experience in ML Engineer"
            }
          ]
        },
        {
          id: "team_004",
          name: "Data_Platform_Team",
          type: "team",
          identity_context: "Team focused on data pipelines, ETL, and analytics infrastructure",
          employees: [
            {
              id: "emp_008",
              name: "Lisa Martinez",
              role: "Data Engineer",
              type: "employee",
              identity_context: "Senior Data Engineer with expertise in Kafka, Airflow, and Spark. 7 years experience in large-scale data systems.",
              work_record: [],
              context: "6 years of professional experience in Data Engineer"
            },
            {
              id: "emp_009",
              name: "Robert Taylor",
              role: "Data Engineer",
              type: "employee",
              identity_context: "Real-time data processing expert. Specialized in stream processing and data quality monitoring.",
              work_record: [],
              context: "7 years of professional experience in Data Engineer"
            }
          ]
        }
      ]
    }
  ]
}

export default function WorkspaceExplorer() {
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null)
  const [chatInput, setChatInput] = useState("")
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([])

  const handleWorkspaceSelect = (workspaceId: string | null) => {
    setSelectedWorkspace(workspaceId)

    if (workspaceId) {
      // Check if it's the company view
      if (workspaceId === mockData.id) {
        setMessages([
          {
            role: "assistant",
            content: `Chat focused on ${mockData.name}. Ask me anything about the company, all departments, or cross-department insights.`,
          },
        ])
      } else {
        // Check if it's a department
        const department = mockData.departments.find((d) => d.id === workspaceId)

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
          const team = mockData.departments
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
            const employee = mockData.departments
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
    if (!chatInput.trim()) return

    setMessages((prev) => [...prev, { role: "user", content: chatInput }])

    // Simulate AI response
    setTimeout(() => {
      let response = ""

      if (selectedWorkspace === mockData.id) {
        // Company view response
        const totalTeams = mockData.departments.flatMap((d) => d.teams).length
        const totalEmployees = mockData.departments.flatMap((d) => d.teams).flatMap((t) => t.employees).length

        response = `Company overview: ${mockData.name} has ${mockData.departments.length} departments with ${totalTeams} teams and ${totalEmployees} employees. I can provide insights across departments or help you drill down into specific areas.`
      } else if (selectedWorkspace) {
        // Check if it's a department
        const department = mockData.departments.find((d) => d.id === selectedWorkspace)

        if (department) {
          const totalEmployees = department.teams.flatMap((t) => t.employees).length
          response = `${department.name} is one of our key departments. With ${department.teams.length} teams and ${totalEmployees} employees, we're working on cutting-edge projects. What would you like to know about this department?`
        } else {
          // Check if it's a team
          const team = mockData.departments
            .flatMap((d) => d.teams)
            .find((t) => t.id === selectedWorkspace)

          if (team) {
            response = `${team.name} has ${team.employees.length} employees focused on their specialized area. I can provide details about their ongoing projects, team members, and achievements.`
          } else {
            // Check if it's an employee
            const employee = mockData.departments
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
        response = `I can help you explore ${mockData.name}. Try clicking on a department, team, or employee to focus the conversation.`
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
              {selectedWorkspace === mockData.id
                ? mockData.name
                : mockData.departments.find((d) => d.id === selectedWorkspace)?.name ||
                  mockData.departments
                    .flatMap((d) => d.teams)
                    .find((t) => t.id === selectedWorkspace)?.name ||
                  mockData.departments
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
