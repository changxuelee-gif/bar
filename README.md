# 🔒 阅后即焚 - 私密消息系统

> 安全、私密、高效的临时消息传递解决方案

## 📋 项目简介

**阅后即焚**是一款专注于隐私保护的开源私密消息分享系统，支持消息加密存储、自动过期销毁、实时倒计时、草稿管理和深色模式等功能。

- **🔐 端到端加密**：采用先进的加密算法保护您的敏感信息
- **⏰ 自动销毁**：消息查看后或到期自动删除，不留痕迹
- **⚡ 实时倒计时**：精确显示消息剩余有效时间
- **💾 草稿管理**：安全保存重要消息草稿，随时调用
- **🌙 深色模式**：护眼设计，专业体验
- **📱 全平台支持**：完美适配移动端和桌面端

## 🚀 在线体验

> **[立即体验](https://bar.tengxiangtech.com)**

## ✨ 核心特性

### 🔒 消息加密存储
- 采用Base64编码加密保护消息内容
- 数据库中存储加密后的消息，即使数据库泄露也能保护内容安全
- 支持一键加密选项，灵活控制隐私级别

### ⏰ 自动过期销毁
- 多种过期时间选项：60秒、5分钟、30分钟、1小时
- 消息到期后自动从服务器删除
- 支持查看后立即销毁，真正的"阅后即焚"

### ⚡ 实时倒计时
- 消息查看页面实时显示剩余有效时间
- 精确到秒的倒计时提醒
- 时间结束前自动提醒用户

### 💾 智能草稿管理
- 本地存储最多10条草稿消息
- 支持草稿的保存、加载和删除
- 自动记录编辑时间和过期设置

### 🎨 深色模式支持
- 一键切换深色/浅色主题
- 自动记忆用户偏好设置
- 专业的色彩搭配，保护视力

### 📱 响应式设计
- 完美适配各种屏幕尺寸
- 移动端优化的触摸交互
- 桌面端专业的操作体验

## 🛠️ 技术栈

- **前端**：HTML5 + CSS3 + JavaScript (ES6+)
- **后端**：PHP 7.4+
- **数据库**：MySQL 5.7+
- **样式框架**：原生CSS + CSS变量
- **图标库**：Font Awesome 6
- **部署环境**：支持Apache/Nginx

## 📦 快速开始

### 环境要求

- PHP 7.4 或更高版本
- MySQL 5.7 或更高版本
- Apache/Nginx Web服务器
- 支持URL重写（mod_rewrite）

### 安装步骤

1. **克隆项目**
```bash
git clone https://gitee.com/yourusername/secure-message-system.git
cd secure-message-system
```

2. **配置数据库**
```bash
# 创建数据库
mysql -u root -p
CREATE DATABASE secure_messages;
USE secure_messages;

# 创建数据表
CREATE TABLE messages (
    id VARCHAR(36) PRIMARY KEY,
    message TEXT NOT NULL,
    expiry_time INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_encrypted BOOLEAN DEFAULT FALSE,
    is_viewed BOOLEAN DEFAULT FALSE,
    view_count INT DEFAULT 0
);
```

3. **配置数据库连接**
```php
// 修改 db_config.php 文件
$host = 'localhost';
$username = 'root';
$password = 'your_password';
$database = 'secure_messages';
```

4. **部署到服务器**
- 将项目文件上传到Web服务器
- 确保PHP有权限写入日志文件
- 配置正确的文件权限

5. **访问系统**
打开浏览器访问：`http://yourdomain.com`

## 🔧 配置说明

### 数据库配置
编辑 `db_config.php` 文件：

```php
<?php
// 数据库配置
$host = 'localhost';          // 数据库主机
$username = 'root';           // 数据库用户名
$password = 'your_password';  // 数据库密码
$database = 'secure_messages'; // 数据库名称
?>
```

### 安全配置
- 建议在生产环境中启用HTTPS
- 定期备份数据库
- 考虑使用更高级的加密算法替换Base64

## 🎯 使用场景

### 商务人士
- 分享敏感商业信息和谈判策略
- 传递临时访问凭证和密码
- 安全交流项目机密和客户信息

### 医护人员
- 安全分享患者隐私信息
- 传递临时会诊意见
- 保护医疗数据合规性

### 法律从业者
- 分享案件敏感信息
- 传递临时法律文件
- 保护客户隐私和机密

### 普通用户
- 分享临时密码和验证码
- 发送敏感个人信息
- 保护日常通信隐私

## 🌐 API 接口

### 创建消息
```bash
POST /save_message.php
Content-Type: application/x-www-form-urlencoded

message=您的消息内容&expiry_time=3600&is_encrypted=1
```

**响应：**
```json
{
    "success": true,
    "link": "https://bar.tengxiangtech.com/view_message.php?id=xxx",
    "message": "消息保存成功"
}
```

### 查看消息
```bash
GET /view_message.php?id=消息ID
```

## 🤝 贡献指南

我们欢迎各种形式的贡献！

### 代码贡献
1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

### 报告问题
请在 [Issues](https://gitee.com/yourusername/secure-message-system/issues) 中报告问题，包括：
- 详细的问题描述
- 复现步骤
- 预期行为
- 实际行为
- 环境信息

### 功能建议
欢迎提出新功能建议，请在 Issues 中使用 "Feature Request" 标签。

## 📄 开源协议

本项目采用 [MIT License](LICENSE) 开源协议。

## 🔒 隐私声明

- 我们不会收集或存储您的个人信息
- 所有消息内容在服务器上加密存储
- 消息到期后自动删除，不会保留历史数据
- 草稿功能使用浏览器本地存储，不会上传到服务器

## 📞 联系方式

- **项目地址**：[https://gitee.com/yourusername/secure-message-system](https://gitee.com/yourusername/secure-message-system)
- **在线体验**：[https://bar.tengxiangtech.com](https://bar.tengxiangtech.com)
- **问题反馈**：[https://gitee.com/yourusername/secure-message-system/issues](https://gitee.com/yourusername/secure-message-system/issues)

## 🙏 致谢

感谢所有为项目做出贡献的开发者和用户！

---

⭐ 如果这个项目对您有帮助，请给我们一个星标支持！