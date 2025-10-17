from typing import Dict, Any, Optional, List
import random
from datetime import datetime

from .base_strategy import BaseStrategy
from models import StrategySignal, TradeDirection

class RSIStrategy(BaseStrategy):
    """RSI-based trading strategy"""
    
    def __init__(self, parameters: Dict[str, Any]):
        super().__init__(parameters)
        self.period = self.get_parameter('period', 14)
        self.oversold = self.get_parameter('oversold', 30)
        self.overbought = self.get_parameter('overbought', 70)
        self.price_history: List[float] = []
        
    async def generate_signal(self, market_data: Dict[str, Any]) -> Optional[StrategySignal]:
        """Generate RSI-based trading signal"""
        
        # Check if we should generate a signal
        if not self.should_generate_signal(60):  # 1 minute between signals
            return None
        
        current_price = market_data.get('price', 0)
        self.price_history.append(current_price)
        
        # Keep only the data we need for RSI calculation
        if len(self.price_history) > self.period + 1:
            self.price_history = self.price_history[-(self.period + 1):]
        
        # Need at least period+1 prices to calculate RSI
        if len(self.price_history) < self.period + 1:
            return None
        
        rsi_value = self._calculate_rsi()
        
        # Generate signals based on RSI levels
        direction = None
        confidence = 0.5
        
        if rsi_value < self.oversold:
            direction = TradeDirection.CALL  # Oversold, expect price to rise
            confidence = (self.oversold - rsi_value) / self.oversold + 0.5
        elif rsi_value > self.overbought:
            direction = TradeDirection.PUT   # Overbought, expect price to fall
            confidence = (rsi_value - self.overbought) / (100 - self.overbought) + 0.5
        
        if direction:
            confidence = min(confidence, 0.9)  # Cap confidence at 90%
            
            metadata = {
                'rsi_value': rsi_value,
                'oversold_level': self.oversold,
                'overbought_level': self.overbought,
                'price_history_length': len(self.price_history)
            }
            
            return self.create_signal(
                direction=direction,
                asset='EURUSD',
                confidence=confidence,
                metadata=metadata
            )
        
        return None
    
    def _calculate_rsi(self) -> float:
        """Calculate RSI value"""
        if len(self.price_history) < self.period + 1:
            return 50.0  # Neutral RSI
        
        # Calculate price changes
        price_changes = []
        for i in range(1, len(self.price_history)):
            change = self.price_history[i] - self.price_history[i-1]
            price_changes.append(change)
        
        # Separate gains and losses
        gains = [change if change > 0 else 0 for change in price_changes[-self.period:]]
        losses = [-change if change < 0 else 0 for change in price_changes[-self.period:]]
        
        # Calculate average gain and loss
        avg_gain = sum(gains) / self.period
        avg_loss = sum(losses) / self.period
        
        # Avoid division by zero
        if avg_loss == 0:
            return 100.0
        
        # Calculate RSI
        rs = avg_gain / avg_loss
        rsi = 100 - (100 / (1 + rs))
        
        return rsi