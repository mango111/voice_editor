import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';

export async function POST(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const { trackType, startTime, endTime } = await request.json();
    const { taskId } = params;

    if (!['vocal', 'instrumental'].includes(trackType)) {
      return NextResponse.json({ error: 'Invalid trackType' }, { status: 400 });
    }
    if (startTime >= endTime) {
      return NextResponse.json({ error: 'Invalid time range' }, { status: 400 });
    }

    // 从数据库获取 R2 预签名 URL
    const audioUrl = await getR2Url(taskId, trackType);
    
    // 关键：-ss 和 -to 放在 -i 前面，利用 HTTP Range 请求
    const ffmpeg = spawn('ffmpeg', [
      '-ss', startTime.toString(),
      '-to', endTime.toString(),
      '-i', audioUrl,
      '-c:a', 'libmp3lame',
      '-b:a', '192k',
      '-f', 'mp3',
      'pipe:1'
    ]);

    const chunks: Buffer[] = [];
    ffmpeg.stdout.on('data', (chunk) => chunks.push(chunk));

    await new Promise((resolve, reject) => {
      ffmpeg.on('close', resolve);
      ffmpeg.on('error', reject);
    });

    const filename = `clip_${startTime}s-${endTime}s.mp3`;
    return new NextResponse(Buffer.concat(chunks), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Clip error:', error);
    return NextResponse.json({ error: 'Clip failed' }, { status: 500 });
  }
}

async function getR2Url(taskId: string, trackType: string): Promise<string> {
  // TODO: 从 Supabase 查询任务的 R2 URL
  // const { data } = await supabase.from('tasks').select('vocal_url, instrumental_url').eq('id', taskId).single();
  // return trackType === 'vocal' ? data.vocal_url : data.instrumental_url;
  return `https://your-r2.com/${taskId}/${trackType}.wav`;
}
