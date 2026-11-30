import { create } from 'zustand'

export type BoardView = 'board' | 'table'
export type ReportCsvSeparator = ',' | ';'

const SIDEBAR_HIDDEN_KEY = 'mas-care:sidebar-hidden'

function readSidebarHidden() {
  try {
    return localStorage.getItem(SIDEBAR_HIDDEN_KEY) === '1'
  } catch {
    return false
  }
}

type UiState = {
  sidebarOpen: boolean
  /** Oculta el menú de navegación en pantallas grandes; se recuerda entre sesiones. */
  sidebarHidden: boolean
  /** null = not chosen yet (auto-pick first branch); 'all' = user chose "Todas". */
  activeBranchId: string | null | 'all'
  boardView: BoardView
  /** Last report type opened from the /informes index, for a "resume" link. UI preference only — never report data. */
  lastReportType: string | null
  /** Preferred CSV separator for report exports. UI preference only. */
  reportCsvSeparator: ReportCsvSeparator
  toggleSidebar: () => void
  toggleSidebarHidden: () => void
  setActiveBranchId: (id: string | null | 'all') => void
  setBoardView: (view: BoardView) => void
  setLastReportType: (type: string | null) => void
  setReportCsvSeparator: (separator: ReportCsvSeparator) => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  sidebarHidden: readSidebarHidden(),
  activeBranchId: null,
  boardView: 'table',
  lastReportType: null,
  reportCsvSeparator: ',',
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleSidebarHidden: () =>
    set((state) => {
      const sidebarHidden = !state.sidebarHidden
      try {
        localStorage.setItem(SIDEBAR_HIDDEN_KEY, sidebarHidden ? '1' : '0')
      } catch {
        // Sin almacenamiento disponible: la preferencia solo vale para esta sesión.
      }
      return { sidebarHidden }
    }),
  setActiveBranchId: (activeBranchId) => set({ activeBranchId }),
  setBoardView: (boardView) => set({ boardView }),
  setLastReportType: (lastReportType) => set({ lastReportType }),
  setReportCsvSeparator: (reportCsvSeparator) => set({ reportCsvSeparator }),
}))
