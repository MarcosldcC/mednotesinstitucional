"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"

export type TimePeriod = "weekly" | "biweekly" | "monthly" | "quarterly" | "semester" | "custom"

interface TimeFiltersProps {
  selectedPeriod: TimePeriod
  onPeriodChange: (period: TimePeriod) => void
  customStartDate?: Date
  customEndDate?: Date
  onCustomDateChange?: (start: Date | undefined, end: Date | undefined) => void
  compareWithPrevious?: boolean
  onCompareChange?: (compare: boolean) => void
}

const periodLabels: Record<TimePeriod, string> = {
  weekly: "Semanal",
  biweekly: "Quinzenal",
  monthly: "Mensal",
  quarterly: "Trimestral",
  semester: "Semestral",
  custom: "Personalizado",
}

export function TimeFilters({
  selectedPeriod,
  onPeriodChange,
  customStartDate,
  customEndDate,
  onCustomDateChange,
  compareWithPrevious = false,
  onCompareChange,
}: TimeFiltersProps) {
  const [isStartOpen, setIsStartOpen] = useState(false)
  const [isEndOpen, setIsEndOpen] = useState(false)

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex gap-2">
        {(Object.keys(periodLabels) as TimePeriod[]).map((period) => (
          <Button
            key={period}
            variant={selectedPeriod === period ? "default" : "outline"}
            size="sm"
            onClick={() => onPeriodChange(period)}
            className={cn(
              selectedPeriod === period && "bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
            )}
          >
            {periodLabels[period]}
          </Button>
        ))}
      </div>

      {selectedPeriod === "custom" && onCustomDateChange && (
        <div className="flex items-center gap-2">
          <Popover open={isStartOpen} onOpenChange={setIsStartOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "w-[200px] justify-start text-left font-normal",
                  !customStartDate && "text-mn-muted"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {customStartDate ? format(customStartDate, "PPP", { locale: ptBR }) : "Data inicial"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={customStartDate}
                onSelect={(date) => {
                  onCustomDateChange(date, customEndDate)
                  setIsStartOpen(false)
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <span className="text-mn-muted">até</span>

          <Popover open={isEndOpen} onOpenChange={setIsEndOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "w-[200px] justify-start text-left font-normal",
                  !customEndDate && "text-mn-muted"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {customEndDate ? format(customEndDate, "PPP", { locale: ptBR }) : "Data final"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={customEndDate}
                onSelect={(date) => {
                  onCustomDateChange(customStartDate, date)
                  setIsEndOpen(false)
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      )}

      {onCompareChange && (
        <Button
          variant={compareWithPrevious ? "default" : "outline"}
          size="sm"
          onClick={() => onCompareChange(!compareWithPrevious)}
          className={cn(
            compareWithPrevious && "bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
          )}
        >
          Comparar com período anterior
        </Button>
      )}
    </div>
  )
}
