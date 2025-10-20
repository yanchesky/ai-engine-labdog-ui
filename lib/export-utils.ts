import { Message, PersonResult } from '@/components/workspace-explorer'

export interface ExportData {
  what: string
  who: string
  why: string
}

/**
 * Converts chat messages with people results to CSV-ready data
 * @param messages Array of chat messages
 * @returns Array of export data with what, who, why columns
 */
export function convertMessagesToCSVData(messages: Message[]): ExportData[] {
  const csvData: ExportData[] = []

  messages.forEach((message) => {
    if (message.role === 'assistant' && message.people && message.people.length > 0) {
      // Find the corresponding user question
      const userMessageIndex = messages.findIndex(m => m === message) - 1
      const userQuestion = userMessageIndex >= 0 ? messages[userMessageIndex]?.content : 'Unknown query'

      message.people.forEach((person: PersonResult) => {
        csvData.push({
          what: userQuestion,
          who: `${person.name} (${person.role})`,
          why: person.justification
        })
      })
    }
  })

  return csvData
}

/**
 * Converts data array to CSV string format
 * @param data Array of export data
 * @returns CSV string
 */
export function arrayToCSV(data: ExportData[]): string {
  if (data.length === 0) {
    return 'what,who,why\n'
  }

  const headers = 'what,who,why'
  const rows = data.map(row =>
    `"${escapeCSVField(row.what)}","${escapeCSVField(row.who)}","${escapeCSVField(row.why)}"`
  )

  return [headers, ...rows].join('\n')
}

/**
 * Escapes special characters in CSV fields
 * @param field String field to escape
 * @returns Escaped string safe for CSV
 */
function escapeCSVField(field: string): string {
  // Replace double quotes with escaped double quotes
  return field.replace(/"/g, '""')
}

/**
 * Downloads CSV data as a file
 * @param csvContent CSV string content
 * @param filename Optional filename (defaults to chat-results-{timestamp}.csv)
 */
export function downloadCSV(csvContent: string, filename?: string): void {
  const defaultFilename = `chat-results-${new Date().toISOString().split('T')[0]}.csv`
  const finalFilename = filename || defaultFilename

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', finalFilename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}

/**
 * Main export function that handles the complete CSV export process
 * @param messages Array of chat messages
 * @param filename Optional filename
 * @returns Number of records exported
 */
export function exportChatResultsToCSV(messages: Message[], filename?: string): number {
  const csvData = convertMessagesToCSVData(messages)
  const csvContent = arrayToCSV(csvData)
  downloadCSV(csvContent, filename)
  return csvData.length
}