# 🚀 NoteWise 部署指南

## 方案一：Netlify 拖拽部署（最简单，2 分钟）

1. 打开浏览器，访问 https://app.netlify.com/drop
2. 把本地的 `dist` 文件夹直接拖拽到页面中
3. 等待上传完成，Netlify 会自动分配一个网址
4. 完成！✅

> 本地 dist 文件夹路径：`/Users/zhezhongkaka/WorkBuddy/20260428201256/notewise-app/dist`

---

## 方案二：Vercel 部署（推荐长期使用）

### 前置准备：注册 Vercel 账号
1. 打开 https://vercel.com/signup
2. 用 GitHub / GitLab / 邮箱注册（推荐 GitHub）
3. 注册完成后登录

### 方法 A：通过网页部署（推荐）
1. 打开 https://vercel.com/new
2. 把 `notewise-app` 文件夹推到 GitHub 仓库
3. 在 Vercel 页面导入该仓库
4. 框架选择 **Other**，其他保持默认
5. 点击 Deploy，等待完成
6. 完成！✅

### 方法 B：命令行部署
```bash
cd /Users/zhezhongkaka/WorkBuddy/20260428201256/notewise-app

# 安装 Vercel CLI
npm install -g vercel

# 登录（会自动打开浏览器）
vercel login

# 部署
vercel deploy --prod
```

---

## 方案三：GitHub Pages（免费）

```bash
cd /Users/zhezhongkaka/WorkBuddy/20260428201256/notewise-app

# 1. 创建 GitHub 仓库
# 2. 推送代码
git init
git add .
git commit -m "NoteWise v1.0"
git remote add origin https://github.com/你的用户名/notewise-app.git
git push -u origin main

# 3. 在仓库 Settings → Pages 中启用
# Source: Deploy from branch → main → / (root) → Save
```

---

## 📝 注意事项

- 当前数据存储在 **localStorage** 中，不同设备/浏览器的数据不互通
- 如需跨设备同步，后续需要接入后端数据库（如 Supabase、Firebase）
- 建议先用 Netlify 拖拽方案快速上线体验
