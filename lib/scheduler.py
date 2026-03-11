import os
import logging
import asyncio
from datetime import datetime, timedelta
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from lib.gc import execute_gc

logger = logging.getLogger(__name__)

async def cleanup_task():
    """定时清理任务"""
    try:
        # TODO: 初始化 Supabase 客户端
        # from supabase import create_client
        # supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
        
        # 在线程池中执行同步的 boto3 操作
        # await asyncio.to_thread(execute_gc, supabase)
        
        logger.info("✅ 清理任务完成")
    except Exception as e:
        logger.error(f"❌ 清理任务失败: {e}")

def setup_scheduler():
    """设置定时任务"""
    scheduler = AsyncIOScheduler()
    
    # 每天凌晨 3 点执行清理
    scheduler.add_job(
        cleanup_task,
        'cron',
        hour=3,
        minute=0,
        timezone='UTC'
    )
    
    scheduler.start()
    logger.info("⏰ 定时任务已启动")
    return scheduler
