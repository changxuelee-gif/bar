<?php
/**
 * 消息查看页面
 * 通过唯一链接访问，展示私密消息内容
 */

// 引入数据库配置
require_once 'db_config.php';

// 获取URL参数
$unique_code = isset($_GET['code']) ? $_GET['code'] : '';

// 验证唯一代码
if (empty($unique_code) || !preg_match('/^[a-f0-9]{32}$/', $unique_code)) {
    $error = "无效的链接格式";
} else {
    // 从数据库获取消息
    $conn = connect_db();
    $stmt = $conn->prepare("SELECT message, expires_at, is_viewed FROM messages WHERE unique_code = ?");
    $stmt->bind_param("s", $unique_code);
    $stmt->execute();
    $stmt->store_result();
    
    if ($stmt->num_rows === 0) {
        $error = "消息不存在或已被删除";
    } else {
        $stmt->bind_result($message, $expires_at, $is_viewed);
        $stmt->fetch();
        
        // 检查消息是否已被查看
        if ($is_viewed) {
            $error = "此消息已被查看并销毁";
        } else {
            // 检查消息是否已过期
            if (time() > strtotime($expires_at)) {
                $error = "此消息已过期";
            } else {
                // 标记消息为已查看
                $update_stmt = $conn->prepare("UPDATE messages SET is_viewed = TRUE WHERE unique_code = ?");
                $update_stmt->bind_param("s", $unique_code);
                $update_stmt->execute();
                $update_stmt->close();
                
                // 消息有效，准备显示
                $message_content = htmlspecialchars($message);
                $expires_at_formatted = date('Y年m月d日 H:i:s', strtotime($expires_at));
            }
        }
    }
    
    $stmt->close();
    $conn->close();
}
?>

<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>查看私密消息</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <header>
            <div class="logo">
                <i class="fas fa-lock"></i>
                <h1>私密消息</h1>
            </div>
        </header>
        
        <main>
            <div class="card">
                <?php if (isset($error)): ?>
                    <div class="error-message">
                        <i class="fas fa-exclamation-triangle"></i>
                        <p><?php echo $error; ?></p>
                    </div>
                    <div class="message-actions">
                        <a href="index.html" class="btn btn-primary">
                            <i class="fas fa-arrow-left"></i> 返回创建新消息
                        </a>
                    </div>
                <?php else: ?>
                    <div class="message-header">
                        <h2>您的私密消息</h2>
                        <span class="expiry-info">过期时间：<?php echo $expires_at_formatted; ?></span>
                    </div>
                    <div class="message-content">
                        <p><?php echo nl2br($message_content); ?></p>
                    </div>
                    <div class="message-warning">
                        <i class="fas fa-info-circle"></i>
                        <p>此消息已被标记为已查看，将在系统清理时删除。请记住内容后关闭此页面。</p>
                    </div>
                    <div class="message-actions">
                        <button id="destroy-btn" class="btn btn-danger">
                            <i class="fas fa-trash"></i> 立即销毁
                        </button>
                        <a href="index.html" class="btn btn-secondary">
                            <i class="fas fa-plus"></i> 创建新消息
                        </a>
                    </div>
                <?php endif; ?>
            </div>
        </main>
        
        <footer>
            <p>&copy; 2024 私密消息系统. 保护您的隐私.</p>
        </footer>
    </div>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/js/all.min.js"></script>
    <script>
        // 立即销毁按钮事件
        document.getElementById('destroy-btn')?.addEventListener('click', function() {
            if (confirm('确定要立即销毁此消息吗？')) {
                // 发送请求到服务器销毁消息
                fetch('destroy_message.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: 'code=<?php echo $unique_code; ?>'
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        alert('消息已成功销毁');
                        window.location.href = 'index.html';
                    } else {
                        alert('销毁失败: ' + data.error);
                    }
                })
                .catch(error => {
                    alert('销毁失败: ' + error.message);
                });
            }
        });
    </script>
</body>
</html>