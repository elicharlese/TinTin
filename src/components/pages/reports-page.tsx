"use client"

import { useState, Suspense } from "react"
import {
  Database,
  Settings,
  FileText,
  Download,
  Upload,
  Filter,
  Clock,
  Zap,
  Eye,
  Play,
  Save,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { DataFlowProgress } from "@/components/ui/progress"
import { useSearchParams } from "next/navigation"
import { CashFlowPage } from "@/components/pages/cash-flow-page"

const getTableSx = () => ({
  color: (theme: { palette: { mode: "light" | "dark" } }) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
  "& .MuiTableCell-root": {
    color: (theme: { palette: { mode: "light" | "dark" } }) =>
      theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  "& thead .MuiTableCell-root": {
    color: (theme: { palette: { mode: "light" | "dark" } }) =>
      theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
  },
  "& .MuiTableSortLabel-root": {
    color: (theme: { palette: { mode: "light" | "dark" } }) =>
      theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    "&.Mui-active": {
      color: (theme: { palette: { mode: "light" | "dark" } }) =>
        theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    },
    "& .MuiTableSortLabel-icon": {
      color: (theme: { palette: { mode: "light" | "dark" } }) =>
        theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    },
  },
})


const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const formatCurrency = (value: number) => currencyFormatter.format(value)

function ReportsContent() {
  const searchParams = useSearchParams()
  const view = searchParams.get("view") || "reports"

  const featureSections = [
    { id: "data-gathering", label: "Data Gathering", icon: Database },
    { id: "processing", label: "Processing", icon: Settings },
    { id: "templates", label: "Templates", icon: FileText },
    { id: "filters", label: "Filters", icon: Filter },
    { id: "automation", label: "Automation", icon: Clock },
    { id: "delivery", label: "Delivery", icon: Send },
  ]

  // Data gathering state
  const [dataSource, setDataSource] = useState<string>("")
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [apiUrl, setApiUrl] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [manualData, setManualData] = useState("")
  const [processedData, setProcessedData] = useState<any[]>([])

  // Processing state
  const [processingStatus, setProcessingStatus] = useState<"idle" | "processing" | "completed" | "error">("idle")

  // Template and report state
  const [selectedTemplate, setSelectedTemplate] = useState<string>("")
  const [reportTitle, setReportTitle] = useState("")
  const [reportDescription, setReportDescription] = useState("")

  // Scheduling state
  const [scheduleFrequency, setScheduleFrequency] = useState("")
  const [recipientEmails, setRecipientEmails] = useState("")

  // Progress states
  const [importProgress, setImportProgress] = useState({ progress: 0, dataProcessed: 0, status: 'idle' as 'idle' | 'active' | 'completed' | 'error', message: '' })
  const [processingProgress, setProcessingProgress] = useState({ progress: 0, dataProcessed: 0, status: 'idle' as 'idle' | 'active' | 'completed' | 'error', message: '' })
  const [exportProgress, setExportProgress] = useState({ progress: 0, dataProcessed: 0, status: 'idle' as 'idle' | 'active' | 'completed' | 'error', message: '' })

  // API handlers for data gathering
  const handleDataImport = async () => {
    setImportProgress({ progress: 0, dataProcessed: 0, status: 'active', message: 'Initializing import...' })

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setImportProgress(prev => {
          const newProgress = Math.min(prev.progress + Math.random() * 15, 90)
          const newDataProcessed = Math.floor(newProgress * 10)
          return {
            ...prev,
            progress: newProgress,
            dataProcessed: newDataProcessed,
            message: newProgress < 30 ? 'Connecting to data source...' :
                    newProgress < 60 ? 'Downloading data...' :
                    newProgress < 90 ? 'Processing data...' : 'Finalizing import...'
          }
        })
      }, 500)

      if (dataSource === "csv" && uploadedFile) {
        const formData = new FormData()
        formData.append('file', uploadedFile)

        const response = await fetch('/api/reports/upload-data', {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          }
        })

        const result = await response.json()
        if (result.success) {
          setProcessedData(result.data)
          setImportProgress({ progress: 100, dataProcessed: result.data.length, status: 'completed', message: 'Import completed successfully' })
        } else {
          setImportProgress({ progress: 0, dataProcessed: 0, status: 'error', message: 'Import failed' })
        }
      } else if (dataSource === "api") {
        const response = await fetch('/api/reports/fetch-api-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          },
          body: JSON.stringify({
            url: apiUrl,
            apiKey: apiKey
          })
        })

        const result = await response.json()
        if (result.success) {
          const data = Array.isArray(result.data) ? result.data : [result.data]
          setProcessedData(data)
          setImportProgress({ progress: 100, dataProcessed: data.length, status: 'completed', message: 'API data imported successfully' })
        } else {
          setImportProgress({ progress: 0, dataProcessed: 0, status: 'error', message: 'API import failed' })
        }
      } else if (dataSource === "manual") {
        const response = await fetch('/api/reports/process-manual-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
          },
          body: JSON.stringify({
            data: manualData
          })
        })

        const result = await response.json()
        if (result.success) {
          const data = Array.isArray(result.data) ? result.data : [result.data]
          setProcessedData(data)
          setImportProgress({ progress: 100, dataProcessed: data.length, status: 'completed', message: 'Manual data processed successfully' })
        } else {
          setImportProgress({ progress: 0, dataProcessed: 0, status: 'error', message: 'Manual data processing failed' })
        }
      }

      clearInterval(progressInterval)
    } catch (error) {
      console.error('Data import error:', error)
      setImportProgress({ progress: 0, dataProcessed: 0, status: 'error', message: 'Import failed due to an error' })
    }
  }

  // Data processing handler
  const handleProcessData = async () => {
    setProcessingProgress({ progress: 0, dataProcessed: 0, status: 'active', message: 'Initializing processing...' })

    try {
      // Simulate processing progress
      const progressInterval = setInterval(() => {
        setProcessingProgress(prev => {
          const newProgress = Math.min(prev.progress + Math.random() * 20, 95)
          const newDataProcessed = Math.floor((newProgress / 100) * processedData.length)
          return {
            ...prev,
            progress: newProgress,
            dataProcessed: newDataProcessed,
            message: newProgress < 25 ? 'Analyzing data structure...' :
                    newProgress < 50 ? 'Applying transformations...' :
                    newProgress < 75 ? 'Validating data...' :
                    newProgress < 95 ? 'Finalizing processing...' : 'Processing complete'
          }
        })
      }, 600)

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 3000))

      clearInterval(progressInterval)
      setProcessingProgress({
        progress: 100,
        dataProcessed: processedData.length,
        status: 'completed',
        message: 'Data processing completed successfully'
      })
      setProcessingStatus("completed")
    } catch (error) {
      console.error('Data processing error:', error)
      setProcessingProgress({
        progress: 0,
        dataProcessed: 0,
        status: 'error',
        message: 'Data processing failed'
      })
      setProcessingStatus("error")
    }
  }

  // PDF generation handler
  const handleGeneratePDF = async () => {
    setExportProgress({ progress: 0, dataProcessed: 0, status: 'active', message: 'Preparing PDF generation...' })

    try {
      // Simulate PDF generation progress
      const progressInterval = setInterval(() => {
        setExportProgress(prev => {
          const newProgress = Math.min(prev.progress + Math.random() * 25, 90)
          return {
            ...prev,
            progress: newProgress,
            message: newProgress < 20 ? 'Preparing data...' :
                    newProgress < 40 ? 'Generating layout...' :
                    newProgress < 60 ? 'Applying branding...' :
                    newProgress < 80 ? 'Rendering PDF...' : 'Finalizing PDF...'
          }
        })
      }, 800)

      const response = await fetch('/api/reports/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({
          title: reportTitle,
          description: reportDescription,
          data: processedData,
          template: selectedTemplate,
          branding: "default"
        })
      })

      clearInterval(progressInterval)

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${reportTitle || 'report'}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        setExportProgress({
          progress: 100,
          dataProcessed: processedData.length,
          status: 'completed',
          message: 'PDF generated and downloaded successfully'
        })
      } else {
        setExportProgress({
          progress: 0,
          dataProcessed: 0,
          status: 'error',
          message: 'PDF generation failed'
        })
        console.error('PDF generation failed')
      }
    } catch (error) {
      setExportProgress({
        progress: 0,
        dataProcessed: 0,
        status: 'error',
        message: 'PDF generation failed due to an error'
      })
      console.error('PDF generation error:', error)
    }
  }


  if (view === "cash-flow") {
    return (
      <div className="space-y-4">
        <CashFlowPage />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 space-y-10 text-foreground">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">PDF Reports Generator</h1>
        <p className="text-muted-foreground">Streamlined data-centric interface for professional PDF report generation</p>
      </div>

      <div className="space-y-12">
        <section id="data-gathering" className="space-y-4">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">Data Gathering</h2>
              <p className="text-sm text-muted-foreground">Import from databases, APIs, CSV/Excel, or manual JSON.</p>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Data Sources
                </CardTitle>
                <CardDescription>
                  Import data from various sources for report generation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label htmlFor="data-source">Select Data Source</Label>
                  <Select value={dataSource} onValueChange={setDataSource}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a data source" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="database">Database Query</SelectItem>
                      <SelectItem value="api">API Endpoint</SelectItem>
                      <SelectItem value="csv">CSV Upload</SelectItem>
                      <SelectItem value="excel">Excel Upload</SelectItem>
                      <SelectItem value="manual">Manual Entry</SelectItem>
                      <SelectItem value="existing">Use Existing Data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {dataSource === "csv" && (
                  <div className="space-y-3">
                    <Label htmlFor="csv-upload">Upload CSV File</Label>
                    <Input
                      id="csv-upload"
                      type="file"
                      accept=".csv"
                      onChange={(e) => setUploadedFile(e.target.files?.[0] || null)}
                    />
                    <p className="text-sm text-muted-foreground">
                      Supported formats: CSV with headers. Max size: 10MB
                    </p>
                  </div>
                )}

                {dataSource === "api" && (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="api-url">API URL</Label>
                      <Input
                        id="api-url"
                        placeholder="https://api.example.com/data"
                        value={apiUrl}
                        onChange={(e) => setApiUrl(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="api-key">API Key (optional)</Label>
                      <Input
                        id="api-key"
                        type="password"
                        placeholder="Enter API key"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {dataSource === "manual" && (
                  <div className="space-y-3">
                    <Label htmlFor="manual-data">Enter Data (JSON format)</Label>
                    <Textarea
                      id="manual-data"
                      placeholder='[{"name": "Item 1", "value": 100}, {"name": "Item 2", "value": 200}]'
                      value={manualData}
                      onChange={(e) => setManualData(e.target.value)}
                      rows={6}
                    />
                  </div>
                )}

                <Button className="w-full" onClick={handleDataImport}>
                  <Upload className="mr-2 h-4 w-4" />
                  Import Data
                </Button>

                {/* Animated Progress Bar for Import */}
                {importProgress.status !== 'idle' && (
                  <DataFlowProgress
                    operation="import"
                    progress={importProgress.progress}
                    dataProcessed={importProgress.dataProcessed}
                    status={importProgress.status}
                    message={importProgress.message}
                    className="mt-4"
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Data Preview
                </CardTitle>
                <CardDescription>
                  Preview imported data before processing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border/40 p-4">
                  {processedData.length > 0 ? (
                    <div className="space-y-4">
                      <div className="text-sm text-muted-foreground">
                        Showing {Math.min(processedData.length, 5)} of {processedData.length} rows
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              {Object.keys(processedData[0] || {}).map(key => (
                                <th key={key} className="text-left p-2 font-medium">{key}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {processedData.slice(0, 5).map((row, index) => (
                              <tr key={index} className="border-b">
                                {Object.values(row).map((value: any, cellIndex) => (
                                  <td key={cellIndex} className="p-2">{String(value)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground">
                      <Database className="mx-auto h-8 w-8 mb-2" />
                      <p>No data imported yet</p>
                      <p className="text-sm">Select a data source and import data to see preview</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="processing" className="space-y-4">
          <div className="flex items-center gap-3">
            <Settings className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">Processing</h2>
              <p className="text-sm text-muted-foreground">Transform, clean, and preview processed datasets.</p>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Data Processing Engine
                </CardTitle>
                <CardDescription>
                  Apply transformations, aggregations, and calculations to your data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label>Processing Status</Label>
                  <div className="flex items-center gap-2">
                    {processingStatus === "idle" && (
                      <>
                        <div className="h-2 w-2 rounded-full bg-gray-400"></div>
                        <span className="text-sm">Ready to process</span>
                      </>
                    )}
                    {processingStatus === "processing" && (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm">Processing data...</span>
                      </>
                    )}
                    {processingStatus === "completed" && (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Processing completed</span>
                      </>
                    )}
                    {processingStatus === "error" && (
                      <>
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <span className="text-sm">Processing failed</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="transformations">Transformations</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select transformation" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aggregate">Aggregate by category</SelectItem>
                      <SelectItem value="filter">Filter data</SelectItem>
                      <SelectItem value="sort">Sort data</SelectItem>
                      <SelectItem value="calculate">Calculate metrics</SelectItem>
                      <SelectItem value="clean">Clean data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="custom-script">Custom Processing Script (optional)</Label>
                  <Textarea
                    id="custom-script"
                    placeholder="Enter JavaScript code for custom processing..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Play className="mr-2 h-4 w-4" />
                    Preview
                  </Button>
                  <Button className="flex-1" onClick={handleProcessData}>
                    <Zap className="mr-2 h-4 w-4" />
                    Process Data
                  </Button>
                </div>

                {/* Animated Progress Bar for Processing */}
                {processingProgress.status !== 'idle' && (
                  <DataFlowProgress
                    operation="process"
                    progress={processingProgress.progress}
                    dataProcessed={processingProgress.dataProcessed}
                    totalData={processedData.length}
                    status={processingProgress.status}
                    message={processingProgress.message}
                    className="mt-4"
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Processed Data Preview
                </CardTitle>
                <CardDescription>
                  View the results of data processing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border/40 p-4">
                  <div className="text-center text-muted-foreground">
                    <FileText className="mx-auto h-8 w-8 mb-2" />
                    <p>No processed data yet</p>
                    <p className="text-sm">Process data to see results</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="templates" className="space-y-4">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">Templates</h2>
              <p className="text-sm text-muted-foreground">Select curated layouts or craft bespoke templates.</p>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Report Templates
                </CardTitle>
                <CardDescription>
                  Choose from pre-built templates or create custom ones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="cursor-pointer border-2 hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Financial Summary</CardTitle>
                      <CardDescription>Comprehensive financial overview with charts</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">Popular</Badge>
                        <Button size="sm" variant="outline">Select</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer border-2 hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Analytics Dashboard</CardTitle>
                      <CardDescription>Interactive charts and KPIs</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">Analytics</Badge>
                        <Button size="sm" variant="outline">Select</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer border-2 hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Compliance Report</CardTitle>
                      <CardDescription>Regulatory compliance documentation</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">Compliance</Badge>
                        <Button size="sm" variant="outline">Select</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer border-2 hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Custom Template</CardTitle>
                      <CardDescription>Build your own template</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">Custom</Badge>
                        <Button size="sm" variant="outline">Create</Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Template Settings</CardTitle>
                <CardDescription>Customize your selected template</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="template-name">Template Name</Label>
                  <Input id="template-name" placeholder="Enter template name" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branding">Branding</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select branding" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="corporate">Corporate</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Layout Options</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="header" />
                      <Label htmlFor="header">Include header</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="footer" />
                      <Label htmlFor="footer">Include footer</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="toc" />
                      <Label htmlFor="toc">Table of contents</Label>
                    </div>
                  </div>
                </div>

                <Button className="w-full">
                  <Save className="mr-2 h-4 w-4" />
                  Save Template
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="filters" className="space-y-4">
          <div className="flex items-center gap-3">
            <Filter className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">Filters</h2>
              <p className="text-sm text-muted-foreground">Refine source data with advanced conditions.</p>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Advanced Filters
                </CardTitle>
                <CardDescription>
                  Refine your data before processing and report generation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label>Date Range</Label>
                  <div className="flex gap-2">
                    <Input type="date" placeholder="Start date" />
                    <Input type="date" placeholder="End date" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Keyword Search</Label>
                  <Input placeholder="Search in data..." />
                </div>

                <div className="space-y-3">
                  <Label>Conditional Filters</Label>
                  <div className="space-y-2">
                    <div className="flex gap-2 items-center">
                      <Select>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Field" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="amount">Amount</SelectItem>
                          <SelectItem value="category">Category</SelectItem>
                          <SelectItem value="date">Date</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select>
                        <SelectTrigger className="w-24">
                          <SelectValue placeholder="Op" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gt">&gt;</SelectItem>
                          <SelectItem value="lt">&lt;</SelectItem>
                          <SelectItem value="eq">=</SelectItem>
                          <SelectItem value="contains">Contains</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input placeholder="Value" className="flex-1" />
                      <Button size="sm" variant="outline">Add</Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Multi-criteria Selection</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="active-only" />
                      <Label htmlFor="active-only">Active records only</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="positive-amounts" />
                      <Label htmlFor="positive-amounts">Positive amounts only</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="recent-data" />
                      <Label htmlFor="recent-data">Recent data (last 30 days)</Label>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Save className="mr-2 h-4 w-4" />
                    Save Filter Set
                  </Button>
                  <Button className="flex-1">
                    <Filter className="mr-2 h-4 w-4" />
                    Apply Filters
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Saved Filter Sets</CardTitle>
                <CardDescription>Reuse your frequently used filters</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Monthly Expenses</p>
                      <p className="text-sm text-muted-foreground">Last 30 days, expenses only</p>
                    </div>
                    <Button size="sm" variant="outline">Load</Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Q4 Analysis</p>
                      <p className="text-sm text-muted-foreground">October-December, all categories</p>
                    </div>
                    <Button size="sm" variant="outline">Load</Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">High Value Transactions</p>
                      <p className="text-sm text-muted-foreground">Amount &gt; $1000</p>
                    </div>
                    <Button size="sm" variant="outline">Load</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="automation" className="space-y-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">Automation</h2>
              <p className="text-sm text-muted-foreground">Schedule recurring reports and trigger-based deliveries.</p>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Scheduled Reports
                </CardTitle>
                <CardDescription>
                  Automate report generation and delivery
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label htmlFor="schedule-name">Schedule Name</Label>
                  <Input id="schedule-name" placeholder="Monthly Financial Report" />
                </div>

                <div className="space-y-3">
                  <Label>Frequency</Label>
                  <Select value={scheduleFrequency} onValueChange={setScheduleFrequency}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Recipients</Label>
                  <Textarea
                    placeholder="email1@example.com, email2@example.com"
                    value={recipientEmails}
                    onChange={(e) => setRecipientEmails(e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Conditional Triggers</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="threshold-trigger" />
                      <Label htmlFor="threshold-trigger">Trigger on data threshold</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="anomaly-trigger" />
                      <Label htmlFor="anomaly-trigger">Trigger on anomalies</Label>
                    </div>
                  </div>
                </div>

                <Button className="w-full">
                  <Clock className="mr-2 h-4 w-4" />
                  Schedule Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Active Schedules</CardTitle>
                <CardDescription>Manage your automated reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Weekly Summary</p>
                      <p className="text-sm text-muted-foreground">Every Monday at 9:00 AM</p>
                      <Badge variant="secondary" className="mt-1">Active</Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline">Edit</Button>
                      <Button size="sm" variant="outline">Pause</Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Monthly Report</p>
                      <p className="text-sm text-muted-foreground">1st of every month</p>
                      <Badge variant="secondary" className="mt-1">Active</Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline">Edit</Button>
                      <Button size="sm" variant="outline">Pause</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="delivery" className="space-y-4">
          <div className="flex items-center gap-3">
            <Send className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">Delivery</h2>
              <p className="text-sm text-muted-foreground">Generate branded PDFs and distribute across channels.</p>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  PDF Generation & Delivery
                </CardTitle>
                <CardDescription>
                  Generate and deliver professional PDF reports
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label htmlFor="report-title">Report Title</Label>
                  <Input
                    id="report-title"
                    placeholder="Financial Report - Q4 2024"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="report-description">Description</Label>
                  <Textarea
                    id="report-description"
                    placeholder="Comprehensive financial analysis..."
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="space-y-3">
                  <Label>PDF Options</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="password-protect" />
                      <Label htmlFor="password-protect">Password protect</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="digital-signature" />
                      <Label htmlFor="digital-signature">Digital signature</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="multi-language" />
                      <Label htmlFor="multi-language">Multi-language support</Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Delivery Method</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select delivery method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="download">Download</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="api">API Webhook</SelectItem>
                      <SelectItem value="cloud">Cloud Storage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Eye className="mr-2 h-4 w-4" />
                    Preview PDF
                  </Button>
                  <Button className="flex-1" onClick={handleGeneratePDF}>
                    <Download className="mr-2 h-4 w-4" />
                    Generate PDF
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Report Queue</CardTitle>
                <CardDescription>Monitor report generation status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Q4 Financial Report</p>
                      <p className="text-sm text-muted-foreground">Generating PDF...</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <Badge variant="secondary">Processing</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Monthly Summary</p>
                      <p className="text-sm text-muted-foreground">Completed 2 minutes ago</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <Badge variant="secondary">Completed</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Weekly Analytics</p>
                      <p className="text-sm text-muted-foreground">Failed - Data validation error</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-red-500" />
                      <Badge variant="destructive">Failed</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}

export function ReportsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading reports...</div>}>
      <ReportsContent />
    </Suspense>
  )
}
