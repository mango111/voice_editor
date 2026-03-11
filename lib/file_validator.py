import magic
from fastapi import UploadFile, HTTPException

ALLOWED_AUDIO_TYPES = [
    'audio/mpeg',
    'audio/wav',
    'audio/x-wav',
    'audio/mp3',
    'audio/flac',
    'audio/ogg'
]

MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB

async def validate_audio_file(file: UploadFile):
    """验证音频文件合法性"""
    
    # 检查文件大小
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large")
    
    # 检查 MIME 类型
    mime = magic.from_buffer(content, mime=True)
    if mime not in ALLOWED_AUDIO_TYPES:
        raise HTTPException(status_code=400, detail=f"Invalid file type: {mime}")
    
    # 重置文件指针
    await file.seek(0)
    
    return True
