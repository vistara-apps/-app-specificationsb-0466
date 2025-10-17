from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.websockets import WebSocket, WebSocketDisconnect
import asyncio
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import uvicorn

from models import (
    ConnectionRequest, 
    TradingStrategy, 
    TradeRequest, 
    BacktestRequest,
    RiskSettings
)
from trading_engine import TradingEngine
from iq_option_mock import IQOptionMock

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="IQ Option Trading Bot API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global instances
trading_engine = TradingEngine()
iq_api = IQOptionMock()
connected_websockets: List[WebSocket] = []

# WebSocket manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except:
                # Connection is closed, remove it
                self.active_connections.remove(connection)

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Echo back for now - in production this would handle real-time updates
            await manager.send_personal_message(f"Echo: {data}", websocket)
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.get("/api/status")
async def get_status():
    """Get current system status"""
    return {
        "connected": iq_api.is_connected,
        "trading": trading_engine.is_trading,
        "balance": iq_api.balance,
        "status": "connected" if iq_api.is_connected else "disconnected",
        "active_strategy": trading_engine.current_strategy.name if trading_engine.current_strategy else None,
        "timestamp": datetime.now().isoformat()
    }

@app.post("/api/connect")
async def connect_to_iq(request: ConnectionRequest):
    """Connect to IQ Option"""
    try:
        # In a real implementation, this would connect to the actual IQ Option API
        success = await iq_api.connect(request.email, request.password, request.mode)
        
        if success:
            # Broadcast connection status to all WebSocket clients
            await manager.broadcast(json.dumps({
                "type": "connection_status",
                "connected": True,
                "balance": iq_api.balance
            }))
            
            return {
                "success": True,
                "message": f"Connected to IQ Option ({request.mode} mode)",
                "balance": iq_api.balance
            }
        else:
            raise HTTPException(status_code=400, detail="Failed to connect to IQ Option")
    except Exception as e:
        logger.error(f"Connection error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Connection error: {str(e)}")

@app.post("/api/disconnect")
async def disconnect_from_iq():
    """Disconnect from IQ Option"""
    try:
        iq_api.disconnect()
        trading_engine.stop_trading()
        
        await manager.broadcast(json.dumps({
            "type": "connection_status",
            "connected": False
        }))
        
        return {"success": True, "message": "Disconnected from IQ Option"}
    except Exception as e:
        logger.error(f"Disconnect error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Disconnect error: {str(e)}")

@app.post("/api/trading/start")
async def start_trading(strategy: TradingStrategy):
    """Start automated trading with specified strategy"""
    try:
        if not iq_api.is_connected:
            raise HTTPException(status_code=400, detail="Not connected to IQ Option")
        
        success = await trading_engine.start_strategy(strategy, iq_api)
        
        if success:
            await manager.broadcast(json.dumps({
                "type": "trading_status",
                "trading": True,
                "strategy": strategy.dict()
            }))
            
            return {
                "success": True,
                "message": f"Started trading with {strategy.name} strategy",
                "strategy": strategy.dict()
            }
        else:
            raise HTTPException(status_code=400, detail="Failed to start trading")
    except Exception as e:
        logger.error(f"Start trading error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Start trading error: {str(e)}")

@app.post("/api/trading/stop")
async def stop_trading():
    """Stop automated trading"""
    try:
        trading_engine.stop_trading()
        
        await manager.broadcast(json.dumps({
            "type": "trading_status",
            "trading": False
        }))
        
        return {"success": True, "message": "Trading stopped successfully"}
    except Exception as e:
        logger.error(f"Stop trading error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Stop trading error: {str(e)}")

