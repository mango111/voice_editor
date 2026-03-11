import os
import httpx
import logging
from fastapi import APIRouter, Request, HTTPException, BackgroundTasks

logger = logging.getLogger(__name__)
router = APIRouter()

PAYPAL_CLIENT_ID = os.getenv("PAYPAL_CLIENT_ID")
PAYPAL_SECRET = os.getenv("PAYPAL_SECRET")
PAYPAL_WEBHOOK_ID = os.getenv("PAYPAL_WEBHOOK_ID")
PAYPAL_API_BASE = "https://api-m.sandbox.paypal.com"

async def get_paypal_token() -> str:
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{PAYPAL_API_BASE}/v1/oauth2/token",
            auth=(PAYPAL_CLIENT_ID, PAYPAL_SECRET),
            data={"grant_type": "client_credentials"}
        )
        response.raise_for_status()
        return response.json()["access_token"]

async def verify_webhook(request: Request, body: bytes) -> bool:
    """验证 PayPal Webhook 签名"""
    headers = request.headers
    
    transmission_id = headers.get("paypal-transmission-id")
    transmission_time = headers.get("paypal-transmission-time")
    cert_url = headers.get("paypal-cert-url")
    auth_algo = headers.get("paypal-auth-algo")
    transmission_sig = headers.get("paypal-transmission-sig")
    
    if not all([transmission_id, transmission_time, cert_url, auth_algo, transmission_sig]):
        return False
    
    token = await get_paypal_token()
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{PAYPAL_API_BASE}/v1/notifications/verify-webhook-signature",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "transmission_id": transmission_id,
                "transmission_time": transmission_time,
                "cert_url": cert_url,
                "auth_algo": auth_algo,
                "transmission_sig": transmission_sig,
                "webhook_id": PAYPAL_WEBHOOK_ID,
                "webhook_event": body.decode()
            }
        )
        
        if response.status_code != 200:
            return False
        
        result = response.json()
        return result.get("verification_status") == "SUCCESS"

@router.post("/webhook")
async def handle_webhook(request: Request, background_tasks: BackgroundTasks):
    body = await request.body()
    
    # 验证签名
    if not await verify_webhook(request, body):
        raise HTTPException(status_code=401, detail="Invalid signature")
    
    event = await request.json()
    event_type = event.get("event_type")
    
    if event_type == "PAYMENT.CAPTURE.COMPLETED":
        background_tasks.add_task(process_payment, event)
    
    return {"status": "ok"}

async def process_payment(event: dict):
    """后台处理支付完成事件"""
    resource = event.get("resource", {})
    custom_id = resource.get("custom_id", "")
    capture_id = resource.get("id")
    amount = float(resource.get("amount", {}).get("value", 0))
    currency = resource.get("amount", {}).get("currency_code", "USD")
    
    if ":" not in custom_id:
        logger.error(f"Invalid custom_id: {custom_id}")
        return
    
    user_id, credits = custom_id.split(":")
    
    logger.info(f"💰 Processing payment: user={user_id}, credits={credits}, amount={amount} {currency}, capture={capture_id}")
    
    # TODO: 调用 Supabase RPC 充值
    # from supabase import create_client
    # supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    # result = await supabase.rpc('topup_credits', {
    #     'p_user_id': user_id,
    #     'p_amount': int(credits),
    #     'p_transaction_id': capture_id
    # }).execute()
    
    logger.info(f"✅ Payment processed successfully for user {user_id}")


