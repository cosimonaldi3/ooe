import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface MultiSelectProps {
  options: { value: string; label: string }[]
  selected: string[]
  onSelectionChange: (selected: string[]) => void
  placeholder?: string
  className?: string
}

export function MultiSelect({
  options,
  selected,
  onSelectionChange,
  placeholder = "Select...",
  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)

  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onSelectionChange(selected.filter((v) => v !== value))
    } else {
      onSelectionChange([...selected, value])
    }
  }

  const displayText = selected.length > 0
    ? `${selected.length} selected`
    : placeholder

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-[200px] justify-between font-normal", className)}
        >
          {displayText}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-1" align="start">
        <div className="max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => toggle(opt.value)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
            >
              <div
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-sm border",
                  selected.includes(opt.value) ? "bg-primary text-primary-foreground" : "border-input"
                )}
              >
                {selected.includes(opt.value) && <Check className="h-3 w-3" />}
              </div>
              {opt.label}
            </button>
          ))}
        </div>
        {selected.length > 0 && (
          <button
            onClick={() => onSelectionChange([])}
            className="w-full border-t px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear all
          </button>
        )}
      </PopoverContent>
    </Popover>
  )
}
