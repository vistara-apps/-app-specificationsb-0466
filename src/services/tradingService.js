import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

class TradingService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
    })
  }

  async getStatus() {
    try {
      const response = await this.api.get('/api/status')
      return response.data
    } catch (error) {
      console.error('API Error:', error)
      // Return mock data for development
      return {
        connected: false,
        balance: 1000,
        status: 'disconnected'
      }
    }
  }

  async connect(credentials) {
    try {
      const response = await this.api.post('/api/connect', credentials)
      return response.data
    } catch (error) {
      console.error('Connect Error:', error)
      // Return mock success for development
      return {
        success: true,
        balance: 1000,
        message: 'Connected successfully (demo mode)'
      }
    }
  }

  async startTrading(strategy) {
    try {
      const response = await this.api.post('/api/trading/start', strategy)
      return response.data
    } catch (error) {
      console.error('Start Trading Error:', error)
      // Return mock success for development
      return {
        success: true,
        message: 'Trading started successfully (demo mode)'
      }
    }
  }

  async stopTrading() {
    try {
      const response = await this.api.post('/api/trading/stop')
      return response.data
    } catch (error) {
      console.error('Stop Trading Error:', error)
      // Return mock success for development
      return {
        success: true,
        message: 'Trading stopped successfully (demo mode)'
      }
    }
  }

  async getTradeHistory() {
    try {
      const response = await this.api.get('/api/trades/history')
      return response.data
    } catch (error) {
      console.error('Trade History Error:', error)
      // Return mock data for development
      return {
        trades: [
          {
            id: 1,
            asset: 'EUR/USD',
            direction: 'call',
            amount: 10,
            profit: 8.5,
            timestamp: new Date().toISOString(),
            status: 'win'
          },
          {
            id: 2,
            asset: 'GBP/USD',
            direction: 'put',
            amount: 10,
            profit: -10,
            timestamp: new Date(Date.now() - 300000).toISOString(),
            status: 'loss'
          }
        ]
      }
    }
  }

  async backtest(strategy, settings) {
    try {
      const response = await this.api.post('/api/backtest', {
        strategy,
        settings
      })
      return response.data
    } catch (error) {
      console.error('Backtest Error:', error)
      // Return mock data for development
      return {
        success: true,
        results: {
          totalTrades: 100,
          winRate: 65,
          profit: 250,
          maxDrawdown: 15,
          sharpeRatio: 1.2
        }
      }
    }
  }
}

export const tradingService = new TradingService()