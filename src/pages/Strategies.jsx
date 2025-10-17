import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Brain, 
  Settings, 
  Play, 
  Edit, 
  Copy,
  Plus,
  TrendingUp,
  BarChart3
} from 'lucide-react'
import { useTrading } from '../context/TradingContext'

function Strategies() {
  const { strategies, currentStrategy } = useTrading()
  const [selectedStrategy, setSelectedStrategy] = useState(strategies[0]?.id || '')
  const [editingStrategy, setEditingStrategy] = useState(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  const currentStrategyData = strategies.find(s => s.id === selectedStrategy)

  const handleParameterChange = (key, value) => {
    if (editingStrategy) {
      setEditingStrategy({
        ...editingStrategy,
        parameters: {
          ...editingStrategy.parameters,
          [key]: value
        }
      })
    }
  }

  const strategyIcons = {
    'martingale': TrendingUp,
    'anti-martingale': BarChart3,
    'rsi': Brain,
    'macd': Settings,
    'ema-crossover': TrendingUp
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Trading Strategies</h1>
          <p className="text-dark-300">Manage and configure your automated trading strategies</p>
        </div>
        
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Create Strategy</span>
        </button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Strategy List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Available Strategies</h3>
            
            <div className="space-y-2">
              {strategies.map((strategy) => {
                const Icon = strategyIcons[strategy.id] || Brain
                const isActive = currentStrategy?.id === strategy.id
                const isSelected = selectedStrategy === strategy.id
                
                return (
                  <div
                    key={strategy.id}
                    onClick={() => setSelectedStrategy(strategy.id)}
                    className={`p-4 rounded-lg cursor-pointer transition-colors border ${
                      isSelected 
                        ? 'bg-primary-600 border-primary-500' 
                        : 'bg-dark-700 border-dark-600 hover:bg-dark-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Icon size={20} className="text-white" />
                        <div>
                          <h4 className="font-medium text-white">{strategy.name}</h4>
                          <p className="text-sm text-dark-300 line-clamp-2">
                            {strategy.description}
                          </p>
                        </div>
                      </div>
                      
                      {isActive && (
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Strategy Configuration */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          {currentStrategyData && (
            <div className="space-y-6">
              {/* Strategy Info */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {React.createElement(strategyIcons[currentStrategyData.id] || Brain, {
                      size: 24,
                      className: "text-primary-500"
                    })}
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {currentStrategyData.name}
                      </h3>
                      <p className="text-dark-300">{currentStrategyData.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setEditingStrategy(currentStrategyData)}
                      className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors"
                    >
                      <Edit size={20} className="text-dark-300" />
                    </button>
                    <button className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors">
                      <Copy size={20} className="text-dark-300" />
                    </button>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  <div className="p-4 bg-dark-700 rounded-lg">
                    <p className="text-sm text-dark-300">Win Rate</p>
                    <p className="text-xl font-semibold text-green-500">72.5%</p>
                  </div>
                  <div className="p-4 bg-dark-700 rounded-lg">
                    <p className="text-sm text-dark-300">Avg Profit</p>
                    <p className="text-xl font-semibold text-blue-500">$12.50</p>
                  </div>
                  <div className="p-4 bg-dark-700 rounded-lg">
                    <p className="text-sm text-dark-300">Total Trades</p>
                    <p className="text-xl font-semibold text-white">156</p>
                  </div>
                </div>
              </div>

              {/* Parameters */}
              <div className="card">
                <h4 className="text-lg font-semibold text-white mb-4">Strategy Parameters</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(currentStrategyData.parameters).map(([key, value]) => (
                    <div key={key}>
                      <label className="block text-sm font-medium text-dark-300 mb-2 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      <input
                        type="number"
                        className="input-field w-full"
                        value={editingStrategy?.parameters[key] ?? value}
                        onChange={(e) => handleParameterChange(key, parseFloat(e.target.value) || 0)}
                        disabled={!editingStrategy}
                      />
                    </div>
                  ))}
                </div>

                {editingStrategy && (
                  <div className="flex space-x-4 mt-6">
                    <button className="btn-primary">Save Changes</button>
                    <button 
                      onClick={() => setEditingStrategy(null)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Strategy Description */}
              <div className="card">
                <h4 className="text-lg font-semibold text-white mb-4">How It Works</h4>
                
                <div className="space-y-4 text-dark-300">
                  {currentStrategyData.id === 'martingale' && (
                    <div>
                      <h5 className="font-medium text-white mb-2">Martingale Strategy</h5>
                      <p>The Martingale strategy doubles your bet after each loss, with the goal of recovering all previous losses plus a profit equal to the original stake. This strategy assumes that a losing streak cannot continue indefinitely.</p>
                      <div className="mt-3 p-3 bg-yellow-600/20 border border-yellow-600/50 rounded-lg">
                        <p className="text-yellow-400 text-sm">
                          <strong>Warning:</strong> This strategy can lead to significant losses during extended losing streaks. Use appropriate risk management.
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {currentStrategyData.id === 'rsi' && (
                    <div>
                      <h5 className="font-medium text-white mb-2">RSI Strategy</h5>
                      <p>The RSI (Relative Strength Index) strategy uses momentum oscillator to identify overbought and oversold conditions. When RSI is above 70, the asset is considered overbought (PUT signal). When RSI is below 30, the asset is considered oversold (CALL signal).</p>
                    </div>
                  )}
                  
                  {currentStrategyData.id === 'macd' && (
                    <div>
                      <h5 className="font-medium text-white mb-2">MACD Strategy</h5>
                      <p>The MACD (Moving Average Convergence Divergence) strategy uses the relationship between two moving averages to generate buy and sell signals. When the MACD line crosses above the signal line, it generates a CALL signal. When it crosses below, it generates a PUT signal.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="card">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                  <div>
                    <h4 className="font-medium text-white">Ready to trade?</h4>
                    <p className="text-dark-300">Start using this strategy for automated trading</p>
                  </div>
                  
                  <div className="flex space-x-4">
                    <button className="btn-secondary flex items-center space-x-2">
                      <BarChart3 size={20} />
                      <span>Backtest</span>
                    </button>
                    <button className="btn-primary flex items-center space-x-2">
                      <Play size={20} />
                      <span>Start Trading</span>
                    </button>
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

export default Strategies