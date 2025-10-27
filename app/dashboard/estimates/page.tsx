"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronDown, Download, Loader2 } from "lucide-react"
import Link from "next/link"
import { generatePDF } from "@/lib/pdf-generator"
import { useToast } from "@/hooks/use-toast"
import { getEstimates } from "@/lib/supabase/queries"
import { mapEstimateFromDb } from "@/lib/supabase/mappers"

export default function EstimatesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [entriesPerPage, setEntriesPerPage] = useState("10")
  const [estimates, setEstimates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    async function fetchEstimates() {
      try {
        const data = await getEstimates({ status: "approved" })
        const mappedData = data.map(mapEstimateFromDb)
        setEstimates(mappedData)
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

  const filteredEstimates = estimates.filter((estimate) =>
    estimate.clientName?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDownloadPDF = () => {
    generatePDF({
      title: "JCR Estimates Report",
      subtitle: "Estimates from Marketing Department",
      date: new Date().toLocaleDateString(),
      data: filteredEstimates.map((est, idx) => ({
        sn: idx + 1,
        jcrNumber: est.jcrNumber || "NO",
        estimateNumber: est.estimateNumber,
        discount: `${est.discount}%`,
        commission: `${est.commission}%`,
        clientName: est.clientName,
        totalAmount: `GHS ${est.totalAmount.toFixed(2)}`,
        createdAt: est.createdAt,
        status: est.invoiceGenerated ? "Invoice Generated" : "Pending",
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
        "Total Estimates": filteredEstimates.length.toString(),
        "Pending Invoices": filteredEstimates.filter((e) => !e.invoiceGenerated).length.toString(),
        Completed: filteredEstimates.filter((e) => e.invoiceGenerated).length.toString(),
      },
    })
    toast({ title: "Generating PDF", description: "Your estimates report is being generated" })
  }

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
          <h1 className="text-2xl font-normal text-gray-600">
            Raise Your Invoice on the Updated JCR Estimate Here [ **PLEASE SELECT THE RIGHT JCR DATA]
          </h1>
        </div>

        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 bg-transparent">
              Estimates With JCR From Marketing Department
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
                {filteredEstimates.map((estimate, index) => (
                  <TableRow key={estimate.id} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                    <TableCell className="text-gray-700">{index + 1}</TableCell>
                    <TableCell className="text-gray-700">{estimate.jcrNumber || "NO"}</TableCell>
                    <TableCell className="text-gray-700">{estimate.estimateNumber}</TableCell>
                    <TableCell className="text-gray-700">{estimate.discount}%</TableCell>
                    <TableCell className="text-gray-700">{estimate.commission}%</TableCell>
                    <TableCell className="text-gray-700">{estimate.clientName}</TableCell>
                    <TableCell className="text-gray-700">
                      {estimate.totalAmount.toFixed(2)} & Request Completed on {estimate.createdAt}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            Select Action <ChevronDown className="ml-1 h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {estimate.invoiceGenerated ? (
                            <DropdownMenuItem disabled>Invoice Already Generated</DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/invoices/raise?estimateId=${estimate.id}`}>RAISE AN INVOICE</Link>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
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
