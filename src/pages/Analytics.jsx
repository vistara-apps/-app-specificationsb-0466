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
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Area,
  AreaChart
} from 'recharts'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target,
  Activity,
  Calendar,
  Download,
  Filter
} from 'lucide-react'

const mockPerformanceData = [
  { date: '2024-01-01', profit: 0, balance: 1000, trades: 0 },
  { date: '2024-01-02', profit: 25, balance: 1025, trades: 3 },
  { date: '2024-01-03', profit: -15, balance: 1010, trades: 5 },
  { date: '2024-01-04', profit: 45, balance: 1055, trades: 7 },
  { date: '2024-01-05', profit: 30, balance: 1085, trades: 9 },
  { date: '2024-01-06', profit: -20, balance: 1065, trades: 12 },
  { date: '2024-01-07', profit: 60, balance: 1125, trades: 15 },
]

const mockAssetData = [
  { name: 'EUR/USD', trades: 45, profit: 120, color: '#3b82f6' },
  { name: 'GBP/USD', trades: 32, profit: 85, color: '#ef4444' },
  { name: 'USD/JPY', trades: 28, profit: 65, color: '#10b981' },
  { name: 'AUD/USD', trades: 18, profit: 40, color: '#f59e0b' },
  { name: 'Others', trades: 12, profit: 25, color: '#8b5cf6' },
]

const mockStrategyData = [
  { strategy: 'Martingale', trades: 65, winRate: 68, profit: 180 },
  { strategy: 'RSI', trades: 42, winRate: 72, profit: 120 },
  { strategy: 'MACD', trades: 38, winRate: 65, profit: 95 },
  { strategy: 'EMA Cross', trades: 30, winRate: 70, profit: 85 },
]

