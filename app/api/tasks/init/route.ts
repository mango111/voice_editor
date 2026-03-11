import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const { filename, duration } = await request.json();
    
    // 从 JWT 提取 user_id
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    // TODO: 验证 token 并提取 user_id
    const user_id = 'user-uuid'; // 临时占位
    
    // 创建任务
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert({ user_id, filename, duration, status: 'PENDING' })
      .select()
      .single();
    
    if (taskError) throw taskError;
    
    // 预扣费
    const { data: authResult } = await supabase.rpc('authorize_credits', {
      p_user_id: user_id,
      p_task_id: task.id,
      p_amount: Math.ceil(duration)
    });
    
    if (authResult.status !== 'success') {
      return NextResponse.json({ error: 'Insufficient credits' }, { status: 402 });
    }
    
    // 生成 R2 预签名 URL
    // TODO: 调用 Python 后端生成 URL
    const urls = {
      input_put: `https://r2.com/tasks/${task.id}/input.wav?signature=xxx`,
      input_get: `https://r2.com/tasks/${task.id}/input.wav?signature=xxx`,
      vocal_put: `https://r2.com/tasks/${task.id}/vocals.wav?signature=xxx`,
      instrumental_put: `https://r2.com/tasks/${task.id}/instrumental.wav?signature=xxx`,
    };
    
    return NextResponse.json({
      task_id: task.id,
      urls
    });
  } catch (error) {
    console.error('Init task error:', error);
    return NextResponse.json({ error: 'Failed to init task' }, { status: 500 });
  }
}

