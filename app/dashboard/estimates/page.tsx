"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Loader2, Plus, Edit, Eye, Send } from "lucide-react"
import Link from "next/link"
import { generatePDF } from "@/lib/pdf-generator"
import { useToast } from "@/hooks/use-toast"

export default function EstimatesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [entriesPerPage, setEntriesPerPage] = useState("10")
  const [estimates, setEstimates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    async function fetchEstimates() {
      try {
        const response = await fetch("/api/pest-control-estimates")
        const result = await response.json()

        if (result.success) {
          setEstimates(result.data || [])
        } else {
          throw new Error(result.error)
        }
      } catch (error) {
        console.error("[v0] Error fetching estimates:", error)
        toast({
          title: "Error",
          description: "Failed to load estimates. Please try again.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchEstimates()
  }, [toast])

  const handleDownloadPDF = () => {
    generatePDF({
      title: "JCR Estimates Report",
      subtitle: "Estimates from Marketing Department",
      date: new Date().toLocaleDateString(),
      data: estimates.map((est, idx) => ({
        sn: idx + 1,
        jcrNumber: est.jcr_number || "NO",
        estimateNumber: est.estimate_number,
        discount: `${est.discount_percentage || 0}%`,
        commission: `${est.commission_rate || 0}%`,
        clientName: est.client_name,
        totalAmount: `GHS ${est.total_amount?.toFixed(2) || "0.00"}`,
        createdAt: new Date(est.created_at).toLocaleDateString(),
        status: est.sent_to_accounts ? "Invoice Generated" : "Pending",
      })),
      columns: [
        { key: "sn", label: "S/N" },
        { key: "jcrNumber", label: "JCR No." },
        { key: "estimateNumber", label: "Estimate ID" },
        { key: "discount", label: "Discount" },
        { key: "commission", label: "Commission" },
        { key: "clientName", label: "Client" },
        { key: "totalAmount", label: "Amount" },
        { key: "createdAt", label: "Date" },
        { key: "status", label: "Status" },
      ],
      summary: {
        "Total Estimates": estimates.length.toString(),
        "Pending Invoices": estimates.filter((e) => !e.sent_to_accounts).length.toString(),
        Completed: estimates.filter((e) => e.sent_to_accounts).length.toString(),
      },
    })
    toast({ title: "Generating PDF", description: "Your estimates report is being generated" })
  }

  const filteredEstimates = estimates.filter(
    (estimate) =>
      estimate.client_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      estimate.estimate_number?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading estimates...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-gray-900">
              Estimates with JCR Data
            </h1>
            <Link href="/dashboard/estimates/create">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create New Estimate
              </Button>
            </Link>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Manage estimates from Marketing Department - Add JCR data and send to Accounts for invoicing
          </p>
        </div>

        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 bg-transparent">
              All Estimates
            </Button>
            <Button onClick={handleDownloadPDF} variant="outline" className="gap-2 bg-transparent">
              <Download className="h-4 w-4" />
              Download All Estimates
            </Button>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Show</span>
              <Select value={entriesPerPage} onValueChange={setEntriesPerPage}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-600">entries</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Search:</span>
              <Input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
                placeholder="Search estimates..."
              />
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">S/N</TableHead>
                  <TableHead className="font-semibold text-gray-700">JCR No.</TableHead>
                  <TableHead className="font-semibold text-gray-700">ESTIMATE_ID</TableHead>
                  <TableHead className="font-semibold text-gray-700">DISC</TableHead>
                  <TableHead className="font-semibold text-gray-700">COMM</TableHead>
                  <TableHead className="font-semibold text-gray-700">CLIENT</TableHead>
                  <TableHead className="font-semibold text-gray-700">ESTIMATE AND COMPLETION DATE</TableHead>
                  <TableHead className="font-semibold text-gray-700">Take Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEstimates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No estimates found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEstimates.map((estimate, index) => (
                    <TableRow key={estimate.id} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                      <TableCell className="text-gray-700">{index + 1}</TableCell>
                      <TableCell className="text-gray-700">{estimate.jcr_number || "NO"}</TableCell>
                      <TableCell className="text-gray-700">{estimate.estimate_number}</TableCell>
                      <TableCell className="text-gray-700">{estimate.discount_percentage || 0}%</TableCell>
                      <TableCell className="text-gray-700">{estimate.commission_rate || 0}%</TableCell>
                      <TableCell className="text-gray-700">{estimate.client_name}</TableCell>
                      <TableCell className="text-gray-700">
                        GHS {estimate.total_amount?.toFixed(2) || "0.00"} & Request Completed on{" "}
                        {new Date(estimate.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/estimates/view?id=${estimate.id}`}>
                            <Button variant="ghost" size="sm" title="View Details">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          {!estimate.sent_to_accounts && (
                            <>
                              <Link href={`/dashboard/estimates/create?estimateId=${estimate.id}`}>
                                <Button variant="ghost" size="sm" title="Edit Estimate">
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Link href={`/dashboard/invoices/raise?estimateId=${estimate.id}`}>
                                <Button variant="outline" size="sm">
                                  <Send className="h-4 w-4 mr-1" />
                                  Raise Invoice
                                </Button>
                              </Link>
                            </>
                          )}
                          {estimate.sent_to_accounts && (
                            <span className="text-xs text-muted-foreground px-2 py-1 bg-green-50 text-green-700 rounded">
                              Invoice Generated
                            </span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <div>
              Showing 1 to {Math.min(Number.parseInt(entriesPerPage), filteredEstimates.length)} of{" "}
              {filteredEstimates.length} entries
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" className="bg-cyan-500 text-white hover:bg-cyan-600">
                1
              </Button>
              <Button variant="outline" size="sm">
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
