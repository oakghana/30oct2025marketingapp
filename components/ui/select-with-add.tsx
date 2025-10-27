"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SelectWithAddProps {
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  options: Array<{ value: string; label: string }>
  onAddNew?: (newValue: string) => void
  addNewLabel?: string
  addNewPlaceholder?: string
  addNewDescription?: string
  disabled?: boolean
  required?: boolean
  className?: string
}

export function SelectWithAdd({
  value,
  onValueChange,
  placeholder = "Select an option",
  options,
  onAddNew,
  addNewLabel = "Add New Option",
  addNewPlaceholder = "Enter new option",
  addNewDescription = "Add a new option to the list",
  disabled,
  required,
  className,
}: SelectWithAddProps) {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [newValue, setNewValue] = React.useState("")
  const [localOptions, setLocalOptions] = React.useState(options)

  // Update local options when props change
  React.useEffect(() => {
    setLocalOptions(options)
  }, [options])

  const handleAddNew = () => {
    if (newValue.trim()) {
      const newOption = {
        value: newValue.toLowerCase().replace(/\s+/g, "-"),
        label: newValue.trim(),
      }

      // Add to local options
      setLocalOptions([...localOptions, newOption])

      // Call the onAddNew callback if provided
      if (onAddNew) {
        onAddNew(newValue.trim())
      }

      // Set the new value as selected
      if (onValueChange) {
        onValueChange(newOption.value)
      }

      // Reset and close
      setNewValue("")
      setIsDialogOpen(false)
    }
  }

  const handleSelectChange = (selectedValue: string) => {
    if (selectedValue === "__add_new__") {
      setIsDialogOpen(true)
    } else {
      onValueChange?.(selectedValue)
    }
  }

  return (
    <>
      <Select value={value} onValueChange={handleSelectChange} disabled={disabled} required={required}>
        <SelectTrigger className={className}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {localOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
          <SelectItem value="__add_new__" className="text-primary font-medium border-t mt-1 pt-2">
            <div className="flex items-center gap-2">
              <Plus className="size-4" />
              <span>{addNewLabel}</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{addNewLabel}</DialogTitle>
            <DialogDescription>{addNewDescription}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-option">Option Name</Label>
              <Input
                id="new-option"
                placeholder={addNewPlaceholder}
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleAddNew()
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setNewValue("")
                setIsDialogOpen(false)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleAddNew} disabled={!newValue.trim()}>
              Add Option
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
