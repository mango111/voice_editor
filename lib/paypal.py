import os
import httpx
from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from lib.auth import get_current_user

router = APIRouter()

PAYPAL_BASE_URL = "https://api-m.sandbox.paypal.com" if os.getenv("PAYPAL_MODE") == "sandbox" else "https://api-m.paypal.com"
PAYPAL_CLIENT_ID = os.getenv("PAYPAL_CLIENT_ID")
PAYPAL_SECRET = os.getenv("PAYPAL_SECRET")

class CreateOrderRequest(BaseModel):
    amount: float
    credits: int

async def get_paypal_token():
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{PAYPAL_BASE_URL}/v1/oauth2/token",
            auth=(PAYPAL_CLIENT_ID, PAYPAL_SECRET),
            data={"grant_type": "client_credentials"}
        )
        return response.json()["access_token"]

@router.post("/create-order")
async def create_paypal_order(
    req: CreateOrderRequest,
    user_id: str = Depends(get_current_user)
):
    """创建 PayPal 订单，将 user_id 和 credits 编码到 custom_id"""
    token = await get_paypal_token()
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{PAYPAL_BASE_URL}/v2/checkout/orders",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            },
            json={
                "intent": "CAPTURE",
                "purchase_units": [{
                    "amount": {
                        "currency_code": "USD",
                        "value": str(req.amount)
                    },
                    "custom_id": f"{user_id}:{req.credits}"  # 关键：传递用户信息
                }]
            }
        )
        
        if response.status_code != 201:
            raise HTTPException(status_code=500, detail="PayPal order creation failed")
        
        return response.json()

@router.post("/webhook")
async def paypal_webhook(request: Request):
    """处理 PayPal Webhook - 支付完成后充值积分"""
    body = await request.json()
    event_type = body.get("event_type")
    
    if event_type != "PAYMENT.CAPTURE.COMPLETED":
        return {"status": "ignored"}
    
    resource = body.get("resource", {})
    custom_id = resource.get("custom_id", "")
    capture_id = resource.get("id")
    
    if not custom_id or ":" not in custom_id:
        raise HTTPException(status_code=400, detail="Invalid custom_id")
    
    user_id, credits = custom_id.split(":")
    
    # TODO: 调用 Supabase RPC 充值
    # await supabase.rpc('topup_credits', {
    #     'p_user_id': user_id,
    #     'p_amount': int(credits),
    #     'p_transaction_id': capture_id  # 幂等键
    # })
    
    return {"status": "success"}
