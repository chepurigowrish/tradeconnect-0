import { useState } from 'react'
import Landing from './components/Landing'
import ExporterDashboard from './components/ExporterDashboard'
import ImporterDashboard from './components/ImporterDashboard'
import Navbar from './components/Navbar'

function App() {
  const [user, setUser] = useState(null); // { role: 'exporter' | 'importer', ...details }

  if (!user) {
    return (
      <div className="app-container">
        <Landing onLogin={(userData) => setUser(userData)} />
      </div>
    )
  }

  return (
    <div className="app-container">
      <Navbar user={user} onLogout={() => setUser(null)} />
      {user.role === 'exporter' ? (
        <ExporterDashboard user={user} />
      ) : (
        <ImporterDashboard user={user} />
      )}
    </div>
  )
}

export default App
