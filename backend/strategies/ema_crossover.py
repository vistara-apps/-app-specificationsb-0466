from typing import Dict, Any, Optional, List
import random
from datetime import datetime

from .base_strategy import BaseStrategy
from models import StrategySignal, TradeDirection

class EMACrossoverStrategy(BaseStrategy):
    """EMA Crossover trading strategy"""
    
    def __init__(self, parameters: Dict[str, Any]):
        super().__init__(parameters)
        self.fast_period = self.get_parameter('fastPeriod', 12)
        self.slow_period = self.get_parameter('slowPeriod', 26)
        self.price_history: List[float] = []
        self.fast_ema_history: List[float] = []
        self.slow_ema_history: List[float] = []
        
    async def generate_signal(self, market_data: Dict[str, Any]) -> Optional[StrategySignal]:
        """Generate EMA crossover signal"""
        
        # Check if we should generate a signal
        if not self.should_generate_signal(60):  # 1 minute between signals
            return None
        
        current_price = market_data.get('price', 0)
        self.price_history.append(current_price)
        
        # Keep only the data we need
        max_needed = self.slow_period + 20
        if len(self.price_history) > max_needed:
            self.price_history = self.price_history[-max_needed:]
        
        # Need enough data for EMA calculation
        if len(self.price_history) < self.slow_period:
            return None
        
        fast_ema = self._calculate_ema(self.price_history, self.fast_period)
        slow_ema = self._calculate_ema(self.price_history, self.slow_period)
        
        if fast_ema is None or slow_ema is None:
            return None
        
        # Store EMA values
        self.fast_ema_history.append(fast_ema)
        self.slow_ema_history.append(slow_ema)
        
        # Keep history manageable
        if len(self.fast_ema_history) > 50:
            self.fast_ema_history = self.fast_ema_history[-50:]
            self.slow_ema_history = self.slow_ema_history[-50:]
        
        # Generate signals based on EMA crossovers
        direction = None
        confidence = 0.5
        
        # Need at least 2 values for crossover detection
        if len(self.fast_ema_history) >= 2 and len(self.slow_ema_history) >= 2:
            prev_fast = self.fast_ema_history[-2]
            prev_slow = self.slow_ema_history[-2]
            curr_fast = self.fast_ema_history[-1]
            curr_slow = self.slow_ema_history[-1]
            
            # Golden cross: Fast EMA crosses above Slow EMA
            if prev_fast <= prev_slow and curr_fast > curr_slow:
                direction = TradeDirection.CALL
                confidence = min(abs(curr_fast - curr_slow) / curr_slow * 100 + 0.6, 0.9)
            
            # Death cross: Fast EMA crosses below Slow EMA
            elif prev_fast >= prev_slow and curr_fast < curr_slow:
                direction = TradeDirection.PUT
                confidence = min(abs(curr_fast - curr_slow) / curr_slow * 100 + 0.6, 0.9)
        
        if direction:
            metadata = {
                'fast_ema': fast_ema,
                'slow_ema': slow_ema,
                'ema_difference': fast_ema - slow_ema,
                'fast_period': self.fast_period,
                'slow_period': self.slow_period,
                'current_price': current_price
            }
            
            return self.create_signal(
                direction=direction,
                asset='EURUSD',
                confidence=confidence,
                metadata=metadata
            )
        
        return None
    
    def _calculate_ema(self, prices: List[float], period: int) -> Optional[float]:
        """Calculate Exponential Moving Average"""
        if len(prices) < period:
            return None
        
        # Use simple moving average for initial EMA
        if len(prices) == period:
            return sum(prices) / period
        
        # EMA calculation
        multiplier = 2 / (period + 1)
        ema = sum(prices[:period]) / period  # Initial SMA
        
        for price in prices[period:]:
            ema = (price * multiplier) + (ema * (1 - multiplier))
        
        return ema