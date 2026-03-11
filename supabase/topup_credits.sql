-- Supabase RPC: 充值积分（幂等）
CREATE OR REPLACE FUNCTION topup_credits(
  p_user_id UUID,
  p_amount INTEGER,
  p_transaction_id TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result JSON;
BEGIN
  -- 幂等检查：防止 PayPal 重复发送 Webhook
  IF EXISTS (
    SELECT 1 FROM credit_ledger 
    WHERE transaction_id = p_transaction_id
  ) THEN
    RETURN json_build_object(
      'status', 'duplicate', 
      'message', 'Transaction already processed'
    );
  END IF;

  -- 更新用户余额
  UPDATE users 
  SET available_credits = available_credits + p_amount,
      updated_at = NOW()
  WHERE id = p_user_id;

  -- 写入流水账
  INSERT INTO credit_ledger (
    user_id, 
    transaction_type, 
    amount, 
    transaction_id,
    created_at
  ) VALUES (
    p_user_id, 
    'TOPUP', 
    p_amount, 
    p_transaction_id,
    NOW()
  );

  RETURN json_build_object(
    'status', 'success', 
    'credits', p_amount,
    'user_id', p_user_id
  );
END;
$$;

-- 为 transaction_id 创建唯一索引，确保幂等性
CREATE UNIQUE INDEX IF NOT EXISTS idx_ledger_transaction_id 
ON credit_ledger(transaction_id) 
WHERE transaction_id IS NOT NULL;

