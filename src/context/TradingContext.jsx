import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { tradingService } from '../services/tradingService'

const TradingContext = createContext()

const initialState = {
  isConnected: false,
  isTrading: false,
  balance: 0,
  currentStrategy: null,
  activePositions: [],
  tradeHistory: [],
  performance: {
    totalTrades: 0,
    winRate: 0,
    profit: 0,
    drawdown: 0
  },
  riskSettings: {
    maxDailyLoss: 100,
    maxConsecutiveLosses: 3,
    positionSize: 10,
    stopLoss: 50
  },
  strategies: [
    {
      id: 'martingale',
      name: 'Martingale',
      description: 'Double position size after each loss',
      parameters: {
        baseAmount: 10,
        multiplier: 2,
        maxLevel: 5
      }
    },
    {
      id: 'anti-martingale',
      name: 'Anti-Martingale',
      description: 'Double position size after each win',
      parameters: {
        baseAmount: 10,
        multiplier: 2,
        maxLevel: 5
      }
    },
    {
      id: 'rsi',
      name: 'RSI Strategy',
      description: 'Trade based on RSI overbought/oversold levels',
      parameters: {
        period: 14,
        oversold: 30,
        overbought: 70
      }
    },
    {
      id: 'macd',
      name: 'MACD Strategy',
      description: 'Trade based on MACD crossovers',
      parameters: {
        fastPeriod: 12,
        slowPeriod: 26,
        signalPeriod: 9
      }
    },
    {
      id: 'ema-crossover',
      name: 'EMA Crossover',
      description: 'Trade based on EMA crossovers',
      parameters: {
        fastPeriod: 12,
        slowPeriod: 26
      }
    }
  ]
}

function tradingReducer(state, action) {
  switch (action.type) {
    case 'SET_CONNECTION':
      return { ...state, isConnected: action.payload }
    case 'SET_TRADING':
      return { ...state, isTrading: action.payload }
    case 'SET_BALANCE':
      return { ...state, balance: action.payload }
    case 'SET_STRATEGY':
      return { ...state, currentStrategy: action.payload }
    case 'ADD_TRADE':
      return {
        ...state,
        tradeHistory: [action.payload, ...state.tradeHistory],
        performance: {
          ...state.performance,
          totalTrades: state.performance.totalTrades + 1,
          profit: state.performance.profit + action.payload.profit
        }
      }
    case 'UPDATE_PERFORMANCE':
      return { ...state, performance: { ...state.performance, ...action.payload } }
    case 'UPDATE_RISK_SETTINGS':
      return { ...state, riskSettings: { ...state.riskSettings, ...action.payload } }
    case 'SET_ACTIVE_POSITIONS':
      return { ...state, activePositions: action.payload }
    default:
      return state
  }
}

export function TradingProvider({ children }) {
  const [state, dispatch] = useReducer(tradingReducer, initialState)

  useEffect(() => {
    // Initialize connection to backend
    const initializeConnection = async () => {
      try {
        const status = await tradingService.getStatus()
        dispatch({ type: 'SET_CONNECTION', payload: status.connected })
        dispatch({ type: 'SET_BALANCE', payload: status.balance })
      } catch (error) {
        console.error('Failed to initialize connection:', error)
        toast.error('Failed to connect to trading service')
      }
    }

    initializeConnection()
  }, [])

  const connectToIQ = async (credentials) => {
    try {
      const result = await tradingService.connect(credentials)
      if (result.success) {
        dispatch({ type: 'SET_CONNECTION', payload: true })
        dispatch({ type: 'SET_BALANCE', payload: result.balance })
        toast.success('Connected to IQ Option successfully!')
        return true
      } else {
        toast.error('Failed to connect to IQ Option')
        return false
      }
    } catch (error) {
      toast.error('Connection error: ' + error.message)
      return false
    }
  }

  const startTrading = async (strategy) => {
    try {
      const result = await tradingService.startTrading(strategy)
      if (result.success) {
        dispatch({ type: 'SET_TRADING', payload: true })
        dispatch({ type: 'SET_STRATEGY', payload: strategy })
        toast.success('Trading started successfully!')
        return true
      } else {
        toast.error('Failed to start trading')
        return false
      }
    } catch (error) {
      toast.error('Trading error: ' + error.message)
      return false
    }
  }

  const stopTrading = async () => {
    try {
      const result = await tradingService.stopTrading()
      if (result.success) {
        dispatch({ type: 'SET_TRADING', payload: false })
        dispatch({ type: 'SET_STRATEGY', payload: null })
        toast.success('Trading stopped successfully!')
        return true
      } else {
        toast.error('Failed to stop trading')
        return false
      }
    } catch (error) {
      toast.error('Stop trading error: ' + error.message)
      return false
    }
  }

  const updateRiskSettings = (settings) => {
    dispatch({ type: 'UPDATE_RISK_SETTINGS', payload: settings })
    toast.success('Risk settings updated!')
  }

  const value = {
    ...state,
    connectToIQ,
    startTrading,
    stopTrading,
    updateRiskSettings,
    dispatch
  }

  return (
    <TradingContext.Provider value={value}>
      {children}
    </TradingContext.Provider>
  )
}

export function useTrading() {
  const context = useContext(TradingContext)
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider')
  }
  return context
}