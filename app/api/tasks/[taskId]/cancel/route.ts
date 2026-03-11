import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function POST(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const { taskId } = params;
    
    // 检查任务状态
    const { data: task } = await supabase
      .from('tasks')
      .select('status, user_id, duration')
      .eq('id', taskId)
      .single();
    
    if (!task || task.status !== 'PROCESSING') {
      return NextResponse.json({ error: 'Cannot cancel' }, { status: 400 });
    }
    
    // 全额退款
    const refundAmount = Math.ceil(task.duration);
    await supabase
      .from('users')
      .update({ available_credits: supabase.raw(`available_credits + ${refundAmount}`) })
      .eq('id', task.user_id);
    
    // 写入退款流水
    await supabase.from('credit_ledger').insert({
      user_id: task.user_id,
      task_id: taskId,
      transaction_type: 'REFUND',
      amount: refundAmount
    });
    
    // 更新任务状态
    await supabase
      .from('tasks')
      .update({ status: 'CANCELLED' })
      .eq('id', taskId);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cancel error:', error);
    return NextResponse.json({ error: 'Cancel failed' }, { status: 500 });
  }
}
