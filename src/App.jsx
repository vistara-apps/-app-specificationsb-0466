import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Trading from './pages/Trading'
import Strategies from './pages/Strategies'
import Backtesting from './pages/Backtesting'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import { TradingProvider } from './context/TradingContext'

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <TradingProvider>
      <div className="flex h-screen bg-dark-900 text-white">
        <Sidebar collapsed={sidebarCollapsed} onToggle={setSidebarCollapsed} />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          
          <main className="flex-1 overflow-auto p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-full"
            >
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/trading" element={<Trading />} />
                <Route path="/strategies" element={<Strategies />} />
                <Route path="/backtesting" element={<Backtesting />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </motion.div>
          </main>
        </div>
      </div>
    </TradingProvider>
  )
}

export default App