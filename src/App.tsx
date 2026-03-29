import { BrowserRouter, Routes, Route } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AppLayout } from "@/components/AppLayout"
import { DashboardPage } from "@/pages/dashboard/DashboardPage"
import { MachineListPage } from "@/pages/log-shift/MachineListPage"
import { MachineShiftsPage } from "@/pages/log-shift/MachineShiftsPage"
import { LogShiftPage } from "@/pages/log-shift/LogShiftPage"
import { MachinesPage } from "@/pages/admin/MachinesPage"
import { PartNumbersPage } from "@/pages/admin/PartNumbersPage"
import { CapacityPage } from "@/pages/admin/CapacityPage"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/log" element={<MachineListPage />} />
            <Route path="/log/machine/:machineId" element={<MachineShiftsPage />} />
            <Route path="/log/machine/:machineId/new" element={<LogShiftPage />} />
            <Route path="/log/machine/:machineId/edit/:shiftLogId" element={<LogShiftPage />} />
            <Route path="/admin/machines" element={<MachinesPage />} />
            <Route path="/admin/part-numbers" element={<PartNumbersPage />} />
            <Route path="/admin/capacity" element={<CapacityPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
