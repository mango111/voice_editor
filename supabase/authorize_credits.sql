-- 预扣费 RPC
CREATE OR REPLACE FUNCTION authorize_credits(
  p_user_id UUID,
  p_task_id UUID,
  p_amount INTEGER
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current_credits INTEGER;
BEGIN
  -- 乐观锁：检查并扣减余额
  UPDATE users 
  SET available_credits = available_credits - p_amount
  WHERE id = p_user_id 
    AND available_credits >= p_amount
  RETURNING available_credits INTO v_current_credits;
  
  -- 余额不足
  IF NOT FOUND THEN
    RETURN json_build_object('status', 'insufficient', 'message', 'Insufficient credits');
  END IF;
  
  -- 写入流水
  INSERT INTO credit_ledger (user_id, task_id, transaction_type, amount)
  VALUES (p_user_id, p_task_id, 'AUTHORIZE', -p_amount);
  
  -- 更新任务状态
  UPDATE tasks SET status = 'PROCESSING' WHERE id = p_task_id;
  
  RETURN json_build_object('status', 'success', 'remaining', v_current_credits);
END;
$$;
