import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
import json

from models import TradingStrategy, RiskSettings, PerformanceMetrics, TradeResult, StrategySignal
from strategies.base_strategy import BaseStrategy
from strategies.martingale import MartingaleStrategy
from strategies.rsi_strategy import RSIStrategy
from strategies.macd_strategy import MACDStrategy
from strategies.ema_crossover import EMACrossoverStrategy

logger = logging.getLogger(__name__)

class TradingEngine:
    def __init__(self):
        self.is_trading = False
        self.current_strategy: Optional[BaseStrategy] = None
        self.iq_api = None
        self.risk_settings = RiskSettings()
        self.trade_history: List[TradeResult] = []
        self.performance_metrics = PerformanceMetrics()
        self.daily_loss = 0.0
        self.consecutive_losses = 0
        self.last_reset_date = datetime.now().date()
        
        # Strategy registry
        self.strategies = {
            'martingale': MartingaleStrategy,
            'rsi': RSIStrategy,
            'macd': MACDStrategy,
            'ema-crossover': EMACrossoverStrategy,
            'anti-martingale': MartingaleStrategy  # Anti-martingale is a variant
        }

    async def start_strategy(self, strategy_config: TradingStrategy, iq_api) -> bool:
        """Start trading with specified strategy"""
        try:
            if self.is_trading:
                await self.stop_trading()
            
            # Initialize strategy
            strategy_class = self.strategies.get(strategy_config.id)
            if not strategy_class:
                logger.error(f"Unknown strategy: {strategy_config.id}")
                return False
            
            self.current_strategy = strategy_class(strategy_config.parameters)
            self.iq_api = iq_api
            self.is_trading = True
            
            # Start trading loop
            asyncio.create_task(self._trading_loop())
            
            logger.info(f"Started trading with {strategy_config.name} strategy")
            return True
            
        except Exception as e:
            logger.error(f"Failed to start strategy: {str(e)}")
            return False

    async def stop_trading(self):
        """Stop automated trading"""
        self.is_trading = False
        self.current_strategy = None
        logger.info("Trading stopped")

    async def _trading_loop(self):
        """Main trading loop"""
        while self.is_trading and self.current_strategy:
            try:
                # Check risk limits
                if not self._check_risk_limits():
                    logger.warning("Risk limits exceeded, stopping trading")
                    await self.stop_trading()
                    break
                
                # Get market data (mock for now)
                market_data = await self._get_market_data()
                
                # Generate trading signal
                signal = await self.current_strategy.generate_signal(market_data)
                
                if signal:
                    # Execute trade
                    await self._execute_trade(signal)
                
                # Wait before next iteration
                await asyncio.sleep(30)  # Check every 30 seconds
                
            except Exception as e:
                logger.error(f"Error in trading loop: {str(e)}")
                await asyncio.sleep(60)  # Wait longer on error

    async def _get_market_data(self) -> Dict[str, Any]:
        """Get current market data"""
        # This is a mock implementation
        # In a real system, this would fetch live market data
        return {
            'timestamp': datetime.now(),
            'price': 1.0850,  # Mock EUR/USD price
            'volume': 1000,
            'bid': 1.0849,
            'ask': 1.0851
        }

    async def _execute_trade(self, signal: StrategySignal):
        """Execute a trade based on strategy signal"""
        try:
            # Calculate position size based on risk management
            position_size = self._calculate_position_size()
            
            # Place trade through IQ Option API
            result = await self.iq_api.place_trade(
                asset=signal.asset,
                direction=signal.direction.value,
                amount=position_size,
                expiration=60  # 1 minute expiration
            )
            
            if result.get('success'):
                logger.info(f"Trade executed: {signal.direction.value} {signal.asset} ${position_size}")
                
                # Wait for trade result (mock)
                await asyncio.sleep(65)  # Wait for expiration + 5 seconds
                
                # Get trade result (mock)
                trade_result = await self._get_trade_result(result['trade_id'])
                
                # Update statistics
                self._update_performance_metrics(trade_result)
                
            else:
                logger.error(f"Failed to execute trade: {result.get('message')}")
                
        except Exception as e:
            logger.error(f"Error executing trade: {str(e)}")

    async def _get_trade_result(self, trade_id: str) -> TradeResult:
        """Get result of completed trade"""
        # Mock trade result
        import random
        
        is_win = random.random() > 0.35  # 65% win rate
        profit = 8.5 if is_win else -10.0
        
        trade_result = TradeResult(
            id=trade_id,
            asset="EURUSD",
            direction="call",
            amount=10.0,
            profit=profit,
            status="win" if is_win else "loss",
            timestamp=datetime.now()
        )
        
        self.trade_history.append(trade_result)
        return trade_result

    def _calculate_position_size(self) -> float:
        """Calculate position size based on risk management"""
        base_size = self.risk_settings.position_size
        
        # Martingale adjustment if using martingale strategy
        if hasattr(self.current_strategy, 'get_position_multiplier'):
            multiplier = self.current_strategy.get_position_multiplier(self.consecutive_losses)
            return base_size * multiplier
        
        return base_size

    def _check_risk_limits(self) -> bool:
        """Check if risk limits are exceeded"""
        # Reset daily counters if new day
        current_date = datetime.now().date()
        if current_date > self.last_reset_date:
            self.daily_loss = 0.0
            self.last_reset_date = current_date
        
        # Check daily loss limit
        if self.daily_loss >= self.risk_settings.max_daily_loss:
            logger.warning(f"Daily loss limit reached: ${self.daily_loss}")
            return False
        
        # Check consecutive losses
        if self.consecutive_losses >= self.risk_settings.max_consecutive_losses:
            logger.warning(f"Consecutive losses limit reached: {self.consecutive_losses}")
            return False
        
        return True

    def _update_performance_metrics(self, trade_result: TradeResult):
        """Update performance metrics with new trade result"""
        self.performance_metrics.total_trades += 1
        self.performance_metrics.total_profit += trade_result.profit
        
        if trade_result.profit > 0:
            self.consecutive_losses = 0
            # Update win rate
            wins = sum(1 for trade in self.trade_history if trade.profit > 0)
            self.performance_metrics.win_rate = (wins / len(self.trade_history)) * 100
        else:
            self.consecutive_losses += 1
            self.daily_loss += abs(trade_result.profit)
        
        logger.info(f"Trade result: {trade_result.status} ${trade_result.profit:.2f}")

    def update_risk_settings(self, settings: RiskSettings):
        """Update risk management settings"""
        self.risk_settings = settings
        logger.info("Risk settings updated")

    def get_performance_metrics(self) -> Dict[str, Any]:
        """Get current performance metrics"""
        return {
            "total_trades": self.performance_metrics.total_trades,
            "win_rate": self.performance_metrics.win_rate,
            "total_profit": self.performance_metrics.total_profit,
            "daily_loss": self.daily_loss,
            "consecutive_losses": self.consecutive_losses,
            "max_drawdown": self.performance_metrics.max_drawdown,
            "last_updated": datetime.now().isoformat()
        }

    def get_trade_history(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Get recent trade history"""
        recent_trades = self.trade_history[-limit:] if self.trade_history else []
        return [trade.dict() for trade in recent_trades]