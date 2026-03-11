-- 核销和退款 RPC
CREATE OR REPLACE FUNCTION capture_credits(
  p_task_id UUID,
  p_true_duration FLOAT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_task RECORD;
  v_authorized INTEGER;
  v_actual INTEGER;
  v_refund INTEGER;
BEGIN
  -- 获取任务信息
  SELECT user_id, duration INTO v_task FROM tasks WHERE id = p_task_id;
  
  -- 计算金额
  v_authorized := CEIL(v_task.duration);
  v_actual := CEIL(p_true_duration);
  v_refund := v_authorized - v_actual;
  
  -- 写入核销流水
  INSERT INTO credit_ledger (user_id, task_id, transaction_type, amount)
  VALUES (v_task.user_id, p_task_id, 'CAPTURE', -v_actual);
  
  -- 如果有退款
  IF v_refund > 0 THEN
    UPDATE users SET available_credits = available_credits + v_refund WHERE id = v_task.user_id;
    INSERT INTO credit_ledger (user_id, task_id, transaction_type, amount)
    VALUES (v_task.user_id, p_task_id, 'REFUND', v_refund);
  END IF;
  
  RETURN json_build_object('status', 'success', 'refund', v_refund);
END;
$$;
