import time
from collections import defaultdict
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware

class RateLimiter(BaseHTTPMiddleware):
    """简单的内存限流器"""
    
    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        self.requests = defaultdict(list)
    
    async def dispatch(self, request: Request, call_next):
        # 获取用户标识（优先用 user_id，否则用 IP）
        user_id = getattr(request.state, 'user_id', None)
        identifier = user_id or request.client.host
        
        now = time.time()
        minute_ago = now - 60
        
        # 清理过期记录
        self.requests[identifier] = [
            req_time for req_time in self.requests[identifier] 
            if req_time > minute_ago
        ]
        
        # 检查限流
        if len(self.requests[identifier]) >= self.requests_per_minute:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests"
            )
        
        # 记录本次请求
        self.requests[identifier].append(now)
        
        return await call_next(request)
