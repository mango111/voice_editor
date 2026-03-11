import logging
from datetime import datetime, timedelta, timezone
from lib.r2_client import s3_client, R2_BUCKET_NAME, chunk_list
from botocore.exceptions import ClientError

logger = logging.getLogger(__name__)

def execute_gc(supabase_client):
    """执行 R2 垃圾回收（同步函数，将在线程池中运行）"""
    logger.info("🗑️ 开始执行 R2 垃圾回收...")
    
    # 计算 7 天前的 UTC 时间
    threshold = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    
    # 查询过期任务（最多 10000 条，防止内存溢出）
    response = supabase_client.table("tasks") \
        .select("id") \
        .lt("created_at", threshold) \
        .in_("status", ["COMPLETED", "FAILED"]) \
        .limit(10000) \
        .execute()
    
    expired_tasks = response.data
    
    if not expired_tasks:
        logger.info("✅ 没有发现需要清理的过期任务")
        return
    
    logger.info(f"🔍 查找到 {len(expired_tasks)} 个过期任务，准备生成删除清单...")
    
    # 构造删除列表
    keys_to_delete = []
    task_ids = []
    
    for task in expired_tasks:
        task_id = task["id"]
        task_ids.append(task_id)
        keys_to_delete.extend([
            {"Key": f"tasks/{task_id}/input.wav"},
            {"Key": f"tasks/{task_id}/vocals.wav"},
            {"Key": f"tasks/{task_id}/instrumental.wav"},
            {"Key": f"tasks/{task_id}/peaks.json"},
            {"Key": f"exports/{task_id}/clips.zip"}
        ])
    
    # 批量删除（每次最多 1000 个，使用 Quiet 模式优化网络 I/O）
    deleted_count = 0
    for chunk in chunk_list(keys_to_delete, 1000):
        try:
            s3_client.delete_objects(
                Bucket=R2_BUCKET_NAME,
                Delete={
                    'Objects': chunk,
                    'Quiet': True  # 只返回失败列表，减小网络传输
                }
            )
            deleted_count += len(chunk)
            logger.info(f"✅ 删除了 {len(chunk)} 个文件")
        except ClientError as e:
            logger.error(f"❌ 批量删除失败: {e}")
            continue  # 继续删除下一批
    
    logger.info(f"🧹 成功从 R2 物理删除了 {deleted_count} 个过期文件")
    
    # 更新任务状态为 EXPIRED（软删除，保留历史记录）
    if task_ids:
        try:
            supabase_client.table("tasks") \
                .update({"status": "EXPIRED"}) \
                .in_("id", task_ids) \
                .execute()
            logger.info(f"📝 成功将 {len(task_ids)} 个任务状态更新为 EXPIRED")
        except Exception as e:
            logger.error(f"❌ 更新状态失败: {e}")
    
    logger.info(f"🎉 垃圾回收完成！删除 {deleted_count} 个文件，释放存储空间")

