// 管理页面专用JavaScript

let filteredPrograms = [];
const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'];

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPage();
});

// 初始化管理页面
function initializeAdminPage() {
    refreshData();
    setupSearchAndFilter();
    setupModalEvents();
}

// 刷新数据
function refreshData() {
    // 重新加载数据
    registeredPrograms = JSON.parse(localStorage.getItem('registeredPrograms')) || [];
    filteredPrograms = [...registeredPrograms];
    
    updateStatistics();
    updateProgramTypeChart();
    updateProgramsTable();
}

// 更新统计信息
function updateStatistics() {
    const stats = getStatistics();
    const statsGrid = document.getElementById('statsGrid');
    
    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-number">${stats.totalPrograms}</div>
            <div class="stat-label">报名节目总数</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.totalParticipants}</div>
            <div class="stat-label">参演人员总数</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.averageDuration}</div>
            <div class="stat-label">平均节目时长(分钟)</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${Object.keys(stats.programTypes).length}</div>
            <div class="stat-label">节目类型数量</div>
        </div>
    `;
}

// 更新节目类型图表
function updateProgramTypeChart() {
    const stats = getStatistics();
    const chartContainer = document.getElementById('programTypeChart');
    
    if (Object.keys(stats.programTypes).length === 0) {
        chartContainer.innerHTML = '<p style="color: #666; text-align: center;">暂无数据</p>';
        return;
    }
    
    chartContainer.innerHTML = Object.entries(stats.programTypes)
        .map(([type, count], index) => `
            <div class="chart-item">
                <div class="chart-color" style="background-color: ${colors[index % colors.length]}"></div>
                <span><strong>${type}</strong>: ${count}个节目</span>
            </div>
        `).join('');
}

// 更新节目表格
function updateProgramsTable() {
    const tableBody = document.getElementById('programsTableBody');
    
    if (filteredPrograms.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; color: #666; padding: 40px;">
                    <i class="fas fa-inbox" style="font-size: 2rem; margin-bottom: 10px; opacity: 0.3; display: block;"></i>
                    暂无符合条件的节目
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = filteredPrograms.map(program => `
        <tr>
            <td><strong>${program.programName}</strong></td>
            <td>${program.clubName}</td>
            <td><span class="program-type">${program.programType}</span></td>
            <td>${program.contactPerson}</td>
            <td>${program.contactPhone}</td>
            <td>${program.participantCount}人</td>
            <td>${program.duration}分钟</td>
            <td>${program.registrationTime}</td>
            <td>
                <button class="action-btn btn-view" onclick="viewProgram(${program.id})" title="查看详情">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn btn-delete" onclick="deleteProgram(${program.id})" title="删除">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// 设置搜索和筛选功能
function setupSearchAndFilter() {
    const searchInput = document.getElementById('searchInput');
    const typeFilter = document.getElementById('typeFilter');
    const sortBy = document.getElementById('sortBy');
    
    searchInput.addEventListener('input', applyFilters);
    typeFilter.addEventListener('change', applyFilters);
    sortBy.addEventListener('change', applyFilters);
}

// 应用筛选和排序
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;
    const sortBy = document.getElementById('sortBy').value;
    
    // 筛选
    filteredPrograms = registeredPrograms.filter(program => {
        const matchesSearch = !searchTerm || 
            program.programName.toLowerCase().includes(searchTerm) ||
            program.clubName.toLowerCase().includes(searchTerm) ||
            program.contactPerson.toLowerCase().includes(searchTerm);
        
        const matchesType = !typeFilter || program.programType === typeFilter;
        
        return matchesSearch && matchesType;
    });
    
    // 排序
    filteredPrograms.sort((a, b) => {
        switch (sortBy) {
            case 'programName':
                return a.programName.localeCompare(b.programName);
            case 'clubName':
                return a.clubName.localeCompare(b.clubName);
            case 'duration':
                return b.duration - a.duration;
            case 'participantCount':
                return b.participantCount - a.participantCount;
            case 'registrationTime':
            default:
                return new Date(b.registrationTime) - new Date(a.registrationTime);
        }
    });
    
    updateProgramsTable();
}

