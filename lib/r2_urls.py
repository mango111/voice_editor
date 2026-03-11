import os
from datetime import timedelta
from lib.r2_client import s3_client, R2_BUCKET_NAME

def generate_presigned_url(key: str, method: str = 'get_object', expires_in: int = 3600):
    """
    生成 R2 预签名 URL
    method: 'get_object' (下载) 或 'put_object' (上传)
    """
    try:
        url = s3_client.generate_presigned_url(
            ClientMethod=method,
            Params={'Bucket': R2_BUCKET_NAME, 'Key': key},
            ExpiresIn=expires_in
        )
        return url
    except Exception as e:
        raise Exception(f"Failed to generate presigned URL: {e}")

def generate_task_urls(task_id: str):
    """为任务生成所有需要的预签名 URL"""
    return {
        'input_put': generate_presigned_url(f'tasks/{task_id}/input.wav', 'put_object'),
        'input_get': generate_presigned_url(f'tasks/{task_id}/input.wav', 'get_object'),
        'vocal_put': generate_presigned_url(f'tasks/{task_id}/vocals.wav', 'put_object'),
        'instrumental_put': generate_presigned_url(f'tasks/{task_id}/instrumental.wav', 'put_object'),
    }
