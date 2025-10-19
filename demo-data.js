// 演示数据脚本 - 用于展示数据导出功能

// 示例报名数据
const demoPrograms = [
    {
        id: 1703123456789,
        clubName: "音乐社",
        contactPerson: "张小明",
        contactPhone: "13812345678",
        contactEmail: "zhangxm@example.com",
        programName: "青春之歌",
        programType: "歌曲",
        duration: 4,
        participantCount: 3,
        programDescription: "一首充满青春活力的原创歌曲，表达当代大学生的青春梦想和对未来的憧憬。",
        audioNeeds: ["话筒", "音响", "背景音乐"],
        lightingNeeds: ["追光灯", "彩色灯光"],
        specialRequirements: "需要钢琴伴奏",
        registrationTime: "2024/1/15 09:30:25"
    },
    {
        id: 1703123456790,
        clubName: "舞蹈团",
        contactPerson: "李小红",
        contactPhone: "13987654321",
        contactEmail: "lixh@example.com",
        programName: "民族风韵",
        programType: "舞蹈",
        duration: 6,
        participantCount: 8,
        programDescription: "融合多个民族舞蹈元素的创新编舞，展现中华民族文化的多样性和美丽。",
        audioNeeds: ["音响", "背景音乐"],
        lightingNeeds: ["彩色灯光", "背景投影"],
        specialRequirements: "需要较大的舞台空间，准备民族服装",
        registrationTime: "2024/1/15 10:15:42"
    },
    {
        id: 1703123456791,
        clubName: "话剧社",
        contactPerson: "王大伟",
        contactPhone: "13765432109",
        contactEmail: "",
        programName: "校园生活",
        programType: "小品",
        duration: 8,
        participantCount: 5,
        programDescription: "反映大学生校园生活的幽默小品，通过轻松诙谐的方式展现学生们的日常趣事。",
        audioNeeds: ["话筒"],
        lightingNeeds: ["追光灯"],
        specialRequirements: "需要简单的桌椅道具",
        registrationTime: "2024/1/15 11:22:18"
    },
    {
        id: 1703123456792,
        clubName: "器乐社",
        contactPerson: "陈小华",
        contactPhone: "13654321098",
        contactEmail: "chenxh@example.com",
        programName: "古典与现代",
        programType: "器乐演奏",
        duration: 5,
        participantCount: 4,
        programDescription: "古典乐器与现代音乐的完美融合，展现传统与现代的碰撞之美。",
        audioNeeds: ["音响", "乐器接口"],
        lightingNeeds: ["追光灯"],
        specialRequirements: "需要电源插座供电子乐器使用",
        registrationTime: "2024/1/15 14:45:33"
    },
    {
        id: 1703123456793,
        clubName: "朗诵协会",
        contactPerson: "刘小美",
        contactPhone: "13543210987",
        contactEmail: "liumei@example.com",
        programName: "青春赞歌",
        programType: "朗诵",
        duration: 3,
        participantCount: 2,
        programDescription: "激情澎湃的青春主题诗歌朗诵，表达新时代青年的理想和抱负。",
        audioNeeds: ["话筒", "背景音乐"],
        lightingNeeds: ["追光灯"],
        specialRequirements: "",
        registrationTime: "2024/1/15 16:20:15"
    },
    {
        id: 1703123456794,
        clubName: "魔术社",
        contactPerson: "赵小强",
        contactPhone: "13432109876",
        contactEmail: "",
        programName: "奇幻之夜",
        programType: "魔术",
        duration: 7,
        participantCount: 2,
        programDescription: "精彩的舞台魔术表演，包含多个经典魔术节目，为观众带来神奇的视觉体验。",
        audioNeeds: ["话筒", "音响"],
        lightingNeeds: ["追光灯", "彩色灯光"],
        specialRequirements: "需要魔术道具桌，暗场准备时间",
        registrationTime: "2024/1/16 09:10:28"
    }
];

// 加载演示数据的函数
function loadDemoData() {
    // 保存到localStorage
    localStorage.setItem('registeredPrograms', JSON.stringify(demoPrograms));
    
    // 如果在主页面，更新显示
    if (typeof displayRegisteredPrograms === 'function') {
        registeredPrograms = demoPrograms;
        displayRegisteredPrograms();
    }
    
    // 如果在管理页面，刷新数据
    if (typeof refreshData === 'function') {
        refreshData();
    }
    
    alert('演示数据已加载！共加载了 ' + demoPrograms.length + ' 个节目。');
}

// 清空演示数据的函数
function clearDemoData() {
    if (confirm('确定要清空所有演示数据吗？')) {
        localStorage.removeItem('registeredPrograms');
        
        // 如果在主页面，更新显示
        if (typeof displayRegisteredPrograms === 'function') {
            registeredPrograms = [];
            displayRegisteredPrograms();
        }
        
        // 如果在管理页面，刷新数据
        if (typeof refreshData === 'function') {
            refreshData();
        }
        
        alert('演示数据已清空！');
    }
}

// 将函数添加到全局作用域
window.loadDemoData = loadDemoData;
window.clearDemoData = clearDemoData;