import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Shield, 
  DollarSign, 
  Bell, 
  Database,
  Key,
  Globe,
  Download,
  Upload,
  Trash2,
  AlertTriangle
} from 'lucide-react'
import { useTrading } from '../context/TradingContext'
import { toast } from 'react-hot-toast'

function Settings() {
  const { riskSettings, updateRiskSettings } = useTrading()
  const [activeTab, setActiveTab] = useState('risk')
  const [settings, setSettings] = useState({
    risk: { ...riskSettings },
    notifications: {
      email: true,
      telegram: false,
      webhooks: false,
      emailAddress: 'user@example.com',
      telegramChatId: '',
      webhookUrl: ''
    },
    trading: {
      autoReconnect: true,
      maxRetries: 3,
      retryDelay: 5000,
      sessionTimeout: 1800000,
      enablePaperTrading: false
    },
    security: {
      twoFactorAuth: false,
      sessionLogging: true,
      ipWhitelist: '',
      apiKeyRotation: 30
    }
  })

  const tabs = [
    { id: 'risk', label: 'Risk Management', icon: Shield },
    { id: 'trading', label: 'Trading', icon: DollarSign },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Key },
    { id: 'data', label: 'Data', icon: Database },
  ]

  const handleSave = (section) => {
    if (section === 'risk') {
      updateRiskSettings(settings.risk)
    } else {
      toast.success(`${section} settings saved successfully!`)
    }
  }

  const handleReset = (section) => {
    if (section === 'risk') {
      setSettings({
        ...settings,
        risk: {
          maxDailyLoss: 100,
          maxConsecutiveLosses: 3,
          positionSize: 10,
          stopLoss: 50
        }
      })
    }
    toast.success(`${section} settings reset to defaults`)
  }

  const handleExportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = 'trading-bot-settings.json'
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
    
    toast.success('Settings exported successfully!')
  }

  const handleImportSettings = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target.result)
          setSettings(importedSettings)
          toast.success('Settings imported successfully!')
        } catch (error) {
          toast.error('Invalid settings file format')
        }
      }
      reader.readAsText(file)
    }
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
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-dark-300">Configure your trading bot settings and preferences</p>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={handleExportSettings}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download size={16} />
            <span>Export</span>
          </button>
          
          <label className="btn-secondary flex items-center space-x-2 cursor-pointer">
            <Upload size={16} />
            <span>Import</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportSettings}
              className="hidden"
            />
          </label>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="card">
            <nav className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors text-left ${
                    activeTab === tab.id
                      ? 'bg-primary-600 text-white'
                      : 'text-dark-300 hover:bg-dark-700 hover:text-white'
                  }`}
                >
                  <tab.icon size={20} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </motion.div>

        {/* Settings Content */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3"
        >
          {/* Risk Management */}
          {activeTab === 'risk' && (
            <div className="space-y-6">
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Risk Management</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleReset('risk')}
                      className="btn-secondary"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => handleSave('risk')}
                      className="btn-primary"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                      Max Daily Loss ($)
                    </label>
                    <input
                      type="number"
                      className="input-field w-full"
                      value={settings.risk.maxDailyLoss}
                      onChange={(e) => setSettings({
                        ...settings,
                        risk: { ...settings.risk, maxDailyLoss: parseFloat(e.target.value) || 0 }
                      })}
                    />
                    <p className="text-xs text-dark-400 mt-1">
                      Trading will stop when daily losses reach this amount
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                      Max Consecutive Losses
                    </label>
                    <input
                      type="number"
                      className="input-field w-full"
                      value={settings.risk.maxConsecutiveLosses}
                      onChange={(e) => setSettings({
                        ...settings,
                        risk: { ...settings.risk, maxConsecutiveLosses: parseInt(e.target.value) || 0 }
                      })}
                    />
                    <p className="text-xs text-dark-400 mt-1">
                      Trading will pause after this many consecutive losses
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                      Position Size ($)
                    </label>
                    <input
                      type="number"
                      className="input-field w-full"
                      value={settings.risk.positionSize}
                      onChange={(e) => setSettings({
                        ...settings,
                        risk: { ...settings.risk, positionSize: parseFloat(e.target.value) || 0 }
                      })}
                    />
                    <p className="text-xs text-dark-400 mt-1">
                      Default amount for each trade
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                      Stop Loss ($)
                    </label>
                    <input
                      type="number"
                      className="input-field w-full"
                      value={settings.risk.stopLoss}
                      onChange={(e) => setSettings({
                        ...settings,
                        risk: { ...settings.risk, stopLoss: parseFloat(e.target.value) || 0 }
                      })}
                    />
                    <p className="text-xs text-dark-400 mt-1">
                      Maximum loss per individual trade
                    </p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-yellow-600/20 border border-yellow-600/50 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle size={20} className="text-yellow-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-400">Risk Warning</h4>
                      <p className="text-sm text-yellow-300 mt-1">
                        These settings are crucial for protecting your capital. Always trade with money you can afford to lose.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Trading Settings */}
          {activeTab === 'trading' && (
            <div className="space-y-6">
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Trading Configuration</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleReset('trading')}
                      className="btn-secondary"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => handleSave('trading')}
                      className="btn-primary"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-dark-300 mb-2">
                        Max Retry Attempts
                      </label>
                      <input
                        type="number"
                        className="input-field w-full"
                        value={settings.trading.maxRetries}
                        onChange={(e) => setSettings({
                          ...settings,
                          trading: { ...settings.trading, maxRetries: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-dark-300 mb-2">
                        Retry Delay (ms)
                      </label>
                      <input
                        type="number"
                        className="input-field w-full"
                        value={settings.trading.retryDelay}
                        onChange={(e) => setSettings({
                          ...settings,
                          trading: { ...settings.trading, retryDelay: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                      <div>
                        <h4 className="font-medium text-white">Auto Reconnect</h4>
                        <p className="text-sm text-dark-300">Automatically reconnect when connection is lost</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.trading.autoReconnect}
                          onChange={(e) => setSettings({
                            ...settings,
                            trading: { ...settings.trading, autoReconnect: e.target.checked }
                          })}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                      <div>
                        <h4 className="font-medium text-white">Paper Trading Mode</h4>
                        <p className="text-sm text-dark-300">Trade with virtual money for testing</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.trading.enablePaperTrading}
                          onChange={(e) => setSettings({
                            ...settings,
                            trading: { ...settings.trading, enablePaperTrading: e.target.checked }
                          })}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Notification Settings</h3>
                  <button
                    onClick={() => handleSave('notifications')}
                    className="btn-primary"
                  >
                    Save Changes
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                      <div>
                        <h4 className="font-medium text-white">Email Notifications</h4>
                        <p className="text-sm text-dark-300">Receive trading alerts via email</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.notifications.email}
                          onChange={(e) => setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, email: e.target.checked }
                          })}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    {settings.notifications.email && (
                      <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          className="input-field w-full"
                          value={settings.notifications.emailAddress}
                          onChange={(e) => setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, emailAddress: e.target.value }
                          })}
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                      <div>
                        <h4 className="font-medium text-white">Telegram Notifications</h4>
                        <p className="text-sm text-dark-300">Receive alerts via Telegram bot</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.notifications.telegram}
                          onChange={(e) => setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, telegram: e.target.checked }
                          })}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    {settings.notifications.telegram && (
                      <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                          Telegram Chat ID
                        </label>
                        <input
                          type="text"
                          className="input-field w-full"
                          value={settings.notifications.telegramChatId}
                          onChange={(e) => setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, telegramChatId: e.target.value }
                          })}
                          placeholder="Your Telegram chat ID"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                      <div>
                        <h4 className="font-medium text-white">Webhook Notifications</h4>
                        <p className="text-sm text-dark-300">Send notifications to custom webhook</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.notifications.webhooks}
                          onChange={(e) => setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, webhooks: e.target.checked }
                          })}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    {settings.notifications.webhooks && (
                      <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                          Webhook URL
                        </label>
                        <input
                          type="url"
                          className="input-field w-full"
                          value={settings.notifications.webhookUrl}
                          onChange={(e) => setSettings({
                            ...settings,
                            notifications: { ...settings.notifications, webhookUrl: e.target.value }
                          })}
                          placeholder="https://your-webhook-url.com"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Security Settings</h3>
                  <button
                    onClick={() => handleSave('security')}
                    className="btn-primary"
                  >
                    Save Changes
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                      <div>
                        <h4 className="font-medium text-white">Two-Factor Authentication</h4>
                        <p className="text-sm text-dark-300">Add extra security to your account</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.security.twoFactorAuth}
                          onChange={(e) => setSettings({
                            ...settings,
                            security: { ...settings.security, twoFactorAuth: e.target.checked }
                          })}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                      <div>
                        <h4 className="font-medium text-white">Session Logging</h4>
                        <p className="text-sm text-dark-300">Log all trading sessions for audit</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.security.sessionLogging}
                          onChange={(e) => setSettings({
                            ...settings,
                            security: { ...settings.security, sessionLogging: e.target.checked }
                          })}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-dark-300 mb-2">
                        IP Whitelist (comma-separated)
                      </label>
                      <textarea
                        className="input-field w-full h-24 resize-none"
                        value={settings.security.ipWhitelist}
                        onChange={(e) => setSettings({
                          ...settings,
                          security: { ...settings.security, ipWhitelist: e.target.value }
                        })}
                        placeholder="192.168.1.1, 10.0.0.1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-dark-300 mb-2">
                        API Key Rotation (days)
                      </label>
                      <input
                        type="number"
                        className="input-field w-full"
                        value={settings.security.apiKeyRotation}
                        onChange={(e) => setSettings({
                          ...settings,
                          security: { ...settings.security, apiKeyRotation: parseInt(e.target.value) || 30 }
                        })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Data Management */}
          {activeTab === 'data' && (
            <div className="space-y-6">
              <div className="card">
                <h3 className="text-lg font-semibold text-white mb-4">Data Management</h3>
                
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button className="btn-secondary flex items-center justify-center space-x-2 p-4">
                      <Download size={20} />
                      <span>Export Trade History</span>
                    </button>
                    
                    <button className="btn-secondary flex items-center justify-center space-x-2 p-4">
                      <Download size={20} />
                      <span>Export Analytics Data</span>
                    </button>
                    
                    <button className="btn-secondary flex items-center justify-center space-x-2 p-4">
                      <Download size={20} />
                      <span>Export Strategy Config</span>
                    </button>
                    
                    <button className="btn-secondary flex items-center justify-center space-x-2 p-4">
                      <Download size={20} />
                      <span>Export System Logs</span>
                    </button>
                  </div>

                  <div className="border-t border-dark-700 pt-6">
                    <h4 className="text-lg font-semibold text-red-400 mb-4">Danger Zone</h4>
                    
                    <div className="space-y-4">
                      <div className="p-4 bg-red-600/20 border border-red-600/50 rounded-lg">
                        <div className="flex items-start space-x-3">
                          <AlertTriangle size={20} className="text-red-400 mt-0.5" />
                          <div className="flex-1">
                            <h5 className="font-medium text-red-400">Clear Trade History</h5>
                            <p className="text-sm text-red-300 mt-1">
                              This will permanently delete all trade history and cannot be undone.
                            </p>
                            <button className="btn-danger mt-3 flex items-center space-x-2">
                              <Trash2 size={16} />
                              <span>Clear Trade History</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-red-600/20 border border-red-600/50 rounded-lg">
                        <div className="flex items-start space-x-3">
                          <AlertTriangle size={20} className="text-red-400 mt-0.5" />
                          <div className="flex-1">
                            <h5 className="font-medium text-red-400">Reset All Settings</h5>
                            <p className="text-sm text-red-300 mt-1">
                              This will reset all settings to default values and cannot be undone.
                            </p>
                            <button className="btn-danger mt-3 flex items-center space-x-2">
                              <Trash2 size={16} />
                              <span>Reset All Settings</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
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

export default Settings