// 查看节目详情
function viewProgram(programId) {
    const program = registeredPrograms.find(p => p.id === programId);
    if (!program) return;
    
    const modal = document.getElementById('programModal');
    const details = document.getElementById('programDetails');
    
    details.innerHTML = `
        <div style="display: grid; gap: 15px;">
            <div class="detail-section">
                <h4><i class="fas fa-users"></i> 社团信息</h4>
                <p><strong>社团名称：</strong>${program.clubName}</p>
                <p><strong>联系人：</strong>${program.contactPerson}</p>
                <p><strong>联系电话：</strong>${program.contactPhone}</p>
                ${program.contactEmail ? `<p><strong>联系邮箱：</strong>${program.contactEmail}</p>` : ''}
            </div>
            
            <div class="detail-section">
                <h4><i class="fas fa-music"></i> 节目信息</h4>
                <p><strong>节目名称：</strong>${program.programName}</p>
                <p><strong>节目类型：</strong><span class="program-type">${program.programType}</span></p>
                <p><strong>参演人数：</strong>${program.participantCount}人</p>
                <p><strong>节目时长：</strong>${program.duration}分钟</p>
                <p><strong>节目简介：</strong></p>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 5px;">
                    ${program.programDescription}
                </div>
            </div>
            
            <div class="detail-section">
                <h4><i class="fas fa-cog"></i> 技术需求</h4>
                ${program.audioNeeds.length > 0 ? `<p><strong>音响需求：</strong>${program.audioNeeds.join(', ')}</p>` : ''}
                ${program.lightingNeeds.length > 0 ? `<p><strong>灯光需求：</strong>${program.lightingNeeds.join(', ')}</p>` : ''}
                ${program.specialRequirements ? `
                    <p><strong>特殊需求：</strong></p>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 5px;">
                        ${program.specialRequirements}
                    </div>
                ` : '<p><strong>特殊需求：</strong>无</p>'}
            </div>
            
            <div class="detail-section">
                <h4><i class="fas fa-clock"></i> 报名信息</h4>
                <p><strong>报名时间：</strong>${program.registrationTime}</p>
                <p><strong>节目ID：</strong>${program.id}</p>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// 导出为JSON
function exportToJSON() {
    if (registeredPrograms.length === 0) {
        showNotification('暂无数据可导出', 'error');
        return;
    }
    
    const dataStr = JSON.stringify(registeredPrograms, null, 2);
    downloadFile(dataStr, `元旦晚会报名数据_${getDateString()}.json`, 'application/json');
    showNotification('JSON数据导出成功', 'success');
}

// 导出为CSV
function exportToCSV() {
    if (registeredPrograms.length === 0) {
        showNotification('暂无数据可导出', 'error');
        return;
    }
    
    const headers = [
        '节目名称', '社团名称', '节目类型', '联系人', '联系电话', '联系邮箱',
        '参演人数', '节目时长', '节目简介', '音响需求', '灯光需求', '特殊需求', '报名时间'
    ];
    
    const csvContent = [
        headers.join(','),
        ...registeredPrograms.map(program => [
            `"${program.programName}"`,
            `"${program.clubName}"`,
            `"${program.programType}"`,
            `"${program.contactPerson}"`,
            `"${program.contactPhone}"`,
            `"${program.contactEmail || ''}"`,
            program.participantCount,
            program.duration,
            `"${program.programDescription.replace(/"/g, '""')}"`,
            `"${program.audioNeeds.join('; ')}"`,
            `"${program.lightingNeeds.join('; ')}"`,
            `"${(program.specialRequirements || '').replace(/"/g, '""')}"`,
            `"${program.registrationTime}"`
        ].join(','))
    ].join('\n');
    
    // 添加BOM以支持中文
    const csvWithBOM = '\uFEFF' + csvContent;
    downloadFile(csvWithBOM, `元旦晚会报名数据_${getDateString()}.csv`, 'text/csv');
    showNotification('CSV数据导出成功', 'success');
}

