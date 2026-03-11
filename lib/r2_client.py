import os
import logging
import boto3
from datetime import datetime, timedelta, timezone
from botocore.exceptions import ClientError

logger = logging.getLogger(__name__)

# R2 配置
R2_ACCOUNT_ID = os.getenv("CLOUDFLARE_R2_ACCOUNT_ID")
R2_ACCESS_KEY = os.getenv("CLOUDFLARE_R2_ACCESS_KEY")
R2_SECRET_KEY = os.getenv("CLOUDFLARE_R2_SECRET_KEY")
R2_BUCKET_NAME = os.getenv("CLOUDFLARE_R2_BUCKET_NAME")

# 初始化 S3 客户端（R2 兼容 S3 API）
s3_client = boto3.client(
    's3',
    endpoint_url=f"https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com",
    aws_access_key_id=R2_ACCESS_KEY,
    aws_secret_access_key=R2_SECRET_KEY,
    region_name="auto"
)

def chunk_list(lst, size):
    """将列表切分为指定大小的块"""
    for i in range(0, len(lst), size):
        yield lst[i:i + size]
