import asyncio
import random
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import uuid

logger = logging.getLogger(__name__)

class IQOptionMock:
    """Mock IQ Option API for development and testing"""
    
    def __init__(self):
        self.is_connected = False
        self.balance = 1000.0
        self.email = ""
        self.mode = "demo"
        self.trade_history: List[Dict[str, Any]] = []
        self.active_trades: Dict[str, Dict[str, Any]] = {}

    async def connect(self, email: str, password: str, mode: str = "demo") -> bool:
        """Mock connection to IQ Option"""
        try:
            # Simulate connection delay
            await asyncio.sleep(1)
            
            # Mock authentication (always succeeds for demo)
            if mode == "demo" or (email and password):
                self.is_connected = True
                self.email = email
                self.mode = mode
                self.balance = 1000.0 if mode == "demo" else 500.0
                
                logger.info(f"Connected to IQ Option ({mode} mode) with email: {email}")
                return True
            else:
                logger.error("Invalid credentials")
                return False
                
        except Exception as e:
            logger.error(f"Connection error: {str(e)}")
            return False

    def disconnect(self):
        """Disconnect from IQ Option"""
        self.is_connected = False
        self.email = ""
        self.mode = ""
        logger.info("Disconnected from IQ Option")

    async def place_trade(self, asset: str, direction: str, amount: float, expiration: int) -> Dict[str, Any]:
        """Place a trade"""
        try:
            if not self.is_connected:
                return {"success": False, "message": "Not connected to IQ Option"}
            
            if amount > self.balance:
                return {"success": False, "message": "Insufficient balance"}
            
            trade_id = str(uuid.uuid4())
            
            trade = {
                "id": trade_id,
                "asset": asset,
                "direction": direction,
                "amount": amount,
                "expiration": expiration,
                "open_time": datetime.now(),
                "close_time": datetime.now() + timedelta(seconds=expiration),
                "open_price": self._get_mock_price(asset),
                "status": "active"
            }
            
            self.active_trades[trade_id] = trade
            self.balance -= amount
            
            # Simulate trade completion after expiration
            asyncio.create_task(self._complete_trade(trade_id, expiration))
            
            logger.info(f"Trade placed: {direction} {asset} ${amount} for {expiration}s")
            
            return {
                "success": True,
                "trade_id": trade_id,
                "message": "Trade placed successfully",
                "trade": trade
            }
            
        except Exception as e:
            logger.error(f"Error placing trade: {str(e)}")
            return {"success": False, "message": f"Error placing trade: {str(e)}"}

    async def _complete_trade(self, trade_id: str, expiration: int):
        """Complete a trade after expiration"""
        await asyncio.sleep(expiration)
        
        if trade_id not in self.active_trades:
            return
        
        trade = self.active_trades[trade_id]
        
        # Simulate price movement and determine win/loss
        close_price = self._get_mock_price(trade["asset"])
        is_win = self._determine_trade_result(trade, close_price)
        
        profit = 0.0
        if is_win:
            profit = trade["amount"] * 0.85  # 85% payout
            self.balance += trade["amount"] + profit
        # If loss, the amount is already deducted from balance
        
        trade.update({
            "close_price": close_price,
            "profit": profit,
            "status": "win" if is_win else "loss",
            "close_time": datetime.now()
        })
        
        # Move to history
        self.trade_history.append(trade)
        del self.active_trades[trade_id]
        
        logger.info(f"Trade completed: {trade['status']} ${profit:.2f}")

    def _get_mock_price(self, asset: str) -> float:
        """Get mock price for asset"""
        # Mock price data
        base_prices = {
            "EURUSD": 1.0850,
            "GBPUSD": 1.2650,
            "USDJPY": 149.50,
            "AUDUSD": 0.6580,
            "USDCAD": 1.3650
        }
        
        base_price = base_prices.get(asset, 1.0000)
        # Add small random variation
        variation = random.uniform(-0.001, 0.001)
        return round(base_price + variation, 5)

    def _determine_trade_result(self, trade: Dict[str, Any], close_price: float) -> bool:
        """Determine if trade is win or loss"""
        open_price = trade["open_price"]
        direction = trade["direction"]
        
        if direction.lower() == "call":
            return close_price > open_price
        else:  # put
            return close_price < open_price

    def get_balance(self) -> float:
        """Get current balance"""
        return self.balance

    def get_trade_history(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Get trade history"""
        return self.trade_history[-limit:] if self.trade_history else []

    async def get_candles(self, asset: str, timeframe: int, count: int) -> List[Dict[str, Any]]:
        """Get historical candle data (mock)"""
        candles = []
        base_price = self._get_mock_price(asset)
        
        for i in range(count):
            timestamp = datetime.now() - timedelta(minutes=i * timeframe)
            candles.append({
                "timestamp": timestamp.isoformat(),
                "open": base_price + random.uniform(-0.01, 0.01),
                "high": base_price + random.uniform(0, 0.02),
                "low": base_price - random.uniform(0, 0.02),
                "close": base_price + random.uniform(-0.01, 0.01),
                "volume": random.randint(1000, 10000)
            })
        
        return list(reversed(candles))

    def get_active_trades(self) -> List[Dict[str, Any]]:
        """Get currently active trades"""
        return list(self.active_trades.values())

    async def get_market_data(self, asset: str) -> Dict[str, Any]:
        """Get current market data for asset"""
        price = self._get_mock_price(asset)
        return {
            "asset": asset,
            "price": price,
            "bid": price - 0.0001,
            "ask": price + 0.0001,
            "timestamp": datetime.now().isoformat(),
            "volume": random.randint(5000, 50000)
        }