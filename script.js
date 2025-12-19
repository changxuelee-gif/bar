// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    try {
        // 显示加载动画
        const loader = document.getElementById('loader');
        const app = document.querySelector('.app');
        
        // 模拟加载延迟
        setTimeout(() => {
            if (loader) loader.classList.add('hidden');
            if (app) app.classList.remove('hidden');
        }, 1000);

        // 获取DOM元素
        const messageInput = document.getElementById('message-input');
        const charCount = document.getElementById('char-count');
        const generateLinkBtn = document.getElementById('generate-link-btn');
        const linkContainer = document.getElementById('link-container');
        const generatedLink = document.getElementById('generated-link');
        const copyLinkBtn = document.getElementById('copy-link-btn');
        const newMessageBtn = document.getElementById('new-message-btn');
        const expiryTime = document.getElementById('expiry-time');
        const expiryTimeDisplay = document.getElementById('link-expiry-time');
        const shareLinkBtn = document.getElementById('share-link-btn');
        const shareOptions = document.getElementById('share-options');
        const shareButtons = document.querySelectorAll('.share-btn');
        const shareModal = document.getElementById('share-modal');
        const sharePlatform = document.getElementById('share-platform');
        const shareQrCode = document.getElementById('share-qr-code');
        const qrCodeImg = document.getElementById('qr-code-img');
        const shareLinkContainer = document.getElementById('share-link-container');
        const shareLinkInput = document.getElementById('share-link-input');
        const copyShareLinkBtn = document.getElementById('copy-share-link');
        const closeModal = document.querySelector('.modal .close');
        
        // 新功能元素
        const encryptOption = document.getElementById('encrypt-option');
        const saveDraftBtn = document.getElementById('save-draft-btn');
        const viewDraftsLink = document.getElementById('view-drafts-link');
        const backToCreateBtn = document.getElementById('back-to-create');
        const draftsSection = document.getElementById('drafts-section');
        const createMessageSection = document.getElementById('create-message');
        const draftsList = document.getElementById('drafts-list');
        const themeToggle = document.getElementById('theme-toggle');
        const toggleInstructionsBtn = document.querySelector('.toggle-instructions');
        const instructionsContent = document.querySelector('.instructions-content');

        // 字符计数
        if (messageInput) {
            messageInput.addEventListener('input', function() {
                try {
                    const count = this.value.length;
                    if (charCount) {
                        charCount.textContent = count;
                        
                        // 根据字符数改变颜色
                        if (count > 900) {
                            charCount.style.color = '#d63031';
                        } else if (count > 700) {
                            charCount.style.color = '#fdcb6e';
                        } else {
                            charCount.style.color = '';
                        }
                    }
                } catch (error) {
                    console.error('字符计数错误:', error);
                }
            });
        }

        // 生成链接
        if (generateLinkBtn) {
            generateLinkBtn.addEventListener('click', function() {
                try {
                    let message = '';
                    let expiry = '3600'; // 默认1小时
                    let isEncrypted = false;
                    
                    if (messageInput) {
                        message = messageInput.value.trim();
                    }
                    
                    if (expiryTime) {
                        expiry = expiryTime.value;
                    }
                    
                    if (encryptOption) {
                        isEncrypted = encryptOption.checked;
                    }
                    
                    if (!message) {
                        showNotification('请输入消息内容', 'error');
                        return;
                    }

                    // 如果选择加密，对消息进行简单加密
                    if (isEncrypted) {
                        message = encryptMessage(message);
                    }

                    // 显示加载状态
                    generateLinkBtn.disabled = true;
                    generateLinkBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 生成中...';

                    // 发送AJAX请求保存消息
                    fetch('save_message.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        body: `message=${encodeURIComponent(message)}&expiry_time=${expiry}&is_encrypted=${isEncrypted ? 1 : 0}`
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            // 显示生成的链接
                            if (generatedLink) {
                                generatedLink.value = data.link;
                            }
                            
                            // 更新过期时间显示
                            const expiryText = {
                                '60': '60秒',
                                '300': '5分钟',
                                '1800': '30分钟',
                                '3600': '1小时',
                                '24': '24小时',
                                '168': '7天'
                            };
                            if (expiryTimeDisplay) {
                                expiryTimeDisplay.textContent = expiryText[expiry] || '1小时';
                            }
                            
                            // 显示链接容器
                            if (linkContainer) {
                                linkContainer.classList.remove('hidden');
                                if (generateLinkBtn.parentElement && generateLinkBtn.parentElement.parentElement) {
                                    generateLinkBtn.parentElement.parentElement.classList.add('hidden');
                                }
                                
                                // 滚动到链接容器
                                linkContainer.scrollIntoView({ behavior: 'smooth' });
                            }
                            
                            showNotification('链接生成成功！', 'success');
                        } else {
                            showNotification('生成链接失败: ' + data.error, 'error');
                        }
                    })
                    .catch(error => {
                        showNotification('生成链接失败: ' + error.message, 'error');
                    })
                    .finally(() => {
                        // 恢复按钮状态
                        generateLinkBtn.disabled = false;
                        generateLinkBtn.innerHTML = '<i class="fas fa-link"></i> 生成链接';
                    });
                } catch (error) {
                    console.error('生成链接错误:', error);
                    showNotification('生成链接时发生错误', 'error');
                    if (generateLinkBtn) {
                        generateLinkBtn.disabled = false;
                        generateLinkBtn.innerHTML = '<i class="fas fa-link"></i> 生成链接';
                    }
                }
            });
        }

        // 复制链接
        if (copyLinkBtn) {
            copyLinkBtn.addEventListener('click', function() {
                try {
                    if (generatedLink) {
                        generatedLink.select();
                        document.execCommand('copy');
                        
                        // 复制成功反馈
                        const originalText = this.innerHTML;
                        this.innerHTML = '<i class="fas fa-check"></i> 已复制';
                        this.classList.add('btn-success');
                        
                        setTimeout(() => {
                            this.innerHTML = originalText;
                            this.classList.remove('btn-success');
                        }, 2000);
                        
                        showNotification('链接已复制到剪贴板', 'success');
                    }
                } catch (error) {
                    console.error('复制链接错误:', error);
                    showNotification('复制失败，请手动复制', 'error');
                }
            });
        }

        // 创建新消息
        if (newMessageBtn) {
            newMessageBtn.addEventListener('click', function() {
                try {
                    resetForm();
                } catch (error) {
                    console.error('重置表单错误:', error);
                }
            });
        }

        // 分享链接
        if (shareLinkBtn) {
            shareLinkBtn.addEventListener('click', function() {
                try {
                    if (shareOptions) {
                        shareOptions.classList.toggle('hidden');
                    }
                } catch (error) {
                    console.error('分享选项错误:', error);
                }
            });
        }

        // 分享按钮点击事件
        if (shareButtons && shareButtons.length > 0) {
            shareButtons.forEach(button => {
                if (button) {
                    button.addEventListener('click', function() {
                        try {
                            const platform = this.dataset?.platform;
                            let link = '';
                            
                            if (generatedLink) {
                                link = generatedLink.value;
                            }
                            
                            if (platform && link) {
                                openShareModal(platform, link);
                            }
                        } catch (error) {
                            console.error('分享按钮错误:', error);
                            showNotification('分享失败', 'error');
                        }
                    });
                }
            });
        }

        // 关闭分享弹窗
        if (closeModal) {
            closeModal.addEventListener('click', function() {
                try {
                    if (shareModal) {
                        shareModal.classList.add('hidden');
                    }
                } catch (error) {
                    console.error('关闭弹窗错误:', error);
                }
            });
        }

        // 点击弹窗外部关闭
        window.addEventListener('click', function(e) {
            try {
                if (e.target === shareModal && shareModal) {
                    shareModal.classList.add('hidden');
                }
            } catch (error) {
                console.error('点击外部关闭错误:', error);
            }
        });

        // 复制分享链接
        if (copyShareLinkBtn) {
            copyShareLinkBtn.addEventListener('click', function() {
                try {
                    if (shareLinkInput) {
                        shareLinkInput.select();
                        document.execCommand('copy');
                        
                        showNotification('分享链接已复制', 'success');
                    }
                } catch (error) {
                    console.error('复制分享链接错误:', error);
                    showNotification('复制失败，请手动复制', 'error');
                }
            });
        }

        // 打开分享弹窗
        function openShareModal(platform, link) {
            try {
                if (sharePlatform) {
                    sharePlatform.textContent = getPlatformName(platform);
                }
                
                if (shareModal) {
                    shareModal.classList.remove('hidden');
                }
                
                // 根据平台显示不同的分享方式
                if (platform === 'wechat' || platform === 'qq') {
                    if (shareQrCode) {
                        shareQrCode.classList.remove('hidden');
                    }
                    if (shareLinkContainer) {
                        shareLinkContainer.classList.add('hidden');
                    }
                    
                    // 生成二维码
                    if (qrCodeImg) {
                        qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(link)}`;
                    }
                } else if (platform === 'email') {
                    if (shareQrCode) {
                        shareQrCode.classList.add('hidden');
                    }
                    if (shareLinkContainer) {
                        shareLinkContainer.classList.remove('hidden');
                    }
                    if (shareLinkInput) {
                        shareLinkInput.value = `mailto:?subject=私密消息&body=我给你发送了一条私密消息，请点击链接查看：${link}`;
                    }
                } else {
                    if (shareQrCode) {
                        shareQrCode.classList.add('hidden');
                    }
                    if (shareLinkContainer) {
                        shareLinkContainer.classList.remove('hidden');
                    }
                    if (shareLinkInput) {
                        shareLinkInput.value = link;
                    }
                }
            } catch (error) {
                console.error('打开分享弹窗错误:', error);
                showNotification('打开分享弹窗失败', 'error');
            }
        }

        // 获取平台名称
        function getPlatformName(platform) {
            try {
                const names = {
                    'wechat': '微信',
                    'weibo': '微博',
                    'qq': 'QQ',
                    'email': '邮件'
                };
                return names[platform] || platform;
            } catch (error) {
                console.error('获取平台名称错误:', error);
                return platform || '未知平台';
            }
        }

        // 重置表单
        function resetForm() {
            try {
                if (messageInput) {
                    messageInput.value = '';
                    messageInput.disabled = false;
                    messageInput.focus();
                }
                
                if (charCount) {
                    charCount.textContent = '0';
                }
                
                if (expiryTime) {
                    expiryTime.value = '3600'; // 默认1小时
                }
                
                if (encryptOption) {
                    encryptOption.checked = false;
                }
                
                if (linkContainer) {
                    linkContainer.classList.add('hidden');
                }
                
                if (shareOptions) {
                    shareOptions.classList.add('hidden');
                }
                
                if (generateLinkBtn) {
                    generateLinkBtn.disabled = false;
                    if (generateLinkBtn.parentElement && generateLinkBtn.parentElement.parentElement) {
                        generateLinkBtn.parentElement.parentElement.classList.remove('hidden');
                    }
                }
            } catch (error) {
                console.error('重置表单错误:', error);
            }
        }

        // 显示通知
        function showNotification(message, type = 'info') {
            try {
                const notification = document.getElementById('notification');
                
                if (notification) {
                    // 设置通知内容和类型
                    notification.textContent = message;
                    notification.className = `notification ${type} show`;
                    
                    // 自动隐藏
                    setTimeout(() => {
                        if (notification) {
                            notification.classList.remove('show');
                        }
                    }, 3000);
                } else {
                    // 如果通知元素不存在，使用alert
                    console.warn('通知元素不存在，使用alert:', message);
                    alert(message);
                }
            } catch (error) {
                console.error('显示通知错误:', error);
                // 最终的错误处理
                try {
                    alert(message || '操作成功');
                } catch (e) {
                    console.error('无法显示任何通知:', e);
                }
            }
        }

        // 简单的消息加密函数
        function encryptMessage(message) {
            try {
                // 简单的Base64编码作为示例加密
                return btoa(encodeURIComponent(message));
            } catch (error) {
                console.error('加密消息错误:', error);
                return message; // 加密失败返回原消息
            }
        }

        // 简单的消息解密函数
        function decryptMessage(encryptedMessage) {
            try {
                // 对应的Base64解码
                return decodeURIComponent(atob(encryptedMessage));
            } catch (error) {
                console.error('解密消息错误:', error);
                return encryptedMessage; // 解密失败返回原消息
            }
        }

        // 保存草稿
        if (saveDraftBtn) {
            saveDraftBtn.addEventListener('click', function() {
                try {
                    let message = '';
                    let expiry = '3600';
                    let isEncrypted = false;
                    
                    if (messageInput) {
                        message = messageInput.value.trim();
                    }
                    
                    if (!message) {
                        showNotification('请输入消息内容后再保存草稿', 'error');
                        return;
                    }
                    
                    if (expiryTime) {
                        expiry = expiryTime.value;
                    }
                    
                    if (encryptOption) {
                        isEncrypted = encryptOption.checked;
                    }
                    
                    const draft = {
                        id: Date.now(),
                        message: message,
                        expiry: expiry,
                        isEncrypted: isEncrypted,
                        timestamp: new Date().toISOString()
                    };
                    
                    // 保存到localStorage
                    let drafts = JSON.parse(localStorage.getItem('messageDrafts') || '[]');
                    drafts.unshift(draft); // 添加到开头
                    
                    // 限制草稿数量
                    if (drafts.length > 10) {
                        drafts = drafts.slice(0, 10);
                    }
                    
                    localStorage.setItem('messageDrafts', JSON.stringify(drafts));
                    
                    showNotification('草稿保存成功！', 'success');
                } catch (error) {
                    console.error('保存草稿错误:', error);
                    showNotification('保存草稿失败', 'error');
                }
            });
        }

        // 查看草稿
        if (viewDraftsLink) {
            viewDraftsLink.addEventListener('click', function(e) {
                try {
                    e.preventDefault();
                    showDrafts();
                } catch (error) {
                    console.error('查看草稿错误:', error);
                }
            });
        }

        // 返回创建页面
        if (backToCreateBtn) {
            backToCreateBtn.addEventListener('click', function() {
                try {
                    hideDrafts();
                } catch (error) {
                    console.error('返回创建页面错误:', error);
                }
            });
        }

        // 显示草稿列表
        function showDrafts() {
            try {
                if (draftsSection && createMessageSection) {
                    createMessageSection.classList.add('hidden');
                    draftsSection.classList.remove('hidden');
                    
                    // 加载草稿
                    loadDrafts();
                }
            } catch (error) {
                console.error('显示草稿错误:', error);
            }
        }

        // 隐藏草稿列表
        function hideDrafts() {
            try {
                if (draftsSection && createMessageSection) {
                    draftsSection.classList.add('hidden');
                    createMessageSection.classList.remove('hidden');
                }
            } catch (error) {
                console.error('隐藏草稿错误:', error);
            }
        }

        // 加载草稿
        function loadDrafts() {
            try {
                if (draftsList) {
                    const drafts = JSON.parse(localStorage.getItem('messageDrafts') || '[]');
                    
                    if (drafts.length === 0) {
                        draftsList.innerHTML = '<p class="no-drafts">暂无保存的草稿</p>';
                        return;
                    }
                    
                    draftsList.innerHTML = drafts.map(draft => {
                        const date = new Date(draft.timestamp);
                        const timeString = date.toLocaleString('zh-CN');
                        const preview = draft.message.substring(0, 50) + (draft.message.length > 50 ? '...' : '');
                        const expiryText = {
                            '60': '60秒',
                            '300': '5分钟',
                            '1800': '30分钟',
                            '3600': '1小时'
                        };
                        
                        return `
                            <div class="draft-item" data-id="${draft.id}">
                                <div class="draft-content">
                                    <p class="draft-preview">${preview}</p>
                                    <div class="draft-meta">
                                        <span class="draft-time">${timeString}</span>
                                        <span class="draft-expiry">有效期: ${expiryText[draft.expiry] || '1小时'}</span>
                                        ${draft.isEncrypted ? '<span class="draft-encrypted"><i class="fas fa-lock"></i> 已加密</span>' : ''}
                                    </div>
                                </div>
                                <div class="draft-actions">
                                    <button class="btn btn-sm btn-primary load-draft" data-id="${draft.id}">
                                        <i class="fas fa-edit"></i> 使用
                                    </button>
                                    <button class="btn btn-sm btn-danger delete-draft" data-id="${draft.id}">
                                        <i class="fas fa-trash"></i> 删除
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('');
                    
                    // 添加草稿操作事件
                    addDraftEventListeners();
                }
            } catch (error) {
                console.error('加载草稿错误:', error);
                if (draftsList) {
                    draftsList.innerHTML = '<p class="error">加载草稿失败</p>';
                }
            }
        }

        // 添加草稿事件监听器
        function addDraftEventListeners() {
            try {
                // 加载草稿
                document.querySelectorAll('.load-draft').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const draftId = parseInt(this.dataset.id);
                        loadDraft(draftId);
                    });
                });
                
                // 删除草稿
                document.querySelectorAll('.delete-draft').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const draftId = parseInt(this.dataset.id);
                        deleteDraft(draftId);
                    });
                });
            } catch (error) {
                console.error('添加草稿事件监听器错误:', error);
            }
        }

        // 加载特定草稿
        function loadDraft(draftId) {
            try {
                const drafts = JSON.parse(localStorage.getItem('messageDrafts') || '[]');
                const draft = drafts.find(d => d.id === draftId);
                
                if (draft && messageInput) {
                    messageInput.value = draft.message;
                    if (charCount) {
                        charCount.textContent = draft.message.length;
                    }
                    
                    if (expiryTime) {
                        expiryTime.value = draft.expiry;
                    }
                    
                    if (encryptOption) {
                        encryptOption.checked = draft.isEncrypted;
                    }
                    
                    hideDrafts();
                    showNotification('草稿加载成功', 'success');
                }
            } catch (error) {
                console.error('加载草稿错误:', error);
                showNotification('加载草稿失败', 'error');
            }
        }

        // 删除草稿
        function deleteDraft(draftId) {
            try {
                if (confirm('确定要删除这个草稿吗？')) {
                    let drafts = JSON.parse(localStorage.getItem('messageDrafts') || '[]');
                    drafts = drafts.filter(d => d.id !== draftId);
                    localStorage.setItem('messageDrafts', JSON.stringify(drafts));
                    
                    // 重新加载草稿列表
                    loadDrafts();
                    showNotification('草稿已删除', 'success');
                }
            } catch (error) {
                console.error('删除草稿错误:', error);
                showNotification('删除草稿失败', 'error');
            }
        }

        // 深色模式切换
        if (themeToggle) {
            themeToggle.addEventListener('click', function(e) {
                try {
                    e.preventDefault();
                    toggleDarkMode();
                } catch (error) {
                    console.error('深色模式切换错误:', error);
                }
            });
        }

        // 切换深色模式
        function toggleDarkMode() {
            try {
                const body = document.body;
                const icon = themeToggle.querySelector('i');
                
                body.classList.toggle('dark-mode');
                
                if (body.classList.contains('dark-mode')) {
                    icon.className = 'fas fa-sun';
                    themeToggle.innerHTML = '<i class="fas fa-sun"></i> 浅色模式';
                    localStorage.setItem('darkMode', 'enabled');
                } else {
                    icon.className = 'fas fa-moon';
                    themeToggle.innerHTML = '<i class="fas fa-moon"></i> 深色模式';
                    localStorage.setItem('darkMode', 'disabled');
                }
            } catch (error) {
                console.error('切换深色模式错误:', error);
            }
        }

        // 初始化深色模式
        function initDarkMode() {
            try {
                const darkMode = localStorage.getItem('darkMode');
                const icon = themeToggle?.querySelector('i');
                
                if (darkMode === 'enabled') {
                    document.body.classList.add('dark-mode');
                    if (icon) {
                        icon.className = 'fas fa-sun';
                        if (themeToggle) {
                            themeToggle.innerHTML = '<i class="fas fa-sun"></i> 浅色模式';
                        }
                    }
                }
            } catch (error) {
                console.error('初始化深色模式错误:', error);
            }
        }

        // 切换使用说明
        if (toggleInstructionsBtn) {
            toggleInstructionsBtn.addEventListener('click', function() {
                try {
                    if (instructionsContent) {
                        instructionsContent.classList.toggle('hidden');
                        const icon = this.querySelector('i');
                        if (instructionsContent.classList.contains('hidden')) {
                            icon.className = 'fas fa-chevron-down';
                        } else {
                            icon.className = 'fas fa-chevron-up';
                        }
                    }
                } catch (error) {
                    console.error('切换使用说明错误:', error);
                }
            });
        }

        // 初始化页面
        try {
            if (messageInput) {
                messageInput.focus();
            }
            
            // 初始化深色模式
            initDarkMode();
        } catch (error) {
            console.error('初始化页面错误:', error);
        }
    } catch (error) {
        console.error('脚本初始化错误:', error);
        // 全局错误处理
        try {
            alert('页面加载时发生错误，请刷新页面重试');
        } catch (e) {
            console.error('无法显示错误提示:', e);
        }
    }
});