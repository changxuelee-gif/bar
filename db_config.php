<?php
/**
 * 数据库配置文件
 * 请根据实际情况修改数据库连接信息
 */

// 数据库连接信息
define('DB_HOST', '10.0.1.93:3306');      // 数据库主机地址
define('DB_USER', 'renbencmpp');           // 数据库用户名
define('DB_PASSWORD', 'From2020!!!');           // 数据库密码
define('DB_NAME', 'bar'); // 数据库名称

/**
 * 连接数据库
 * @return mysqli 数据库连接对象
 */
function connect_db() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_NAME);
    
    // 检查连接是否成功
    if ($conn->connect_error) {
        die("数据库连接失败: " . $conn->connect_error);
    }
    
    // 设置字符集为UTF-8
    $conn->set_charset("utf8mb4");
    
    return $conn;
}

/**
 * 初始化数据库表
 * 如果messages表不存在，则创建
 */
function init_database() {
    $conn = connect_db();
    
    // 创建messages表的SQL语句
    $sql = "CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        message TEXT NOT NULL,
        unique_code VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL,
        is_viewed BOOLEAN DEFAULT FALSE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    if (!$conn->query($sql)) {
        die("创建表失败: " . $conn->error);
    }
    
    // 创建索引以提高查询性能
    $index_sql = "CREATE INDEX IF NOT EXISTS idx_unique_code ON messages(unique_code)";
    $conn->query($index_sql);
    
    $index_sql = "CREATE INDEX IF NOT EXISTS idx_expires_at ON messages(expires_at)";
    $conn->query($index_sql);
    
    $conn->close();
}

/**
 * 清理过期消息
 * 删除所有已过期或已查看的消息
 */
function cleanup_messages() {
    $conn = connect_db();
    
    // 删除已过期的消息
    $sql = "DELETE FROM messages WHERE expires_at < NOW() OR is_viewed = TRUE";
    $conn->query($sql);
    
    $conn->close();
}

// 初始化数据库
init_database();

// 清理过期消息
cleanup_messages();