import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Play, 
  Square, 
  Settings, 
  DollarSign,
  Clock,
  TrendingUp,
  TrendingDown,
  Wifi,
  WifiOff
} from 'lucide-react'
import { useTrading } from '../context/TradingContext'
import { toast } from 'react-hot-toast'

function Trading() {
  const { 
    isConnected, 
    isTrading, 
    currentStrategy, 
    strategies,
    connectToIQ,
    startTrading,
    stopTrading
  } = useTrading()

  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    mode: 'demo'
  })

  const [selectedStrategy, setSelectedStrategy] = useState('martingale')
  const [tradeSettings, setTradeSettings] = useState({
    asset: 'EURUSD',
    amount: 10,
    expiration: 60
  })

  const [showConnectionForm, setShowConnectionForm] = useState(!isConnected)

  const handleConnect = async (e) => {
    e.preventDefault()
    if (!credentials.email || !credentials.password) {
      toast.error('Please enter your credentials')
      return
    }

    const success = await connectToIQ(credentials)
    if (success) {
      setShowConnectionForm(false)
    }
  }

  const handleStartTrading = async () => {
    if (!isConnected) {
      toast.error('Please connect to IQ Option first')
      return
    }

    const strategy = strategies.find(s => s.id === selectedStrategy)
    const success = await startTrading({
      ...strategy,
      settings: tradeSettings
    })
  }

  const handleStopTrading = async () => {
    await stopTrading()
  }

  const assets = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD',
    'EURJPY', 'GBPJPY', 'EURGBP', 'AUDJPY', 'NZDUSD'
  ]

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">IQ Option Connection</h2>
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <>
                <Wifi className="text-green-500" size={20} />
                <span className="text-green-500">Connected</span>
              </>
            ) : (
              <>
                <WifiOff className="text-red-500" size={20} />
                <span className="text-red-500">Disconnected</span>
              </>
            )}
          </div>
        </div>

        {showConnectionForm && (
          <form onSubmit={handleConnect} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  className="input-field w-full"
                  placeholder="your@email.com"
                  value={credentials.email}
                  onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  className="input-field w-full"
                  placeholder="Your password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Trading Mode
              </label>
              <select
                className="select-field w-full"
                value={credentials.mode}
                onChange={(e) => setCredentials({...credentials, mode: e.target.value})}
              >
                <option value="demo">Demo Account</option>
                <option value="real">Real Account</option>
              </select>
            </div>

            <button type="submit" className="btn-primary w-full">
              Connect to IQ Option
            </button>
          </form>
        )}

        {isConnected && (
          <div className="text-center">
            <p className="text-green-500 mb-2">Successfully connected to IQ Option!</p>
            <button
              onClick={() => setShowConnectionForm(true)}
              className="btn-secondary"
            >
              Change Connection
            </button>
          </div>
        )}
      </motion.div>

      {/* Trading Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strategy Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Trading Strategy</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Select Strategy
              </label>
              <select
                className="select-field w-full"
                value={selectedStrategy}
                onChange={(e) => setSelectedStrategy(e.target.value)}
                disabled={isTrading}
              >
                {strategies.map(strategy => (
                  <option key={strategy.id} value={strategy.id}>
                    {strategy.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedStrategy && (
              <div className="p-4 bg-dark-700 rounded-lg">
                <h4 className="font-medium text-white mb-2">
                  {strategies.find(s => s.id === selectedStrategy)?.name}
                </h4>
                <p className="text-sm text-dark-300">
                  {strategies.find(s => s.id === selectedStrategy)?.description}
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Trade Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Trade Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                <DollarSign size={16} className="inline mr-1" />
                Trade Amount ($)
              </label>
              <input
                type="number"
                className="input-field w-full"
                value={tradeSettings.amount}
                onChange={(e) => setTradeSettings({
                  ...tradeSettings, 
                  amount: parseFloat(e.target.value) || 0
                })}
                min="1"
                disabled={isTrading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Asset
              </label>
              <select
                className="select-field w-full"
                value={tradeSettings.asset}
                onChange={(e) => setTradeSettings({
                  ...tradeSettings, 
                  asset: e.target.value
                })}
                disabled={isTrading}
              >
                {assets.map(asset => (
                  <option key={asset} value={asset}>{asset}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                <Clock size={16} className="inline mr-1" />
                Expiration (seconds)
              </label>
              <select
                className="select-field w-full"
                value={tradeSettings.expiration}
                onChange={(e) => setTradeSettings({
                  ...tradeSettings, 
                  expiration: parseInt(e.target.value)
                })}
                disabled={isTrading}
              >
                <option value="60">1 minute</option>
                <option value="120">2 minutes</option>
                <option value="300">5 minutes</option>
                <option value="900">15 minutes</option>
                <option value="1800">30 minutes</option>
                <option value="3600">1 hour</option>
              </select>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Trading Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-lg font-semibold text-white">Trading Control</h3>
            <p className="text-dark-300">
              {isTrading 
                ? `Running ${currentStrategy?.name || 'strategy'} on ${tradeSettings.asset}`
                : 'Ready to start automated trading'
              }
            </p>
          </div>

          <div className="flex space-x-4">
            {!isTrading ? (
              <button
                onClick={handleStartTrading}
                disabled={!isConnected}
                className="btn-success flex items-center space-x-2"
              >
                <Play size={20} />
                <span>Start Trading</span>
              </button>
            ) : (
              <button
                onClick={handleStopTrading}
                className="btn-danger flex items-center space-x-2"
              >
                <Square size={20} />
                <span>Stop Trading</span>
              </button>
            )}

            <button className="btn-secondary flex items-center space-x-2">
              <Settings size={20} />
              <span>Advanced</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Quick Trade Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Manual Trading</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            disabled={!isConnected || isTrading}
            className="flex items-center justify-center space-x-2 p-6 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <TrendingUp size={24} />
            <span className="font-semibold">CALL (Higher)</span>
          </button>

          <button
            disabled={!isConnected || isTrading}
            className="flex items-center justify-center space-x-2 p-6 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <TrendingDown size={24} />
            <span className="font-semibold">PUT (Lower)</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default Trading