import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts'
import { 
  Play, 
  Calendar, 
  TrendingUp, 
  Target,
  DollarSign,
  BarChart3,
  Download,
  Settings
} from 'lucide-react'
import { useTrading } from '../context/TradingContext'

const mockBacktestData = [
  { date: '2024-01-01', balance: 1000, trades: 0 },
  { date: '2024-01-02', balance: 1050, trades: 5 },
  { date: '2024-01-03', balance: 980, trades: 8 },
  { date: '2024-01-04', balance: 1120, trades: 12 },
  { date: '2024-01-05', balance: 1080, trades: 15 },
  { date: '2024-01-06', balance: 1200, trades: 18 },
  { date: '2024-01-07', balance: 1150, trades: 22 },
]

const mockTradeDistribution = [
  { outcome: 'Wins', count: 65, percentage: 65 },
  { outcome: 'Losses', count: 35, percentage: 35 },
]

function Backtesting() {
  const { strategies } = useTrading()
  const [backtestSettings, setBacktestSettings] = useState({
    strategy: 'martingale',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    initialBalance: 1000,
    asset: 'EURUSD'
  })
  
  const [backtestResults, setBacktestResults] = useState(null)
  const [isRunning, setIsRunning] = useState(false)

  const handleRunBacktest = async () => {
    setIsRunning(true)
    
    // Simulate backtest running
    setTimeout(() => {
      setBacktestResults({
        totalTrades: 156,
        winRate: 64.7,
        totalProfit: 248.50,
        maxDrawdown: 15.2,
        sharpeRatio: 1.34,
        profitFactor: 1.82,
        avgWin: 18.75,
        avgLoss: -12.30,
        maxConsecutiveWins: 8,
        maxConsecutiveLosses: 4,
        tradingDays: 31,
        tradesPerDay: 5.03
      })
      setIsRunning(false)
    }, 3000)
  }

  const assets = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD',
    'EURJPY', 'GBPJPY', 'EURGBP', 'AUDJPY', 'NZDUSD'
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Strategy Backtesting</h1>
          <p className="text-dark-300">Test your strategies on historical data</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Backtest Configuration */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Backtest Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Strategy
                </label>
                <select
                  className="select-field w-full"
                  value={backtestSettings.strategy}
                  onChange={(e) => setBacktestSettings({
                    ...backtestSettings,
                    strategy: e.target.value
                  })}
                >
                  {strategies.map(strategy => (
                    <option key={strategy.id} value={strategy.id}>
                      {strategy.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Asset
                </label>
                <select
                  className="select-field w-full"
                  value={backtestSettings.asset}
                  onChange={(e) => setBacktestSettings({
                    ...backtestSettings,
                    asset: e.target.value
                  })}
                >
                  {assets.map(asset => (
                    <option key={asset} value={asset}>{asset}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  className="input-field w-full"
                  value={backtestSettings.startDate}
                  onChange={(e) => setBacktestSettings({
                    ...backtestSettings,
                    startDate: e.target.value
                  })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  className="input-field w-full"
                  value={backtestSettings.endDate}
                  onChange={(e) => setBacktestSettings({
                    ...backtestSettings,
                    endDate: e.target.value
                  })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Initial Balance ($)
                </label>
                <input
                  type="number"
                  className="input-field w-full"
                  value={backtestSettings.initialBalance}
                  onChange={(e) => setBacktestSettings({
                    ...backtestSettings,
                    initialBalance: parseFloat(e.target.value) || 1000
                  })}
                />
              </div>

              <button
                onClick={handleRunBacktest}
                disabled={isRunning}
                className="btn-primary w-full flex items-center justify-center space-x-2"
              >
                {isRunning ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Running...</span>
                  </>
                ) : (
                  <>
                    <Play size={20} />
                    <span>Run Backtest</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          {backtestResults ? (
            <div className="space-y-6">
              {/* Performance Metrics */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Backtest Results</h3>
                  <div className="flex space-x-2">
                    <button className="btn-secondary flex items-center space-x-2">
                      <Download size={16} />
                      <span>Export</span>
                    </button>
                    <button className="btn-secondary flex items-center space-x-2">
                      <Settings size={16} />
                      <span>Details</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-dark-700 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <DollarSign size={16} className="text-green-500" />
                      <span className="text-sm text-dark-300">Total Profit</span>
                    </div>
                    <p className="text-xl font-semibold text-green-500">
                      ${backtestResults.totalProfit.toFixed(2)}
                    </p>
                  </div>

                  <div className="p-4 bg-dark-700 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Target size={16} className="text-blue-500" />
                      <span className="text-sm text-dark-300">Win Rate</span>
                    </div>
                    <p className="text-xl font-semibold text-blue-500">
                      {backtestResults.winRate.toFixed(1)}%
                    </p>
                  </div>

                  <div className="p-4 bg-dark-700 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <BarChart3 size={16} className="text-purple-500" />
                      <span className="text-sm text-dark-300">Total Trades</span>
                    </div>
                    <p className="text-xl font-semibold text-white">
                      {backtestResults.totalTrades}
                    </p>
                  </div>

                  <div className="p-4 bg-dark-700 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp size={16} className="text-yellow-500" />
                      <span className="text-sm text-dark-300">Sharpe Ratio</span>
                    </div>
                    <p className="text-xl font-semibold text-yellow-500">
                      {backtestResults.sharpeRatio.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Performance Chart */}
              <div className="card">
                <h4 className="text-lg font-semibold text-white mb-4">Balance Over Time</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={mockBacktestData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e293b', 
                        border: '1px solid #475569',
                        borderRadius: '8px' 
                      }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Detailed Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                  <h4 className="text-lg font-semibold text-white mb-4">Trade Distribution</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={mockTradeDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                      <XAxis dataKey="outcome" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1e293b', 
                          border: '1px solid #475569',
                          borderRadius: '8px' 
                        }} 
                      />
                      <Bar 
                        dataKey="count" 
                        fill="#3b82f6" 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="card">
                  <h4 className="text-lg font-semibold text-white mb-4">Risk Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-dark-300">Max Drawdown</span>
                      <span className="text-red-400">{backtestResults.maxDrawdown}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-300">Profit Factor</span>
                      <span className="text-white">{backtestResults.profitFactor}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-300">Avg Win</span>
                      <span className="text-green-400">${backtestResults.avgWin}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-300">Avg Loss</span>
                      <span className="text-red-400">${backtestResults.avgLoss}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-300">Max Consecutive Wins</span>
                      <span className="text-white">{backtestResults.maxConsecutiveWins}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-300">Max Consecutive Losses</span>
                      <span className="text-white">{backtestResults.maxConsecutiveLosses}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="text-center py-12">
                <BarChart3 size={64} className="mx-auto text-dark-600 mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Backtest Results</h3>
                <p className="text-dark-300 mb-6">
                  Configure your backtest settings and click "Run Backtest" to see historical performance.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-md mx-auto">
                  <div className="p-4 bg-dark-700 rounded-lg">
                    <Calendar size={24} className="mx-auto text-blue-500 mb-2" />
                    <p className="text-sm text-dark-300">Select date range</p>
                  </div>
                  <div className="p-4 bg-dark-700 rounded-lg">
                    <Target size={24} className="mx-auto text-green-500 mb-2" />
                    <p className="text-sm text-dark-300">Choose strategy</p>
                  </div>
                  <div className="p-4 bg-dark-700 rounded-lg">
                    <Play size={24} className="mx-auto text-purple-500 mb-2" />
                    <p className="text-sm text-dark-300">Run backtest</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default Backtesting