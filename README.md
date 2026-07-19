# 🎂 生日庆祝网站

一个精美的生日庆祝网站，包含照片墙、许愿墙、生日蛋糕、祝福留言等功能。

## ✨ 功能特性

- 📷 **照片墙** - 上传和浏览生日照片，支持删除功能
- ⭐ **许愿墙** - 写下你的愿望，支持编辑和删除
- 🎂 **生日蛋糕** - 可交互的蜡烛，吹蜡烛许愿
- 💬 **祝福留言** - 留下生日祝福，支持删除
- 🎴 **贺卡制作** - 多种精美模板，生成个性化贺卡
- 📅 **生日倒计时** - 显示距离生日的倒计时

## 🎨 贺卡模板

- 🎈 气球主题
- 🎂 蛋糕主题
- ⭐ 星空主题
- 🌸 鲜花主题
- 🐶 线条小狗
- 🎤 薛之谦周边
- 🌟 黄子弘凡周边
- 🎹 陶喆周边

## 🚀 快速开始

### 本地运行

```bash
# 方法一：直接打开
# 双击 index.html 文件即可

# 方法二：使用本地服务器
python -m http.server 8000
# 然后访问 http://localhost:8000
```

### GitHub Pages 部署

1. 点击右上角的 "Fork" 按钮
2. 在你的仓库中，点击 "Settings" → "Pages"
3. 在 "Source" 下拉菜单中选择 "main" 分支
4. 点击 "Save"，等待几分钟后页面会自动部署
5. 访问 `https://你的用户名.github.io/birthday`

## 📁 项目结构

```
birthday/
├── index.html    # 主页面
├── styles.css    # 样式文件
├── script.js     # 功能脚本
├── .gitignore    # Git 忽略文件
└── README.md     # 项目说明
```

## 🛠️ 技术栈

- HTML5
- CSS3
- JavaScript
- LocalStorage (数据持久化)

## 📝 自定义

修改 `script.js` 中的生日日期：

```javascript
const birthdayDate = new Date('2026-09-10T00:00:00').getTime();
```

## 📄 许可证

MIT License