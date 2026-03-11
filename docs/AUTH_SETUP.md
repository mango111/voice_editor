# Supabase Auth 配置指南

## 1. 在 Supabase Dashboard 配置

### 启用 Google OAuth
1. 进入 Supabase Dashboard
2. 选择项目 → Authentication → Providers
3. 启用 Google Provider
4. 配置 Google OAuth 凭证：
   - Client ID: 从 Google Cloud Console 获取
   - Client Secret: 从 Google Cloud Console 获取

### 配置回调 URL
- 开发环境: `http://localhost:3000/auth/callback`
- 生产环境: `https://yourdomain.com/auth/callback`

## 2. Google Cloud Console 配置

1. 创建 OAuth 2.0 客户端 ID
2. 授权重定向 URI:
   - `https://your-project.supabase.co/auth/v1/callback`
3. 获取 Client ID 和 Secret

## 3. 环境变量

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```
