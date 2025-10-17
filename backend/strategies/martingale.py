from typing import Dict, Any, Optional
import random
from datetime import datetime

from .base_strategy import BaseStrategy
from models import StrategySignal, TradeDirection

class MartingaleStrategy(BaseStrategy):
    """Martingale trading strategy"""
    
    def __init__(self, parameters: Dict[str, Any]):
        super().__init__(parameters)
        self.consecutive_losses = 0
        self.base_amount = self.get_parameter('baseAmount', 10)
        self.multiplier = self.get_parameter('multiplier', 2)
        self.max_level = self.get_parameter('maxLevel', 5)
        
    async def generate_signal(self, market_data: Dict[str, Any]) -> Optional[StrategySignal]:
        """Generate Martingale signal based on simple price movement"""
        
        # Check if we should generate a signal
        if not self.should_generate_signal(30):  # 30 seconds between signals
            return None
        
        # Simple signal generation (random for demo)
        # In a real implementation, this would use technical analysis
        signal_probability = random.random()
        
        if signal_probability > 0.7:  # 30% chance of signal
            direction = TradeDirection.CALL if random.random() > 0.5 else TradeDirection.PUT
            confidence = random.uniform(0.6, 0.9)
            
            metadata = {
                'consecutive_losses': self.consecutive_losses,
                'position_multiplier': self.get_position_multiplier(),
                'base_amount': self.base_amount,
                'current_level': min(self.consecutive_losses, self.max_level)
            }
            
            return self.create_signal(
                direction=direction,
                asset='EURUSD',
                confidence=confidence,
                metadata=metadata
            )
        
        return None
    
    def get_position_multiplier(self) -> float:
        """Get position size multiplier based on consecutive losses"""
        if self.consecutive_losses == 0:
            return 1.0
        
        # Cap at max level to prevent excessive risk
        level = min(self.consecutive_losses, self.max_level)
        return self.multiplier ** level
    
    def on_trade_result(self, profit: float):
        """Update strategy state based on trade result"""
        if profit > 0:
            self.consecutive_losses = 0
        else:
            self.consecutive_losses += 1