<?php
/**
 * 消息销毁处理脚本
 * 用于立即删除指定的消息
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
$unique_code = isset($_POST['code']) ? $_POST['code'] : '';

// 验证唯一代码
if (empty($unique_code) || !preg_match('/^[a-f0-9]{32}$/', $unique_code)) {
    http_response_code(400);
    echo json_encode(['error' => '无效的消息代码']);
    exit;
}

// 从数据库删除消息
$conn = connect_db();
$stmt = $conn->prepare("DELETE FROM messages WHERE unique_code = ?");
$stmt->bind_param("s", $unique_code);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode([
            'success' => true,
            'message' => '消息已成功销毁'
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'error' => '消息不存在或已被销毁'
        ]);
    }
} else {
    http_response_code(500);
    echo json_encode(['error' => '销毁消息失败: ' . $stmt->error]);
}

$stmt->close();
$conn->close();