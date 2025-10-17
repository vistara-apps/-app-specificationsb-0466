from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from datetime import datetime
import logging

from models import StrategySignal, TradeDirection

logger = logging.getLogger(__name__)

class BaseStrategy(ABC):
    """Base class for all trading strategies"""
    
    def __init__(self, parameters: Dict[str, Any]):
        self.parameters = parameters
        self.name = self.__class__.__name__
        self.last_signal_time = None
        self.signal_count = 0
        
    @abstractmethod
    async def generate_signal(self, market_data: Dict[str, Any]) -> Optional[StrategySignal]:
        """Generate trading signal based on market data"""
        pass
    
    def should_generate_signal(self, min_interval_seconds: int = 60) -> bool:
        """Check if enough time has passed since last signal"""
        if self.last_signal_time is None:
            return True
        
        time_diff = (datetime.now() - self.last_signal_time).total_seconds()
        return time_diff >= min_interval_seconds
    
    def create_signal(self, direction: TradeDirection, asset: str, confidence: float, metadata: Dict[str, Any] = None) -> StrategySignal:
        """Create a trading signal"""
        self.last_signal_time = datetime.now()
        self.signal_count += 1
        
        signal = StrategySignal(
            strategy_id=self.name.lower(),
            asset=asset,
            direction=direction,
            confidence=confidence,
            metadata=metadata or {}
        )
        
        logger.info(f"{self.name} generated {direction.value} signal for {asset} (confidence: {confidence:.2f})")
        return signal
    
    def get_parameter(self, key: str, default: Any = None) -> Any:
        """Get strategy parameter with default value"""
        return self.parameters.get(key, default)
    
    def update_parameters(self, parameters: Dict[str, Any]):
        """Update strategy parameters"""
        self.parameters.update(parameters)
        logger.info(f"{self.name} parameters updated: {parameters}")