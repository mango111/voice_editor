import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const { task_id, status, true_duration, lyrics_data } = await request.json();
    
    // 幂等检查
    const { data: task } = await supabase
      .from('tasks')
      .select('status')
      .eq('id', task_id)
      .single();
    
    if (!task || task.status !== 'PROCESSING') {
      return NextResponse.json({ error: 'Invalid task state' }, { status: 400 });
    }
    
    if (status === 'COMPLETED') {
      // 核销积分
      await supabase.rpc('capture_credits', {
        p_task_id: task_id,
        p_true_duration: true_duration
      });
      
      // 更新任务
      await supabase
        .from('tasks')
        .update({
          status: 'COMPLETED',
          true_duration,
          lyrics_data
        })
        .eq('id', task_id);
    } else {
      // 失败，全额退款
      await supabase
        .from('tasks')
        .update({ status: 'FAILED' })
        .eq('id', task_id);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Callback error:', error);
    return NextResponse.json({ error: 'Callback failed' }, { status: 500 });
  }
}
