"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Edit, Trash2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  getChemicals,
  getRanks,
  getPestServices,
  getMarketingCategories,
  createChemical,
  updateChemical,
  deleteChemical,
  createRank,
  updateRank,
  deleteRank,
  createPestService,
  updatePestService,
  deletePestService,
  createMarketingCategory,
  updateMarketingCategory,
  deleteMarketingCategory,
} from "@/lib/supabase/queries"

interface LookupItem {
  id: string
  value: string
  description?: string
  isActive: boolean
}

interface LookupCategory {
  name: string
  label: string
  items: LookupItem[]
}

export default function LookupDataPage() {
  const [loading, setLoading] = useState(true)
  const [chemicals, setChemicals] = useState<any[]>([])
  const [ranks, setRanks] = useState<any[]>([])
  const [pestServices, setPestServices] = useState<any[]>([])
  const [marketingCategories, setMarketingCategories] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("chemicals")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<any | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    code: "",
    level: 1,
    brand: "",
    supplier: "",
    cost_per_unit: 0,
    unit_of_measure: "",
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [chemicalsData, ranksData, servicesData, categoriesData] = await Promise.all([
        getChemicals(),
        getRanks(),
        getPestServices(),
        getMarketingCategories(),
      ])

      setChemicals(chemicalsData || [])
      setRanks(ranksData || [])
      setPestServices(servicesData || [])
      setMarketingCategories(categoriesData || [])
    } catch (error) {
      console.error("Error loading lookup data:", error)
      toast.error("Failed to load lookup data")
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingItem(null)
    setFormData({
      name: "",
      description: "",
      code: "",
      level: 1,
      brand: "",
      supplier: "",
      cost_per_unit: 0,
      unit_of_measure: "",
    })
    setDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setFormData({
      name: item.name || item.service_name || "",
      description: item.description || "",
      code: item.code || "",
      level: item.level || 1,
      brand: item.brand || "",
      supplier: item.supplier || "",
      cost_per_unit: item.cost_per_unit || 0,
      unit_of_measure: item.unit_of_measure || "",
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Name is required")
      return
    }

    try {
      if (selectedCategory === "chemicals") {
        const data = {
          name: formData.name,
          description: formData.description,
          brand: formData.brand,
          supplier: formData.supplier,
          cost_per_unit: formData.cost_per_unit,
          unit_of_measure: formData.unit_of_measure,
          is_active: true,
        }

        if (editingItem) {
          await updateChemical(editingItem.id, data)
        } else {
          await createChemical(data)
        }
      } else if (selectedCategory === "ranks") {
        const data = {
          name: formData.name,
          code: formData.code,
          description: formData.description,
          level: formData.level,
          is_active: true,
        }

        if (editingItem) {
          await updateRank(editingItem.id, data)
        } else {
          await createRank(data)
        }
      } else if (selectedCategory === "pest-services") {
        const data = {
          service_name: formData.name,
          description: formData.description,
          is_active: true,
        }

        if (editingItem) {
          await updatePestService(editingItem.id, data)
        } else {
          await createPestService(data)
        }
      } else if (selectedCategory === "marketing-categories") {
        const data = {
          name: formData.name,
          code: formData.code,
          description: formData.description,
          is_active: true,
        }

        if (editingItem) {
          await updateMarketingCategory(editingItem.id, data)
        } else {
          await createMarketingCategory(data)
        }
      }

      toast.success(editingItem ? "Item updated successfully" : "Item added successfully")
      setDialogOpen(false)
      loadData()
    } catch (error) {
      console.error("Error saving item:", error)
      toast.error("Failed to save item")
    }
  }

  const handleDelete = async (itemId: string | number) => {
    try {
      if (selectedCategory === "chemicals") {
        await deleteChemical(itemId as string)
      } else if (selectedCategory === "ranks") {
        await deleteRank(itemId as string)
      } else if (selectedCategory === "pest-services") {
        await deletePestService(itemId as number)
      } else if (selectedCategory === "marketing-categories") {
        await deleteMarketingCategory(itemId as number)
      }

      toast.success("Item deleted successfully")
      loadData()
    } catch (error) {
      console.error("Error deleting item:", error)
      toast.error("Failed to delete item")
    }
  }

  const getCurrentItems = () => {
    switch (selectedCategory) {
      case "chemicals":
        return chemicals
      case "ranks":
        return ranks
      case "pest-services":
        return pestServices
      case "marketing-categories":
        return marketingCategories
      default:
        return []
    }
  }

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const currentItems = getCurrentItems()
  const totalItems = chemicals.length + ranks.length + pestServices.length + marketingCategories.length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Lookup Data Management</h1>
        <p className="text-muted-foreground">Manage system lookup data and reference values</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">System-wide categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Across all categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Currently in use</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Lookup Categories</CardTitle>
              <CardDescription>Manage reference data for the system</CardDescription>
            </div>
            <Button onClick={handleAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="chemicals">Chemicals</TabsTrigger>
              <TabsTrigger value="ranks">Ranks</TabsTrigger>
              <TabsTrigger value="pest-services">Pest Services</TabsTrigger>
              <TabsTrigger value="marketing-categories">Categories</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedCategory} className="mt-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      {selectedCategory === "chemicals" && <TableHead>Brand</TableHead>}
                      {selectedCategory === "ranks" && <TableHead>Level</TableHead>}
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                          No items found. Click "Add Item" to create one.
                        </TableCell>
                      </TableRow>
                    ) : (
                      currentItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.name || item.service_name}</TableCell>
                          <TableCell className="text-muted-foreground">{item.description || "-"}</TableCell>
                          {selectedCategory === "chemicals" && (
                            <TableCell className="text-muted-foreground">{item.brand || "-"}</TableCell>
                          )}
                          {selectedCategory === "ranks" && (
                            <TableCell className="text-muted-foreground">{item.level || "-"}</TableCell>
                          )}
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Item" : "Add New Item"}</DialogTitle>
            <DialogDescription>
              {editingItem ? "Update the lookup item details" : "Add a new lookup item to the category"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter description (optional)"
              />
            </div>
            {selectedCategory === "chemicals" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="brand">Brand</Label>
                  <Input
                    id="brand"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="Enter brand"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input
                    id="supplier"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    placeholder="Enter supplier"
                  />
                </div>
              </>
            )}
            {selectedCategory === "ranks" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="code">Code</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="Enter code"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="level">Level</Label>
                  <Input
                    id="level"
                    type="number"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: Number.parseInt(e.target.value) })}
                    placeholder="Enter level"
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{editingItem ? "Update" : "Add"} Item</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
