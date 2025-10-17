import React from 'react'
import { Bell, User, Wifi } from 'lucide-react'
import { useTrading } from '../context/TradingContext'

function Header() {
  const { isConnected, balance, isTrading } = useTrading()

  return (
    <header className="bg-dark-800 border-b border-dark-700 px-4 sm:px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 sm:space-x-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white">Trading Dashboard</h2>
          
          <div className="flex items-center space-x-2">
            <Wifi 
              size={16} 
              className={isConnected ? 'text-green-500' : 'text-red-500'} 
            />
            <span className={`text-sm ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4 sm:space-x-6">
          <div className="text-right">
            <div className="text-sm text-dark-300">Balance</div>
            <div className="text-lg font-semibold text-white">
              ${balance.toFixed(2)}
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm text-dark-300">Status</div>
            <div className={`text-lg font-semibold ${isTrading ? 'text-green-500' : 'text-yellow-500'}`}>
              {isTrading ? 'Trading' : 'Idle'}
            </div>
          </div>

          <button className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors relative">
            <Bell size={20} className="text-dark-300" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
          </button>

          <button className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 transition-colors">
            <User size={20} className="text-dark-300" />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header