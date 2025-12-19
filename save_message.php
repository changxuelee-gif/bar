<?php
/**
 * 消息存储处理脚本
 * 用于接收前端发送的消息内容，生成唯一链接并存储到数据库
 */

// 引入数据库配置
require_once 'db_config.php';

// 设置响应头为JSON格式
header('Content-Type: application/json');

// 检查请求方法
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => '方法不允许']);
    exit;
}

// 获取POST数据
$message = isset($_POST['message']) ? trim($_POST['message']) : '';
$expiry_time = isset($_POST['expiry_time']) ? $_POST['expiry_time'] : '1';

// 验证输入
if (empty($message)) {
    http_response_code(400);
    echo json_encode(['error' => '消息内容不能为空']);
    exit;
}

if (strlen($message) > 1000) {
    http_response_code(400);
    echo json_encode(['error' => '消息内容不能超过1000个字符']);
    exit;
}

// 验证过期时间选项
$valid_expiry_times = ['1', '24', '168']; // 1小时、1天、7天
if (!in_array($expiry_time, $valid_expiry_times)) {
    $expiry_time = '1'; // 默认1小时
}

// 生成唯一代码
function generate_unique_code() {
    $conn = connect_db();
    
    do {
        // 生成随机字符串
        $unique_code = bin2hex(random_bytes(16));
        
        // 检查是否已存在
        $stmt = $conn->prepare("SELECT id FROM messages WHERE unique_code = ?");
        $stmt->bind_param("s", $unique_code);
        $stmt->execute();
        $stmt->store_result();
        
        $exists = $stmt->num_rows > 0;
        $stmt->close();
        
    } while ($exists);
    
    $conn->close();
    return $unique_code;
}

// 生成唯一代码
$unique_code = generate_unique_code();

// 计算过期时间
$expires_at = date('Y-m-d H:i:s', strtotime("+$expiry_time hours"));

// 存储消息到数据库
$conn = connect_db();
$stmt = $conn->prepare("INSERT INTO messages (message, unique_code, expires_at) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $message, $unique_code, $expires_at);

if ($stmt->execute()) {
    // 生成访问链接
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http';
    $domain = $_SERVER['HTTP_HOST'];
    $view_link = "$protocol://$domain" . dirname($_SERVER['PHP_SELF']) . "/view_message.php?code=$unique_code";
    
    // 返回成功响应
    echo json_encode([
        'success' => true,
        'message' => '消息保存成功',
        'link' => $view_link,
        'expires_at' => $expires_at
    ]);
} else {
    // 返回错误响应
    http_response_code(500);
    echo json_encode(['error' => '消息保存失败: ' . $stmt->error]);
}

$stmt->close();
$conn->close();