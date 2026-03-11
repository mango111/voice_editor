'use client';
import { useState } from 'react';

const steps = [
  {
    title: '上传音频',
    description: '点击上传按钮，选择你的音频文件',
    icon: '📁',
    shortcut: null
  },
  {
    title: '等待处理',
    description: 'AI 会自动分离人声和伴奏，生成波形',
    icon: '🤖',
    shortcut: null
  },
  {
    title: '选择片段',
    description: '在波形上拖动选择要裁切的区域',
    icon: '✂️',
    shortcut: 'I/O 键设置入点/出点'
  },
  {
    title: '导出下载',
    description: '选择格式和比特率，导出你的音频',
    icon: '💾',
    shortcut: 'Cmd+E 快速导出'
  }
];

export default function OnboardingTutorial({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-[#0D1B2A] rounded-2xl p-8 max-w-md border border-[#00E5FF]/20">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">{steps[currentStep].icon}</div>
          <h3 className="text-2xl font-bold text-[#00E5FF] mb-2">
            {steps[currentStep].title}
          </h3>
          <p className="text-gray-400">{steps[currentStep].description}</p>
          {steps[currentStep].shortcut && (
            <div className="mt-3 text-sm text-[#FFB800] font-mono">
              {steps[currentStep].shortcut}
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-center mb-6">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-2 w-8 rounded-full ${
                i === currentStep ? 'bg-[#00E5FF]' : 'bg-[#00E5FF]/20'
              }`}
            />
          ))}
        </div>

        <div className="flex gap-3">
          {currentStep > 0 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1 py-2 border border-[#00E5FF]/20 text-[#00E5FF] rounded-lg"
            >
              上一步
            </button>
          )}
          <button
            onClick={() => {
              if (currentStep < steps.length - 1) {
                setCurrentStep(currentStep + 1);
              } else {
                onComplete();
              }
            }}
            className="flex-1 py-2 bg-[#00E5FF] text-black rounded-lg font-medium"
          >
            {currentStep < steps.length - 1 ? '下一步' : '开始使用'}
          </button>
        </div>
      </div>
    </div>
  );
}
