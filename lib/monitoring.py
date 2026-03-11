import traceback
import httpx
import asyncio
import logging
import hashlib
import os
from fastapi import FastAPI, Request, status, HTTPException
from fastapi.responses import JSONResponse
from datetime import datetime
from collections import defaultdict
import time

logger = logging.getLogger(__name__)

DISCORD_WEBHOOK_URL = os.getenv("DISCORD_WEBHOOK_URL")

# 异常去重：同一异常签名 1 分钟内只发送一次
alert_cache = defaultdict(float)

async def send_discord_alert(error_msg: str, request_info: str, tb_str: str):
    """异步发送 Discord 告警（带去重）"""
    if not DISCORD_WEBHOOK_URL:
        return
    
    # 生成异常签名（基于异常类型和堆栈前 3 行）
    signature = hashlib.md5(f"{error_msg}{tb_str[:200]}".encode()).hexdigest()
    
    # 检查是否在 1 分钟内已发送过
    now = time.time()
    if now - alert_cache[signature] < 60:
        logger.info(f"Alert suppressed (duplicate): {signature}")
        return
    
    alert_cache[signature] = now
    
    content = f"""🚨 **生产环境告警**
时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

**请求信息:**
```
{request_info}
```

**异常信息:**
```python
{error_msg}
```

**堆栈追踪:**
```python
{tb_str[:1000]}
```
"""
    
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            await client.post(
                DISCORD_WEBHOOK_URL,
                json={"content": content}
            )
    except Exception as e:
        logger.error(f"Failed to send Discord alert: {e}")

def setup_exception_handler(app: FastAPI):
    """注册全局异常处理器"""
    
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        # 业务异常（HTTPException）不触发告警
        if isinstance(exc, HTTPException):
            raise exc
        
        # 提取请求信息
        request_info = f"{request.method} {request.url}\nClient: {request.client.host}"
        
        # 提取异常信息
        error_msg = f"{type(exc).__name__}: {str(exc)}"
        tb_str = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
        
        # 后台发送告警（不阻塞响应）
        asyncio.create_task(send_discord_alert(error_msg, request_info, tb_str))
        
        # 记录日志
        logger.error(f"Unhandled exception: {error_msg}\n{tb_str}")
        
        # 返回用户友好的错误
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"error": "Internal server error"}
        )
