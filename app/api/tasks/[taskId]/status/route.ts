import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function GET(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const { taskId } = params;
    
    const { data: task, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();
    
    if (error) throw error;
    
    return NextResponse.json({
      status: task.status,
      lyrics_data: task.lyrics_data,
      vocal_url: task.vocal_url,
      instrumental_url: task.instrumental_url,
      peaks_url: task.peaks_url
    });
  } catch (error) {
    console.error('Get status error:', error);
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }
}
