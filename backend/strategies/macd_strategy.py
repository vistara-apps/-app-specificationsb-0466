from typing import Dict, Any, Optional, List
import random
from datetime import datetime

from .base_strategy import BaseStrategy
from models import StrategySignal, TradeDirection

class MACDStrategy(BaseStrategy):
    """MACD-based trading strategy"""
    
    def __init__(self, parameters: Dict[str, Any]):
        super().__init__(parameters)
        self.fast_period = self.get_parameter('fastPeriod', 12)
        self.slow_period = self.get_parameter('slowPeriod', 26)
        self.signal_period = self.get_parameter('signalPeriod', 9)
        self.price_history: List[float] = []
        self.macd_history: List[float] = []
        self.signal_history: List[float] = []
        
    async def generate_signal(self, market_data: Dict[str, Any]) -> Optional[StrategySignal]:
        """Generate MACD-based trading signal"""
        
        # Check if we should generate a signal
        if not self.should_generate_signal(60):  # 1 minute between signals
            return None
        
        current_price = market_data.get('price', 0)
        self.price_history.append(current_price)
        
        # Keep only the data we need
        max_needed = max(self.slow_period, self.signal_period) + 10
        if len(self.price_history) > max_needed:
            self.price_history = self.price_history[-max_needed:]
        
        # Need enough data for MACD calculation
        if len(self.price_history) < self.slow_period:
            return None
        
        macd_line, signal_line = self._calculate_macd()
        
        if macd_line is None or signal_line is None:
            return None
        
        # Store MACD and signal values
        self.macd_history.append(macd_line)
        self.signal_history.append(signal_line)
        
        # Keep history manageable
        if len(self.macd_history) > 50:
            self.macd_history = self.macd_history[-50:]
            self.signal_history = self.signal_history[-50:]
        
        # Generate signals based on MACD crossovers
        direction = None
        confidence = 0.5
        
        # Need at least 2 values for crossover detection
        if len(self.macd_history) >= 2 and len(self.signal_history) >= 2:
            prev_macd = self.macd_history[-2]
            prev_signal = self.signal_history[-2]
            curr_macd = self.macd_history[-1]
            curr_signal = self.signal_history[-1]
            
            # Bullish crossover: MACD crosses above signal line
            if prev_macd <= prev_signal and curr_macd > curr_signal:
                direction = TradeDirection.CALL
                confidence = min(abs(curr_macd - curr_signal) * 1000 + 0.6, 0.9)
            
            # Bearish crossover: MACD crosses below signal line
            elif prev_macd >= prev_signal and curr_macd < curr_signal:
                direction = TradeDirection.PUT
                confidence = min(abs(curr_macd - curr_signal) * 1000 + 0.6, 0.9)
        
        if direction:
            metadata = {
                'macd_line': macd_line,
                'signal_line': signal_line,
                'histogram': macd_line - signal_line,
                'fast_period': self.fast_period,
                'slow_period': self.slow_period,
                'signal_period': self.signal_period
            }
            
            return self.create_signal(
                direction=direction,
                asset='EURUSD',
                confidence=confidence,
                metadata=metadata
            )
        
        return None
    
    def _calculate_macd(self) -> tuple:
        """Calculate MACD line and signal line"""
        if len(self.price_history) < self.slow_period:
            return None, None
        
        # Calculate EMAs
        fast_ema = self._calculate_ema(self.price_history, self.fast_period)
        slow_ema = self._calculate_ema(self.price_history, self.slow_period)
        
        if fast_ema is None or slow_ema is None:
            return None, None
        
        # MACD line = Fast EMA - Slow EMA
        macd_line = fast_ema - slow_ema
        
        # Calculate signal line (EMA of MACD line)
        # For simplicity, we'll use a simple moving average here
        if len(self.macd_history) >= self.signal_period - 1:
            recent_macd = self.macd_history[-(self.signal_period-1):] + [macd_line]
            signal_line = sum(recent_macd) / len(recent_macd)
        else:
            signal_line = macd_line  # Use MACD as signal initially
        
        return macd_line, signal_line
    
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