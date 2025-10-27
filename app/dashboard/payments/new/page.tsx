"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function MakePaymentPage() {
  const { toast } = useToast()
  const router = useRouter()
  const [formData, setFormData] = useState({
    estimateCode: "",
    servicesRequested: "",
    paymentMethod: "",
    bankAccount: "",
    amountPaid: "",
    region: "",
    remarks: "",
    serviceCompletedDate: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast({
      title: "Payment Recorded",
      description: "The payment has been successfully recorded.",
    })
    router.push("/dashboard/payments")
  }

  return (
    <div className="space-y-6">
      {/* Header with Logo */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image src="/logo.png" alt="QCC Logo" width={120} height={40} className="object-contain" />
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-semibold text-gray-700 text-center">MAKE PAYMENT HERE</h1>
      </div>

      <Card>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Estimate Code and Client */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-semibold">Estimate Code#</Label>
                <Input
                  value={formData.estimateCode}
                  onChange={(e) => setFormData({ ...formData, estimateCode: e.target.value })}
                  placeholder="ET053-001-212"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">SERVICES REQUESTED</p>
              </div>
              <div>
                <Label className="text-sm font-semibold">Client</Label>
                <Input value="TOYOTA GHANA - KUMASI" disabled className="mt-1 bg-gray-50" />
                <p className="text-xs text-gray-500 mt-1">CURRENT RATES PER UNIT | TOTAL COST FOR EACH</p>
              </div>
            </div>

            {/* Services Table */}
            <div className="overflow-x-auto border rounded-lg">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">SERVICE</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">CHEMICAL</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">QTY</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">RATE</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="px-4 py-3 text-sm">Insect Control</td>
                    <td className="px-4 py-3 text-sm">Fumithos (Kg) (Ton)</td>
                    <td className="px-4 py-3 text-sm">15</td>
                    <td className="px-4 py-3 text-sm text-right">11.10</td>
                    <td className="px-4 py-3 text-sm text-right">21078.9</td>
                  </tr>
                  <tr className="border-t">
                    <td className="px-4 py-3 text-sm">Insect Control</td>
                    <td className="px-4 py-3 text-sm">Odimalo (m2)</td>
                    <td className="px-4 py-3 text-sm">6</td>
                    <td className="px-4 py-3 text-sm text-right">0.28</td>
                    <td className="px-4 py-3 text-sm text-right">700</td>
                  </tr>
                  <tr className="border-t">
                    <td className="px-4 py-3 text-sm">Insect Control</td>
                    <td className="px-4 py-3 text-sm">Defence Ulv (m3)</td>
                    <td className="px-4 py-3 text-sm">3</td>
                    <td className="px-4 py-3 text-sm text-right">0.18</td>
                    <td className="px-4 py-3 text-sm text-right">216</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-end gap-32">
                <span className="text-sm font-semibold">OPERATIONAL COST</span>
                <span className="text-sm">2199.49</span>
              </div>
              <div className="flex justify-end gap-32">
                <span className="text-sm font-semibold">SUB TOTAL</span>
                <span className="text-sm">24194.39</span>
              </div>
              <div className="flex justify-end gap-32">
                <span className="text-sm font-semibold">DISCOUNT(10%)</span>
                <span className="text-sm">2419.439</span>
              </div>
              <div className="flex justify-end gap-32 text-red-600">
                <span className="text-sm font-semibold">(A) TAX EXCLUSIVE TOTAL</span>
                <span className="text-sm font-semibold">GHC21774.951</span>
              </div>
            </div>

            {/* Team Assigned */}
            <div>
              <Label className="text-sm font-semibold">Team Assigned</Label>
              <Input placeholder="Enter team name" className="mt-1" />
            </div>

            {/* Payment Details */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-semibold">How Much Was Paid by Customer?</Label>
                <Input
                  type="number"
                  value={formData.amountPaid}
                  onChange={(e) => setFormData({ ...formData, amountPaid: e.target.value })}
                  placeholder="0.00"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold">Region/District Where work was done</Label>
                <Input
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                  placeholder="Enter region"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-semibold">METHOD OF PAYMENT</Label>
                <Select
                  value={formData.paymentMethod}
                  onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="-Select Payment Method-" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                    <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-semibold">BANK ACCOUNTS/CHEQUE/MOMO NUMBER</Label>
                <Input
                  value={formData.bankAccount}
                  onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
                  placeholder="Enter account details"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-semibold">PAYMENT REMARKS [IF FULL PAYMENT WAS NOT MADE]</Label>
                <Textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="ENTER ANY REMARKS ON PAYMENT HERE"
                  rows={3}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold">DATE SERVICES WAS COMPLETED</Label>
                <Input
                  type="date"
                  value={formData.serviceCompletedDate}
                  onChange={(e) => setFormData({ ...formData, serviceCompletedDate: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex justify-center pt-4">
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700 px-8">
                MAKE PAYMENT ON ET053-001-212
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-gray-600">ALL RIGHT RESERVED TO THE ISD @ 2023 | Tel : 203</div>
    </div>
  )
}