// 导出为HTML报告
function exportToHTML() {
    if (registeredPrograms.length === 0) {
        showNotification('暂无数据可导出', 'error');
        return;
    }
    
    const stats = getStatistics();
    const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>元旦晚会报名统计报告</title>
    <style>
        body { font-family: 'Microsoft YaHei', sans-serif; margin: 40px; line-height: 1.6; }
        .header { text-align: center; margin-bottom: 40px; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .stat-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; }
        .stat-number { font-size: 2rem; font-weight: bold; color: #667eea; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f8f9fa; font-weight: bold; }
        .program-type { background: #667eea; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; }
        .footer { text-align: center; color: #666; margin-top: 40px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>信通学院元旦晚会报名统计报告</h1>
        <p>生成时间：${new Date().toLocaleString('zh-CN')}</p>
    </div>
    
    <div class="stats">
        <div class="stat-card">
            <div class="stat-number">${stats.totalPrograms}</div>
            <div>报名节目总数</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.totalParticipants}</div>
            <div>参演人员总数</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${stats.averageDuration}</div>
            <div>平均时长(分钟)</div>
        </div>
        <div class="stat-card">
            <div class="stat-number">${Object.keys(stats.programTypes).length}</div>
            <div>节目类型数量</div>
        </div>
    </div>
    
    <h2>节目类型分布</h2>
    <ul>
        ${Object.entries(stats.programTypes).map(([type, count]) => 
            `<li><strong>${type}</strong>: ${count}个节目</li>`
        ).join('')}
    </ul>
    
    <h2>报名节目详情</h2>
    <table>
        <thead>
            <tr>
                <th>节目名称</th>
                <th>社团名称</th>
                <th>类型</th>
                <th>联系人</th>
                <th>联系电话</th>
                <th>参演人数</th>
                <th>时长</th>
                <th>报名时间</th>
            </tr>
        </thead>
        <tbody>
            ${registeredPrograms.map(program => `
                <tr>
                    <td><strong>${program.programName}</strong></td>
                    <td>${program.clubName}</td>
                    <td><span class="program-type">${program.programType}</span></td>
                    <td>${program.contactPerson}</td>
                    <td>${program.contactPhone}</td>
                    <td>${program.participantCount}人</td>
                    <td>${program.duration}分钟</td>
                    <td>${program.registrationTime}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    
    <div class="footer">
        <p>&copy; 2024 信通学院学生会 | 元旦晚会组委会</p>
    </div>
</body>
</html>`;
    
    downloadFile(htmlContent, `元旦晚会报名报告_${getDateString()}.html`, 'text/html');
    showNotification('HTML报告导出成功', 'success');
}

// 下载文件
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// 获取日期字符串
function getDateString() {
    return new Date().toLocaleDateString('zh-CN').replace(/\//g, '-');
}

// 设置模态框事件
function setupModalEvents() {
    const modal = document.getElementById('programModal');
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });
}

// 关闭模态框
function closeModal() {
    const modal = document.getElementById('programModal');
    modal.style.display = 'none';
}

// 添加详情样式
const detailStyle = document.createElement('style');
detailStyle.textContent = `
    .detail-section {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 10px;
        border-left: 4px solid #667eea;
    }
    
    .detail-section h4 {
        color: #333;
        margin-bottom: 15px;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .detail-section h4 i {
        color: #667eea;
    }
    
    .detail-section p {
        margin-bottom: 10px;
        color: #555;
    }
    
    .detail-section p:last-child {
        margin-bottom: 0;
    }
`;
document.head.appendChild(detailStyle);