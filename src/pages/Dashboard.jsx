import React, { useState, useEffect } from 'react'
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
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity,
  Target,
  AlertTriangle
} from 'lucide-react'
import { useTrading } from '../context/TradingContext'

const mockChartData = [
  { time: '09:00', balance: 1000, profit: 0 },
  { time: '10:00', balance: 1050, profit: 50 },
  { time: '11:00', balance: 1030, profit: 30 },
  { time: '12:00', balance: 1080, profit: 80 },
  { time: '13:00', balance: 1120, profit: 120 },
  { time: '14:00', balance: 1090, profit: 90 },
  { time: '15:00', balance: 1150, profit: 150 },
]

const mockTradeData = [
  { asset: 'EUR/USD', trades: 15 },
  { asset: 'GBP/USD', trades: 12 },
  { asset: 'USD/JPY', trades: 8 },
  { asset: 'AUD/USD', trades: 6 },
]

function Dashboard() {
  const { balance, performance, isTrading, tradeHistory } = useTrading()

  const stats = [
    {
      title: 'Total Balance',
      value: `$${balance.toFixed(2)}`,
      change: '+5.2%',
      icon: DollarSign,
      color: 'text-green-500'
    },
    {
      title: 'Today\'s Profit',
      value: `$${performance.profit.toFixed(2)}`,
      change: '+12.3%',
      icon: TrendingUp,
      color: 'text-green-500'
    },
    {
      title: 'Win Rate',
      value: `${performance.winRate.toFixed(1)}%`,
      change: '+2.1%',
      icon: Target,
      color: 'text-blue-500'
    },
    {
      title: 'Active Trades',
      value: performance.totalTrades.toString(),
      change: isTrading ? 'Running' : 'Stopped',
      icon: Activity,
      color: isTrading ? 'text-green-500' : 'text-yellow-500'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-300 text-sm">{stat.title}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                <p className={`text-sm mt-1 ${stat.color}`}>{stat.change}</p>
              </div>
              <div className={`p-3 rounded-lg bg-dark-700 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Balance Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Balance Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="time" stroke="#94a3b8" />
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
        </motion.div>

        {/* Trade Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Trades by Asset</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockTradeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="asset" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #475569',
                  borderRadius: '8px' 
                }} 
              />
              <Bar dataKey="trades" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Trades */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Recent Trades</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="text-left p-3 text-dark-300">Asset</th>
                <th className="text-left p-3 text-dark-300">Direction</th>
                <th className="text-left p-3 text-dark-300">Amount</th>
                <th className="text-left p-3 text-dark-300">Profit</th>
                <th className="text-left p-3 text-dark-300">Status</th>
                <th className="text-left p-3 text-dark-300">Time</th>
              </tr>
            </thead>
            <tbody>
              {tradeHistory.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center p-8 text-dark-300">
                    No trades yet. Start trading to see results here.
                  </td>
                </tr>
              ) : (
                tradeHistory.slice(0, 5).map((trade, index) => (
                  <tr key={index} className="border-b border-dark-700/50">
                    <td className="p-3 text-white">{trade.asset}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        trade.direction === 'call' 
                          ? 'bg-green-600 text-white' 
                          : 'bg-red-600 text-white'
                      }`}>
                        {trade.direction.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 text-white">${trade.amount}</td>
                    <td className={`p-3 ${trade.profit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      ${trade.profit.toFixed(2)}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        trade.status === 'win' 
                          ? 'bg-green-600 text-white' 
                          : 'bg-red-600 text-white'
                      }`}>
                        {trade.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 text-dark-300">
                      {new Date(trade.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-green-600">
              <TrendingUp size={24} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Quick Trade</h4>
              <p className="text-sm text-dark-300">Start a manual trade</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-blue-600">
              <Activity size={24} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Auto Strategy</h4>
              <p className="text-sm text-dark-300">Enable automated trading</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-yellow-600">
              <AlertTriangle size={24} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Risk Check</h4>
              <p className="text-sm text-dark-300">Review risk settings</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Dashboard