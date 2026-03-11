'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  taskId: string;
}

export default function TaskPolling({ taskId }: Props) {
  const [status, setStatus] = useState('PROCESSING');
  const router = useRouter();

  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const res = await fetch(`/api/tasks/${taskId}/status`);
        const data = await res.json();
        
        setStatus(data.status);
        
        if (data.status === 'COMPLETED') {
          clearInterval(poll);
          router.push(`/editor/${taskId}`);
        } else if (data.status === 'FAILED') {
          clearInterval(poll);
          alert('处理失败');
        }
      } catch (error) {
        console.error('Poll error:', error);
      }
    }, 2000); // 每 2 秒轮询一次

    return () => clearInterval(poll);
  }, [taskId, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-blue-500 mb-4" />
      <p className="text-lg">正在处理音频...</p>
      <p className="text-sm text-gray-500 mt-2">状态: {status}</p>
    </div>
  );
}
