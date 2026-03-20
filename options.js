// 激活码管理系统 - Options JS

// DOM 元素
const elements = {
  apiBaseUrl: document.getElementById('apiBaseUrl'),
  apiKey: document.getElementById('apiKey'),
  saveConfig: document.getElementById('saveConfig')
};

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
  await loadConfig();
  initEventListeners();
});

// 加载配置
async function loadConfig() {
  const result = await chrome.storage.local.get(['apiBaseUrl', 'apiKey']);
  elements.apiBaseUrl.value = result.apiBaseUrl || '';
  elements.apiKey.value = result.apiKey || '';
}

// 初始化事件监听
function initEventListeners() {
  elements.saveConfig.addEventListener('click', saveConfig);
}

// 保存配置
async function saveConfig() {
  const apiBaseUrl = elements.apiBaseUrl.value.trim();
  const apiKey = elements.apiKey.value.trim();
  
  if (!apiBaseUrl || !apiKey) {
    showToast('请填写完整的配置信息');
    return;
  }
  
  await chrome.storage.local.set({
    apiBaseUrl: apiBaseUrl,
    apiKey: apiKey
  });
  
  showToast('配置已保存');
}

// 显示提示
function showToast(message) {
  // 创建提示元素
  const toast = document.createElement('div');
  toast.className = 'toast show';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  // 3秒后隐藏
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}