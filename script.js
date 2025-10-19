// 全局变量
let registeredPrograms = JSON.parse(localStorage.getItem('registeredPrograms')) || [];

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// 初始化应用
function initializeApp() {
    setupFormValidation();
    setupFormSubmission();
    displayRegisteredPrograms();
    setupModalEvents();
}

// 设置表单验证
function setupFormValidation() {
    const form = document.getElementById('registrationForm');
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearError);
    });
}

// 验证单个字段
function validateField(event) {
    const field = event.target;
    const fieldGroup = field.closest('.form-group');
    const fieldName = field.name;
    const fieldValue = field.value.trim();
    
    // 清除之前的错误状态
    clearFieldError(fieldGroup);
    
    // 验证规则
    let isValid = true;
    let errorMessage = '';
    
    if (field.hasAttribute('required') && !fieldValue) {
        isValid = false;
        errorMessage = '此字段为必填项';
    } else if (fieldName === 'contactPhone' && fieldValue) {
        if (!/^1[3-9]\d{9}$/.test(fieldValue)) {
            isValid = false;
            errorMessage = '请输入正确的手机号码';
        }
    } else if (fieldName === 'contactEmail' && fieldValue) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fieldValue)) {
            isValid = false;
            errorMessage = '请输入正确的邮箱地址';
        }
    } else if (fieldName === 'duration' && fieldValue) {
        const duration = parseInt(fieldValue);
        if (duration < 1 || duration > 15) {
            isValid = false;
            errorMessage = '节目时长应在1-15分钟之间';
        }
    } else if (fieldName === 'participantCount' && fieldValue) {
        const count = parseInt(fieldValue);
        if (count < 1) {
            isValid = false;
            errorMessage = '参演人数至少为1人';
        }
    }
    
    if (!isValid) {
        showFieldError(fieldGroup, errorMessage);
    } else {
        showFieldSuccess(fieldGroup);
    }
    
    return isValid;
}

// 显示字段错误
function showFieldError(fieldGroup, message) {
    fieldGroup.classList.add('error');
    fieldGroup.classList.remove('success');
    
    let errorElement = fieldGroup.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        fieldGroup.appendChild(errorElement);
    }
    errorElement.textContent = message;
}

// 显示字段成功
function showFieldSuccess(fieldGroup) {
    fieldGroup.classList.add('success');
    fieldGroup.classList.remove('error');
}

// 清除字段错误
function clearFieldError(fieldGroup) {
    fieldGroup.classList.remove('error', 'success');
    const errorElement = fieldGroup.querySelector('.error-message');
    if (errorElement) {
        errorElement.remove();
    }
}

// 清除错误状态（输入时）
function clearError(event) {
    const fieldGroup = event.target.closest('.form-group');
    if (fieldGroup.classList.contains('error')) {
        clearFieldError(fieldGroup);
    }
}

// 设置表单提交
function setupFormSubmission() {
    const form = document.getElementById('registrationForm');
    form.addEventListener('submit', handleFormSubmit);
}

// 处理表单提交
function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // 验证所有必填字段
    if (!validateForm(form)) {
        showNotification('请检查并填写所有必填字段', 'error');
        return;
    }
    
    // 检查节目名称是否重复
    const programName = formData.get('programName');
    if (isProgramNameDuplicate(programName)) {
        showNotification('该节目名称已存在，请使用其他名称', 'error');
        return;
    }
    
    // 收集表单数据
    const programData = collectFormData(formData);
    
    // 保存数据
    saveProgram(programData);
    
    // 显示成功消息
    showSuccessModal();
    
    // 重置表单
    form.reset();
    clearAllFieldStates(form);
    
    // 更新显示
    displayRegisteredPrograms();
}

// 验证整个表单
function validateForm(form) {
    const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        const fieldValid = validateField({ target: field });
        if (!fieldValid) {
            isValid = false;
        }
    });
    
    return isValid;
}

// 检查节目名称是否重复
function isProgramNameDuplicate(programName) {
    return registeredPrograms.some(program => 
        program.programName.toLowerCase() === programName.toLowerCase()
    );
}

// 收集表单数据
function collectFormData(formData) {
    const audioNeeds = [];
    const lightingNeeds = [];
    
    // 收集音响需求
    document.querySelectorAll('input[name="audioNeeds"]:checked').forEach(checkbox => {
        audioNeeds.push(checkbox.value);
    });
    
    // 收集灯光需求
    document.querySelectorAll('input[name="lightingNeeds"]:checked').forEach(checkbox => {
        lightingNeeds.push(checkbox.value);
    });
    
    return {
        id: Date.now(), // 使用时间戳作为ID
        clubName: formData.get('clubName'),
        contactPerson: formData.get('contactPerson'),
        contactPhone: formData.get('contactPhone'),
        contactEmail: formData.get('contactEmail') || '',
        programName: formData.get('programName'),
        programType: formData.get('programType'),
        duration: parseInt(formData.get('duration')),
        participantCount: parseInt(formData.get('participantCount')),
        programDescription: formData.get('programDescription'),
        audioNeeds: audioNeeds,
        lightingNeeds: lightingNeeds,
        specialRequirements: formData.get('specialRequirements') || '',
        registrationTime: new Date().toLocaleString('zh-CN')
    };
}