function Analytics() {
  const [timeRange, setTimeRange] = useState('7d')
  const [selectedMetric, setSelectedMetric] = useState('profit')

  const timeRanges = [
    { value: '1d', label: '24H' },
    { value: '7d', label: '7D' },
    { value: '30d', label: '30D' },
    { value: '90d', label: '90D' },
    { value: '1y', label: '1Y' },
  ]

  const totalProfit = mockPerformanceData[mockPerformanceData.length - 1]?.balance - 1000 || 0
  const totalTrades = mockPerformanceData[mockPerformanceData.length - 1]?.trades || 0
  const winRate = 68.5
  const avgProfitPerTrade = totalTrades > 0 ? totalProfit / totalTrades : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Trading Analytics</h1>
          <p className="text-dark-300">Comprehensive analysis of your trading performance</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="select-field"
          >
            {timeRanges.map(range => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
          
          <button className="btn-secondary flex items-center space-x-2">
            <Filter size={16} />
            <span>Filter</span>
          </button>
          
          <button className="btn-primary flex items-center space-x-2">
            <Download size={16} />
            <span>Export</span>
          </button>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          {
            title: 'Total Profit',
            value: `$${totalProfit.toFixed(2)}`,
            change: '+12.5%',
            icon: DollarSign,
            color: 'text-green-500'
          },
          {
            title: 'Total Trades',
            value: totalTrades.toString(),
            change: '+8 today',
            icon: Activity,
            color: 'text-blue-500'
          },
          {
            title: 'Win Rate',
            value: `${winRate.toFixed(1)}%`,
            change: '+2.3%',
            icon: Target,
            color: 'text-purple-500'
          },
          {
            title: 'Avg Profit/Trade',
            value: `$${avgProfitPerTrade.toFixed(2)}`,
            change: '+5.2%',
            icon: TrendingUp,
            color: 'text-yellow-500'
          }
        ].map((metric, index) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-300 text-sm">{metric.title}</p>
                <p className="text-2xl font-bold text-white mt-1">{metric.value}</p>
                <p className={`text-sm mt-1 ${metric.color}`}>{metric.change}</p>
              </div>
              <div className={`p-3 rounded-lg bg-dark-700 ${metric.color}`}>
                <metric.icon size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Performance Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Performance Overview</h3>
          <div className="flex space-x-2">
            {['profit', 'balance', 'trades'].map(metric => (
              <button
                key={metric}
                onClick={() => setSelectedMetric(metric)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  selectedMetric === metric
                    ? 'bg-primary-600 text-white'
                    : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                }`}
              >
                {metric.charAt(0).toUpperCase() + metric.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={mockPerformanceData}>
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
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
            <Area 
              type="monotone" 
              dataKey={selectedMetric}
              stroke="#3b82f6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Trading by Asset</h3>
          
          <div className="flex flex-col lg:flex-row items-center">
            <div className="w-full lg:w-1/2">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={mockAssetData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="trades"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {mockAssetData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-full lg:w-1/2 mt-4 lg:mt-0">
              <div className="space-y-3">
                {mockAssetData.map((asset, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: asset.color }}
                      ></div>
                      <span className="text-white text-sm">{asset.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-white text-sm">{asset.trades} trades</p>
                      <p className="text-green-500 text-xs">${asset.profit}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Strategy Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Strategy Performance</h3>
          
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mockStrategyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="strategy" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #475569',
                  borderRadius: '8px' 
                }} 
              />
              <Bar dataKey="profit" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-4 space-y-2">
            {mockStrategyData.map((strategy, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-dark-700 rounded">
                <span className="text-white text-sm">{strategy.strategy}</span>
                <div className="flex items-center space-x-4 text-xs">
                  <span className="text-dark-300">{strategy.trades} trades</span>
                  <span className="text-blue-400">{strategy.winRate}% win</span>
                  <span className="text-green-400">${strategy.profit}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="card"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Trading Activity</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="text-left p-3 text-dark-300">Time</th>
                <th className="text-left p-3 text-dark-300">Asset</th>
                <th className="text-left p-3 text-dark-300">Strategy</th>
                <th className="text-left p-3 text-dark-300">Direction</th>
                <th className="text-left p-3 text-dark-300">Amount</th>
                <th className="text-left p-3 text-dark-300">Result</th>
                <th className="text-left p-3 text-dark-300">Profit</th>
              </tr>
            </thead>
            <tbody>
              {[
                { time: '14:23', asset: 'EUR/USD', strategy: 'RSI', direction: 'Call', amount: '$10', result: 'Win', profit: '+$8.50' },
                { time: '14:18', asset: 'GBP/USD', strategy: 'MACD', direction: 'Put', amount: '$15', result: 'Loss', profit: '-$15.00' },
                { time: '14:12', asset: 'USD/JPY', strategy: 'Martingale', direction: 'Call', amount: '$20', result: 'Win', profit: '+$17.00' },
                { time: '14:05', asset: 'AUD/USD', strategy: 'EMA Cross', direction: 'Put', amount: '$10', result: 'Win', profit: '+$8.50' },
                { time: '13:58', asset: 'EUR/USD', strategy: 'RSI', direction: 'Call', amount: '$10', result: 'Loss', profit: '-$10.00' },
              ].map((trade, index) => (
                <tr key={index} className="border-b border-dark-700/50">
                  <td className="p-3 text-dark-300">{trade.time}</td>
                  <td className="p-3 text-white">{trade.asset}</td>
                  <td className="p-3 text-dark-300">{trade.strategy}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      trade.direction === 'Call' 
                        ? 'bg-green-600 text-white' 
                        : 'bg-red-600 text-white'
                    }`}>
                      {trade.direction}
                    </span>
                  </td>
                  <td className="p-3 text-white">{trade.amount}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      trade.result === 'Win' 
                        ? 'bg-green-600 text-white' 
                        : 'bg-red-600 text-white'
                    }`}>
                      {trade.result}
                    </span>
                  </td>
                  <td className={`p-3 ${trade.profit.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                    {trade.profit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}

export default Analytics