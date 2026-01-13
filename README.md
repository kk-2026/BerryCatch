# Berry Catch - 增强版游戏

一个完整的《Berry Catch》增强版游戏，包含所有功能模块。

## 项目结构

```
BerryCatch2/
├── index.html          # 主HTML文件
├── style.css           # 样式文件
├── script.js           # 游戏逻辑
├── images/             # 图片资源
│   ├── background.jpg  # 游戏背景
│   ├── character.png   # 角色图片
│   ├── berry.png       # 浆果图片
│   └── pinecone.png    # 松果图片
└── sounds/             # 音效资源
    ├── collect.mp3     # 收集音效
    └── hit.mp3         # 碰撞音效
```

## 功能特性

### 模块1：基础游戏
- ✅ 1280x720 Canvas游戏画面
- ✅ 背景图片支持
- ✅ 键盘控制（← → 键）
- ✅ 浆果和松果下落系统
- ✅ 碰撞检测
- ✅ 分数和生命系统
- ✅ 游戏结束和重新开始

### 模块2：随机速度系统
- ✅ 浆果两种速度（慢速70%，快速30%）
- ✅ 松果两种速度（慢速70%，快速30%）
- ✅ 快速物品视觉标记（⚡和⚠️）
- ✅ 特殊效果反馈

### 模块3：奖励惩罚系统
- ✅ 连击系统（连续3个浆果进入Combo Mode）
- ✅ 眩晕状态（30秒内2个松果）
- ✅ 金色浆果特殊奖励（5%概率）
- ✅ 视觉和音效反馈

### 模块4：难度递增系统
- ✅ 每10个浆果提升一级
- ✅ 5个难度等级
- ✅ 速度递增和松果追踪效果

### 模块5：完整游戏流程
- ✅ 加载界面
- ✅ 开始界面
- ✅ 游戏主界面
- ✅ 游戏结束界面
- ✅ 响应式设计（移动端支持）

### 模块6：技术实现
- ✅ Canvas渲染
- ✅ 资源预加载
- ✅ 60FPS游戏循环
- ✅ 调试模式（按D键）
- ✅ 暂停功能（按P键）
- ✅ 本地存储最高分

### 模块7：性能优化
- ✅ 对象池管理
- ✅ 最大物品数量限制（15个）
- ✅ 碰撞检测优化

### 模块8：新手引导
- ✅ 游戏说明界面
- ✅ 操作提示

## 操作说明

### 键盘控制
- **← →** 或 **A D**：左右移动角色
- **P**：暂停/继续游戏
- **D**：开启/关闭调试模式

### 移动端控制
- 屏幕底部的 **←** 和 **→** 按钮控制移动

## 游戏规则

1. **收集浆果**：获得1分（连击模式下2分）
2. **避开松果**：碰到会减少1点生命
3. **连击模式**：连续收集3个浆果进入连击模式，持续5秒，分数翻倍
4. **眩晕状态**：30秒内碰到2个松果进入眩晕状态，移动速度减半
5. **金色浆果**：5%概率出现，收集获得5分并清除所有松果
6. **难度递增**：每收集10个浆果提升一级，速度增加，松果更危险

## 部署到GitHub和Netlify

### 1. 部署到GitHub

```bash
# 初始化Git仓库
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: Berry Catch game"

# 在GitHub上创建新仓库，然后推送
git remote add origin https://github.com/yourusername/BerryCatch2.git
git branch -M main
git push -u origin main
```

### 2. 部署到Netlify

#### 方法1：通过Netlify网站
1. 访问 [Netlify](https://www.netlify.com/)
2. 登录你的账户
3. 点击 "Add new site" → "Import an existing project"
4. 连接你的GitHub仓库
5. 设置构建选项：
   - Build command: 留空（静态网站）
   - Publish directory: `/` (根目录)
6. 点击 "Deploy site"

#### 方法2：通过Netlify CLI
```bash
# 安装Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 部署
netlify deploy --prod
```

### 3. 注意事项

- 确保所有资源文件路径使用相对路径（已正确配置）
- 音效文件需要浏览器支持自动播放（某些浏览器可能需要用户交互）
- 移动端访问时，确保触摸控制正常工作

## 浏览器兼容性

- Chrome/Edge: ✅ 完全支持
- Firefox: ✅ 完全支持
- Safari: ✅ 完全支持
- 移动浏览器: ✅ 支持（触摸控制）

## 技术栈

- HTML5 Canvas
- CSS3 (动画、滤镜效果)
- Vanilla JavaScript (ES6+)
- Web Audio API

## 许可证

MIT License
