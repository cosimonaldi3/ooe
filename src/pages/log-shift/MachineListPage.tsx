import { useNavigate } from "react-router-dom"
import { Factory, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useActiveMachines } from "@/hooks/useMachines"

export function MachineListPage() {
  const navigate = useNavigate()
  const { data: machines, isLoading } = useActiveMachines()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Shift Log</h1>
        <p className="text-muted-foreground">
          Select a machine to view recent shifts or log a new one
        </p>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading machines…</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(machines ?? []).map((machine) => (
          <Card
            key={machine.id}
            className="cursor-pointer transition-colors hover:bg-accent/50"
            onClick={() => navigate(`/log/machine/${machine.id}`)}
          >
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Factory className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{machine.code}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {machine.name}
                </p>
                {machine.location && (
                  <p className="text-xs text-muted-foreground truncate">
                    {machine.location}
                  </p>
                )}
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
            </CardContent>
          </Card>
        ))}
      </div>

      {!isLoading && (machines ?? []).length === 0 && (
        <p className="text-sm text-muted-foreground">
          No active machines found. Add machines in the Admin section first.
        </p>
      )}
    </div>
  )
}
