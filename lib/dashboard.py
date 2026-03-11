from fastapi import APIRouter, Depends
from lib.auth import get_current_user
from pydantic import BaseModel
from typing import List
from datetime import datetime

router = APIRouter()

class TaskHistory(BaseModel):
    id: str
    filename: str
    status: str
    duration: float
    created_at: datetime

class BillingRecord(BaseModel):
    transaction_type: str
    amount: int
    created_at: datetime
    transaction_id: str

@router.get("/tasks")
async def get_user_tasks(
    page: int = 1,
    limit: int = 20,
    user_id: str = Depends(get_current_user)
) -> List[TaskHistory]:
    """获取用户任务历史"""
    # TODO: 从 Supabase 查询
    # offset = (page - 1) * limit
    # result = await supabase.from_('tasks').select('*').eq('user_id', user_id).order('created_at', desc=True).range(offset, offset + limit - 1).execute()
    return []

@router.get("/billing")
async def get_billing_history(
    page: int = 1,
    limit: int = 50,
    user_id: str = Depends(get_current_user)
) -> List[BillingRecord]:
    """获取账单流水"""
    # TODO: 从 Supabase 查询
    # offset = (page - 1) * limit
    # result = await supabase.from_('credit_ledger').select('*').eq('user_id', user_id).order('created_at', desc=True).range(offset, offset + limit - 1).execute()
    return []

@router.get("/credits")
async def get_user_credits(user_id: str = Depends(get_current_user)):
    """获取用户余额"""
    # TODO: 从 Supabase 查询
    # result = await supabase.from_('users').select('available_credits').eq('id', user_id).single().execute()
    return {"credits": 0}
