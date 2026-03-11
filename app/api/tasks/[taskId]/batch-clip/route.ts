import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import archiver from 'archiver';

interface ClipSegment {
  index: number;
  start: number;
  end: number;
  text: string;
}

// 并发控制：最多同时执行 20 个 FFmpeg 进程
class Semaphore {
  private tasks: (() => void)[] = [];
  constructor(private max: number, private count = 0) {}
  
  async acquire() {
    if (this.count < this.max) {
      this.count++;
      return;
    }
    await new Promise<void>(resolve => this.tasks.push(resolve));
  }
  
  release() {
    this.count--;
    const next = this.tasks.shift();
    if (next) {
      this.count++;
      next();
    }
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const { tracks, segments }: { tracks: string[], segments: ClipSegment[] } = await request.json();
    const { taskId } = params;

    const semaphore = new Semaphore(20);
    const clipTasks = [];
    
    for (const track of tracks) {
      const audioUrl = await getR2Url(taskId, track);
      for (const seg of segments) {
        clipTasks.push(clipAudio(audioUrl, seg, track, semaphore));
      }
    }

    const clips = await Promise.all(clipTasks);

    // 打包成 ZIP (使用 STORE 模式，MP3 已压缩)
    const archive = archiver('zip', { store: true });
    const chunks: Buffer[] = [];
    
    archive.on('data', (chunk) => chunks.push(chunk));
    
    clips.forEach(({ filename, buffer }) => {
      archive.append(buffer, { name: filename });
    });

    archive.finalize();
    
    await new Promise((resolve) => archive.on('end', resolve));

    return new NextResponse(Buffer.concat(chunks), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="clips_${taskId}.zip"`,
      },
    });
  } catch (error) {
    console.error('Batch clip error:', error);
    return NextResponse.json({ error: 'Batch clip failed' }, { status: 500 });
  }
}

async function clipAudio(
  url: string,
  seg: ClipSegment,
  track: string,
  semaphore: Semaphore
): Promise<{ filename: string; buffer: Buffer }> {
  await semaphore.acquire();
  
  try {
    return await new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-ss', seg.start.toString(),
        '-to', seg.end.toString(),
        '-i', url,
        '-c:a', 'libmp3lame',
        '-q:a', '2',
        '-f', 'mp3',
        'pipe:1'
      ]);

      const chunks: Buffer[] = [];
      ffmpeg.stdout.on('data', (chunk) => chunks.push(chunk));
      ffmpeg.on('close', () => {
        // 文件名：001_vocal_歌词片段.mp3
        const safeText = seg.text.slice(0, 10).replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '');
        const filename = `${seg.index.toString().padStart(3, '0')}_${track}_${safeText}.mp3`;
        resolve({ filename, buffer: Buffer.concat(chunks) });
      });
      ffmpeg.on('error', reject);
    });
  } finally {
    semaphore.release();
  }
}

async function getR2Url(taskId: string, track: string): Promise<string> {
  // TODO: 从数据库查询
  return `https://your-r2.com/${taskId}/${track}.wav`;
}
