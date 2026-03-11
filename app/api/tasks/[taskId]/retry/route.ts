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
      .select('status')
      .eq('id', taskId)
      .single();
    
    if (!task || task.status !== 'FAILED') {
      return NextResponse.json({ error: 'Cannot retry' }, { status: 400 });
    }
    
    // 重置任务状态
    await supabase
      .from('tasks')
      .update({ status: 'PROCESSING' })
      .eq('id', taskId);
    
    // TODO: 重新触发 Serverless Worker
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Retry error:', error);
    return NextResponse.json({ error: 'Retry failed' }, { status: 500 });
  }
}