// 保存节目数据
function saveProgram(programData) {
    registeredPrograms.push(programData);
    localStorage.setItem('registeredPrograms', JSON.stringify(registeredPrograms));
}

// 显示已报名节目
function displayRegisteredPrograms() {
    const programsList = document.getElementById('programsList');
    
    if (registeredPrograms.length === 0) {
        programsList.innerHTML = `
            <div style="text-align: center; color: #666; padding: 40px;">
                <i class="fas fa-inbox" style="font-size: 3rem; margin-bottom: 20px; opacity: 0.3;"></i>
                <p>暂无报名节目</p>
            </div>
        `;
        return;
    }
    
    programsList.innerHTML = registeredPrograms.map(program => `
        <div class="program-item" data-id="${program.id}">
            <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 10px;">
                <h4>${program.programName}</h4>
                <button class="delete-btn" onclick="deleteProgram(${program.id})" title="删除节目">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <p><strong>社团：</strong>${program.clubName}</p>
            <p><strong>联系人：</strong>${program.contactPerson} (${program.contactPhone})</p>
            <p><strong>参演人数：</strong>${program.participantCount}人</p>
            <p><strong>时长：</strong>${program.duration}分钟</p>
            <p><strong>简介：</strong>${program.programDescription}</p>
            ${program.audioNeeds.length > 0 ? `<p><strong>音响需求：</strong>${program.audioNeeds.join(', ')}</p>` : ''}
            ${program.lightingNeeds.length > 0 ? `<p><strong>灯光需求：</strong>${program.lightingNeeds.join(', ')}</p>` : ''}
            ${program.specialRequirements ? `<p><strong>特殊需求：</strong>${program.specialRequirements}</p>` : ''}
            <span class="program-type">${program.programType}</span>
            <p style="font-size: 0.8rem; color: #999; margin-top: 10px;">报名时间：${program.registrationTime}</p>
        </div>
    `).join('');
}

// 删除节目
function deleteProgram(programId) {
    if (confirm('确定要删除这个节目吗？')) {
        registeredPrograms = registeredPrograms.filter(program => program.id !== programId);
        localStorage.setItem('registeredPrograms', JSON.stringify(registeredPrograms));
        displayRegisteredPrograms();
        showNotification('节目已删除', 'success');
    }
}

// 清除所有字段状态
function clearAllFieldStates(form) {
    const fieldGroups = form.querySelectorAll('.form-group');
    fieldGroups.forEach(group => {
        clearFieldError(group);
    });
}

// 显示成功模态框
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.style.display = 'block';
    
    // 3秒后自动关闭
    setTimeout(() => {
        closeModal();
    }, 3000);
}

// 关闭模态框
function closeModal() {
    const modal = document.getElementById('successModal');
    modal.style.display = 'none';
}

// 设置模态框事件
function setupModalEvents() {
    const modal = document.getElementById('successModal');
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });
    
    // ESC键关闭
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeModal();
        }
    });
}

// 显示通知消息
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        z-index: 1001;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 3秒后移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// 添加通知动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .delete-btn {
        background: #dc3545;
        color: white;
        border: none;
        border-radius: 5px;
        padding: 5px 8px;
        cursor: pointer;
        font-size: 0.8rem;
        transition: background-color 0.3s ease;
        margin-left: auto;
    }
    
    .delete-btn:hover {
        background: #c82333;
    }
    
    .program-item {
        position: relative;
    }
    
    .program-item h4 {
        flex: 1;
        margin-right: 10px;
    }
    
    .program-item > div:first-child {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
    }
`;
document.head.appendChild(style);

// 导出数据功能
function exportData() {
    if (registeredPrograms.length === 0) {
        showNotification('暂无数据可导出', 'error');
        return;
    }
    
    const dataStr = JSON.stringify(registeredPrograms, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `元旦晚会报名数据_${new Date().toLocaleDateString('zh-CN')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('数据导出成功', 'success');
}

// 清空所有数据
function clearAllData() {
    if (confirm('确定要清空所有报名数据吗？此操作不可恢复！')) {
        registeredPrograms = [];
        localStorage.removeItem('registeredPrograms');
        displayRegisteredPrograms();
        showNotification('所有数据已清空', 'success');
    }
}

// 统计信息
function getStatistics() {
    const stats = {
        totalPrograms: registeredPrograms.length,
        totalParticipants: registeredPrograms.reduce((sum, program) => sum + program.participantCount, 0),
        programTypes: {},
        averageDuration: 0
    };
    
    // 统计节目类型
    registeredPrograms.forEach(program => {
        stats.programTypes[program.programType] = (stats.programTypes[program.programType] || 0) + 1;
    });
    
    // 计算平均时长
    if (registeredPrograms.length > 0) {
        stats.averageDuration = (registeredPrograms.reduce((sum, program) => sum + program.duration, 0) / registeredPrograms.length).toFixed(1);
    }
    
    return stats;
}

// 在控制台中可以调用的辅助函数
window.exportData = exportData;
window.clearAllData = clearAllData;
window.getStatistics = getStatistics;