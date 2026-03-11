-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  available_credits INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 任务表
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  filename TEXT NOT NULL,
  duration FLOAT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  -- 状态: PENDING, PROCESSING, COMPLETED, FAILED, TIMEOUT, EXPIRED
  
  -- R2 文件路径
  input_url TEXT,
  vocal_url TEXT,
  instrumental_url TEXT,
  peaks_url TEXT,
  
  -- 歌词数据
  lyrics_data JSONB,
  
  -- 时间记录
  true_duration FLOAT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 积分流水表
CREATE TABLE credit_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) NOT NULL,
  task_id UUID REFERENCES tasks(id),
  transaction_type TEXT NOT NULL,
  -- 类型: AUTHORIZE, CAPTURE, REFUND, TOPUP
  amount INTEGER NOT NULL,
  transaction_id TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_ledger_user_id ON credit_ledger(user_id);
CREATE INDEX idx_ledger_task_id ON credit_ledger(task_id);
