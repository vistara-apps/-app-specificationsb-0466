from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List
from datetime import datetime
from enum import Enum

class TradingMode(str, Enum):
    DEMO = "demo"
    REAL = "real"

class TradeDirection(str, Enum):
    CALL = "call"
    PUT = "put"

class ConnectionRequest(BaseModel):
    email: str = Field(..., description="IQ Option email")
    password: str = Field(..., description="IQ Option password")
    mode: TradingMode = Field(default=TradingMode.DEMO, description="Trading mode")

class TradingStrategy(BaseModel):
    id: str = Field(..., description="Strategy identifier")
    name: str = Field(..., description="Strategy name")
    description: str = Field(..., description="Strategy description")
    parameters: Dict[str, Any] = Field(default_factory=dict, description="Strategy parameters")
    settings: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Trading settings")

class TradeRequest(BaseModel):
    asset: str = Field(..., description="Trading asset")
    direction: TradeDirection = Field(..., description="Trade direction")
    amount: float = Field(..., gt=0, description="Trade amount")
    expiration: int = Field(..., gt=0, description="Expiration time in seconds")

class BacktestRequest(BaseModel):
    strategy: TradingStrategy = Field(..., description="Strategy to backtest")
    start_date: str = Field(..., description="Start date for backtest")
    end_date: str = Field(..., description="End date for backtest")
    initial_balance: float = Field(default=1000, gt=0, description="Initial balance")
    asset: str = Field(default="EURUSD", description="Asset to backtest")

class RiskSettings(BaseModel):
    max_daily_loss: float = Field(default=100, ge=0, description="Maximum daily loss")
    max_consecutive_losses: int = Field(default=3, ge=0, description="Maximum consecutive losses")
    position_size: float = Field(default=10, gt=0, description="Default position size")
    stop_loss: float = Field(default=50, ge=0, description="Stop loss amount")

class TradeResult(BaseModel):
    id: str = Field(..., description="Trade ID")
    asset: str = Field(..., description="Trading asset")
    direction: TradeDirection = Field(..., description="Trade direction")
    amount: float = Field(..., description="Trade amount")
    profit: float = Field(..., description="Trade profit/loss")
    status: str = Field(..., description="Trade status")
    timestamp: datetime = Field(default_factory=datetime.now, description="Trade timestamp")

class PerformanceMetrics(BaseModel):
    total_trades: int = Field(default=0, description="Total number of trades")
    win_rate: float = Field(default=0.0, description="Win rate percentage")
    total_profit: float = Field(default=0.0, description="Total profit/loss")
    max_drawdown: float = Field(default=0.0, description="Maximum drawdown")
    profit_factor: float = Field(default=0.0, description="Profit factor")
    sharpe_ratio: float = Field(default=0.0, description="Sharpe ratio")
    avg_win: float = Field(default=0.0, description="Average winning trade")
    avg_loss: float = Field(default=0.0, description="Average losing trade")

class StrategySignal(BaseModel):
    strategy_id: str = Field(..., description="Strategy identifier")
    asset: str = Field(..., description="Trading asset")
    direction: TradeDirection = Field(..., description="Signal direction")
    confidence: float = Field(..., ge=0, le=1, description="Signal confidence")
    timestamp: datetime = Field(default_factory=datetime.now, description="Signal timestamp")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional signal data")