@app.post("/api/trade/manual")
async def place_manual_trade(trade: TradeRequest):
    """Place a manual trade"""
    try:
        if not iq_api.is_connected:
            raise HTTPException(status_code=400, detail="Not connected to IQ Option")
        
        result = await iq_api.place_trade(
            asset=trade.asset,
            direction=trade.direction,
            amount=trade.amount,
            expiration=trade.expiration
        )
        
        if result["success"]:
            # Broadcast trade result
            await manager.broadcast(json.dumps({
                "type": "trade_result",
                "trade": result
            }))
            
            return result
        else:
            raise HTTPException(status_code=400, detail="Failed to place trade")
    except Exception as e:
        logger.error(f"Manual trade error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Manual trade error: {str(e)}")

@app.get("/api/trades/history")
async def get_trade_history(limit: int = 50):
    """Get trading history"""
    try:
        history = iq_api.get_trade_history(limit)
        return {"trades": history}
    except Exception as e:
        logger.error(f"Get trade history error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Get trade history error: {str(e)}")

@app.post("/api/backtest")
async def run_backtest(request: BacktestRequest):
    """Run strategy backtest on historical data"""
    try:
        # This is a mock implementation
        # In a real system, this would run the strategy against historical data
        results = {
            "success": True,
            "results": {
                "strategy": request.strategy.name,
                "period": f"{request.start_date} to {request.end_date}",
                "total_trades": 150,
                "win_rate": 67.3,
                "total_profit": 340.50,
                "max_drawdown": 12.8,
                "sharpe_ratio": 1.45,
                "profit_factor": 1.89,
                "avg_win": 22.40,
                "avg_loss": -13.20,
                "max_consecutive_wins": 9,
                "max_consecutive_losses": 5
            }
        }
        
        return results
    except Exception as e:
        logger.error(f"Backtest error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Backtest error: {str(e)}")

@app.get("/api/balance")
async def get_balance():
    """Get current account balance"""
    try:
        if not iq_api.is_connected:
            raise HTTPException(status_code=400, detail="Not connected to IQ Option")
        
        return {
            "balance": iq_api.balance,
            "currency": "USD",
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Get balance error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Get balance error: {str(e)}")

@app.get("/api/assets")
async def get_available_assets():
    """Get list of available trading assets"""
    assets = [
        {"name": "EURUSD", "type": "forex", "available": True},
        {"name": "GBPUSD", "type": "forex", "available": True},
        {"name": "USDJPY", "type": "forex", "available": True},
        {"name": "AUDUSD", "type": "forex", "available": True},
        {"name": "USDCAD", "type": "forex", "available": True},
        {"name": "EURJPY", "type": "forex", "available": True},
        {"name": "GBPJPY", "type": "forex", "available": True},
        {"name": "EURGBP", "type": "forex", "available": True},
        {"name": "AUDJPY", "type": "forex", "available": True},
        {"name": "NZDUSD", "type": "forex", "available": True}
    ]
    return {"assets": assets}

@app.post("/api/risk-settings")
async def update_risk_settings(settings: RiskSettings):
    """Update risk management settings"""
    try:
        trading_engine.update_risk_settings(settings)
        return {"success": True, "message": "Risk settings updated successfully"}
    except Exception as e:
        logger.error(f"Update risk settings error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Update risk settings error: {str(e)}")

@app.get("/api/performance")
async def get_performance_metrics():
    """Get performance metrics"""
    try:
        metrics = trading_engine.get_performance_metrics()
        return {"performance": metrics}
    except Exception as e:
        logger.error(f"Get performance error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Get performance error: {str(e)}")

# Background task to send real-time updates
async def send_realtime_updates():
    """Send real-time updates to connected clients"""
    while True:
        if iq_api.is_connected and len(manager.active_connections) > 0:
            # Send balance updates
            update = {
                "type": "balance_update",
                "balance": iq_api.balance,
                "timestamp": datetime.now().isoformat()
            }
            await manager.broadcast(json.dumps(update))
        
        await asyncio.sleep(5)  # Update every 5 seconds

@app.on_event("startup")
async def startup_event():
    """Start background tasks"""
    asyncio.create_task(send_realtime_updates())

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)