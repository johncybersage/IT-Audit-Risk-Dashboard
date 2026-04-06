import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import OverviewPage     from './pages/OverviewPage.jsx';
import AccessLogsPage   from './pages/AccessLogsPage.jsx';
import ViolationsPage   from './pages/ViolationsPage.jsx';
import SqlQueriesPage   from './pages/SqlQueriesPage.jsx';
import AuditSummaryPage from './pages/AuditSummaryPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <Routes>
              <Route path="/"             element={<OverviewPage />} />
              <Route path="/access-logs"  element={<AccessLogsPage />} />
              <Route path="/violations"   element={<ViolationsPage />} />
              <Route path="/sql-queries"  element={<SqlQueriesPage />} />
              <Route path="/audit-summary" element={<AuditSummaryPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
