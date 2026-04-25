// 激活码管理系统 - Popup JS

// 全局状态
let config = {
  apiBaseUrl: '',
  apiKey: ''
};
let currentAuthCode = null;
let currentDevice = null;

// DOM 元素
const elements = {
  // 标签页
  tabBtns: document.querySelectorAll('.tab-btn'),
  tabContents: document.querySelectorAll('.tab-content'),
  // 配置相关
  openOptionsBtn: document.getElementById('openOptionsBtn'),
  // 激活码相关
  durationSelect: document.getElementById('durationSelect'),
  durationCustom: document.getElementById('durationCustom'),
  count: document.getElementById('count'),
  packageType: document.getElementById('packageType'),
  clientType: document.getElementById('clientType'),
  generateBtn: document.getElementById('generateBtn'),
  authCodeInput: document.getElementById('authCodeInput'),
  queryAuthCodeBtn: document.getElementById('queryAuthCodeBtn'),
  authCodeDetail: document.getElementById('authCodeDetail'),
  authCodeDetailCard: document.getElementById('authCodeDetailCard'),
  generatedCodes: document.getElementById('generatedCodes'),
  generatedCodesText: document.getElementById('generatedCodesText'),
  copyGeneratedBtn: document.getElementById('copyGeneratedBtn'),
  updateAuthCodeBtn: document.getElementById('updateAuthCodeBtn'),
  deleteAuthCodeBtn: document.getElementById('deleteAuthCodeBtn'),
  copyAuthCodeBtn: document.getElementById('copyAuthCodeBtn'),
  // 设备相关
  machineCodeInput: document.getElementById('machineCodeInput'),
  queryDeviceBtn: document.getElementById('queryDeviceBtn'),
  filterClientType: document.getElementById('filterClientType'),
  deviceDetail: document.getElementById('deviceDetail'),
  deviceDetailCard: document.getElementById('deviceDetailCard'),
  deviceList: document.getElementById('deviceList'),
  deviceListContainer: document.getElementById('deviceListContainer'),
  unbindDeviceBtn: document.getElementById('unbindDeviceBtn'),
  deleteDeviceBtn: document.getElementById('deleteDeviceBtn'),
  // 权限管理相关
  permissionClientType: document.getElementById('permissionClientType'),
  permissionPackageType: document.getElementById('permissionPackageType'),
  promptWordDailyLimit: document.getElementById('promptWordDailyLimit'),
  promptWordUnlimited: document.getElementById('promptWordUnlimited'),
  downloadDailyLimit: document.getElementById('downloadDailyLimit'),
  downloadUnlimited: document.getElementById('downloadUnlimited'),
  highValueNotesDailyLimit: document.getElementById('highValueNotesDailyLimit'),
  highValueNotesUnlimited: document.getElementById('highValueNotesUnlimited'),
  keywordExpansionDailyLimit: document.getElementById('keywordExpansionDailyLimit'),
  keywordExpansionUnlimited: document.getElementById('keywordExpansionUnlimited'),
  savePermissionsBtn: document.getElementById('savePermissionsBtn'),
  loadAllPermissionsBtn: document.getElementById('loadAllPermissionsBtn'),
  permissionsList: document.getElementById('permissionsList'),
  permissionsListContainer: document.getElementById('permissionsListContainer'),
  // PC客户端权限相关
  autoUseDeviceCount: document.getElementById('autoUseDeviceCount'),
  autoUseDeviceCountUnlimited: document.getElementById('autoUseDeviceCountUnlimited'),
  autoUseDailyCount: document.getElementById('autoUseDailyCount'),
  autoUseDailyCountUnlimited: document.getElementById('autoUseDailyCountUnlimited'),
  autoUseDeviceTime: document.getElementById('autoUseDeviceTime'),
  autoUseDeviceTimeUnlimited: document.getElementById('autoUseDeviceTimeUnlimited'),
  createDailyLimit: document.getElementById('createDailyLimit'),
  createUnlimited: document.getElementById('createUnlimited'),
  pdfDailyLimit: document.getElementById('pdfDailyLimit'),
  pdfUnlimited: document.getElementById('pdfUnlimited'),
  coverDailyLimit: document.getElementById('coverDailyLimit'),
  coverUnlimited: document.getElementById('coverUnlimited'),
  transferDailyLimit: document.getElementById('transferDailyLimit'),
  transferUnlimited: document.getElementById('transferUnlimited'),
  // 修改弹窗
  updateModal: document.getElementById('updateModal'),
  updateDurationSelect: document.getElementById('updateDurationSelect'),
  updateDurationCustom: document.getElementById('updateDurationCustom'),
  updatePackageType: document.getElementById('updatePackageType'),
  updateStatus: document.getElementById('updateStatus'),
  unbindMachine: document.getElementById('unbindMachine'),
  confirmUpdateBtn: document.getElementById('confirmUpdateBtn'),
  cancelUpdateBtn: document.getElementById('cancelUpdateBtn'),
  // 提示
  toast: document.getElementById('toast')
};

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
  await loadConfig();
  initEventListeners();
});

// 加载配置
async function loadConfig() {
  const result = await chrome.storage.local.get(['apiBaseUrl', 'apiKey']);
  console.log('加载配置结果:', result);
  config.apiBaseUrl = result.apiBaseUrl || '';
  config.apiKey = result.apiKey || '';
  console.log('加载后的配置:', config);
}

// 初始化事件监听
function initEventListeners() {
  // 标签页切换
  elements.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      switchTab(tabId);
    });
  });
  
  // 生成激活码
  elements.generateBtn.addEventListener('click', generateAuthCodes);
  // 有效期选择变化
  elements.durationSelect.addEventListener('change', function() {
    if (this.value === 'custom') {
      elements.durationCustom.style.display = 'block';
    } else {
      elements.durationCustom.style.display = 'none';
    }
  });
  // 修改弹窗有效期选择变化
  elements.updateDurationSelect.addEventListener('change', function() {
    if (this.value === 'custom') {
      elements.updateDurationCustom.style.display = 'block';
    } else {
      elements.updateDurationCustom.style.display = 'none';
    }
  });
  
  // 打开配置页面
  elements.openOptionsBtn.addEventListener('click', function() {
    chrome.runtime.openOptionsPage();
  });
  
  // 查询激活码
  elements.queryAuthCodeBtn.addEventListener('click', queryAuthCode);
  elements.authCodeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') queryAuthCode();
  });
  
  // 激活码操作
  elements.copyAuthCodeBtn.addEventListener('click', copyAuthCode);
  elements.updateAuthCodeBtn.addEventListener('click', showUpdateModal);
  elements.deleteAuthCodeBtn.addEventListener('click', deleteAuthCode);
  elements.copyGeneratedBtn.addEventListener('click', copyGeneratedCodes);
  
  // 查询设备
  elements.queryDeviceBtn.addEventListener('click', queryDevice);
  elements.machineCodeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') queryDevice();
  });
  
  // 设备操作
  elements.unbindDeviceBtn.addEventListener('click', unbindDevice);
  elements.deleteDeviceBtn.addEventListener('click', deleteDevice);
  
  // 修改弹窗
  elements.confirmUpdateBtn.addEventListener('click', confirmUpdate);
  elements.cancelUpdateBtn.addEventListener('click', hideUpdateModal);
  
  // 权限管理
  elements.savePermissionsBtn.addEventListener('click', savePermissions);
  elements.loadAllPermissionsBtn.addEventListener('click', loadAllPermissions);

  // 客户端类型和套餐类型变更事件
  elements.permissionClientType.addEventListener('change', () => {
    const clientType = elements.permissionClientType.value;
    const packageType = elements.permissionPackageType.value;
    togglePermissionDisplay(clientType);
    loadPermissions(clientType, packageType);
  });
  elements.permissionPackageType.addEventListener('change', () => {
    const clientType = elements.permissionClientType.value;
    const packageType = elements.permissionPackageType.value;
    loadPermissions(clientType, packageType);
  });
  // 无限制复选框事件
  elements.promptWordUnlimited.addEventListener('change', () => toggleLimitInput(elements.promptWordUnlimited, elements.promptWordDailyLimit));
  elements.downloadUnlimited.addEventListener('change', () => toggleLimitInput(elements.downloadUnlimited, elements.downloadDailyLimit));
  elements.highValueNotesUnlimited.addEventListener('change', () => toggleLimitInput(elements.highValueNotesUnlimited, elements.highValueNotesDailyLimit));
  elements.keywordExpansionUnlimited.addEventListener('change', () => toggleLimitInput(elements.keywordExpansionUnlimited, elements.keywordExpansionDailyLimit));
  // PC客户端无限制复选框事件
  elements.autoUseDeviceCountUnlimited.addEventListener('change', () => toggleLimitInput(elements.autoUseDeviceCountUnlimited, elements.autoUseDeviceCount));
  elements.autoUseDailyCountUnlimited.addEventListener('change', () => toggleLimitInput(elements.autoUseDailyCountUnlimited, elements.autoUseDailyCount));
  elements.autoUseDeviceTimeUnlimited.addEventListener('change', () => toggleLimitInput(elements.autoUseDeviceTimeUnlimited, elements.autoUseDeviceTime));
  elements.createUnlimited.addEventListener('change', () => toggleLimitInput(elements.createUnlimited, elements.createDailyLimit));
  elements.pdfUnlimited.addEventListener('change', () => toggleLimitInput(elements.pdfUnlimited, elements.pdfDailyLimit));
  elements.coverUnlimited.addEventListener('change', () => toggleLimitInput(elements.coverUnlimited, elements.coverDailyLimit));
  elements.transferUnlimited.addEventListener('change', () => toggleLimitInput(elements.transferUnlimited, elements.transferDailyLimit));
} 

// 切换标签页
function switchTab(tabId) {
  elements.tabBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  elements.tabContents.forEach(content => {
    content.classList.toggle('active', content.id === tabId);
  });
  
  // 加载权限设置
  if (tabId === 'permissions') {
    const clientType = elements.permissionClientType.value;
    const packageType = elements.permissionPackageType.value;
    togglePermissionDisplay(clientType);
    loadPermissions(clientType, packageType);
  }
}

// 切换权限设置区域显示
function togglePermissionDisplay(clientType) {
  const browserExtPerms = document.getElementById('browserExtensionPermissions');
  const pcClientPerms = document.getElementById('pcClientPermissions');
  if (clientType === 'pc-client') {
    browserExtPerms.style.display = 'none';
    pcClientPerms.style.display = 'block';
  } else {
    browserExtPerms.style.display = 'block';
    pcClientPerms.style.display = 'none';
  }
}

// API 请求
async function apiRequest(endpoint, data) {
  console.log('apiRequest被调用，当前配置:', config);
  if (!config.apiBaseUrl || !config.apiKey) {
    showToast('请先配置 API 地址和管理端 Key');
    throw new Error('未配置');
  }
  
  // 添加必要的参数
  const requestData = {
    ...data,
    // 添加默认的客户端类型和插件版本
    client_type: data.client_type || 'browser-extension',
    plugin_version: '1.0.0'
  };
  
  const url = `${config.apiBaseUrl}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': config.apiKey
      },
      body: JSON.stringify(requestData)
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.message || `请求失败: ${response.status}`);
    }
    
    return result;
  } catch (error) {
    showToast(error.message);
    throw error;
  }
}

// 显示提示
function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  setTimeout(() => {
    elements.toast.classList.remove('show');
  }, 3000);
}

// ==================== 激活码管理 ====================

// 生成激活码
async function generateAuthCodes() {
  let duration;
  
  if (elements.durationSelect.value === 'custom') {
    const customDuration = parseInt(elements.durationCustom.value);
    if (isNaN(customDuration) || customDuration > 9999) {
      showToast('请输入有效的自定义天数（1-9999）');
      return;
    }
    duration = customDuration < 0 ? -1 : customDuration;
  } else {
    duration = parseInt(elements.durationSelect.value);
  }
  
  const data = {
    duration: duration,
    count: parseInt(elements.count.value),
    package_type: elements.packageType.value,
    client_type: elements.clientType.value
  };
  
  try {
    const result = await apiRequest('/auth/generate', data);
    
    if (result.status === 'success') {
      elements.generatedCodesText.value = result.data.auth_codes.join('\n');
      elements.generatedCodes.style.display = 'block';
      elements.authCodeDetail.style.display = 'none';
      showToast('激活码生成成功');
    } else {
      showToast(result.message || '生成失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 查询单个激活码
async function queryAuthCode() {
  const authCode = elements.authCodeInput.value.trim();
  if (!authCode) {
    showToast('请输入激活码');
    return;
  }
  
  try {
    const result = await apiRequest('/auth/info', { auth_code: authCode });
    
    if (result.status === 'success') {
      currentAuthCode = result.data;
      renderAuthCodeDetail(result.data);
      elements.authCodeDetail.style.display = 'block';
      elements.generatedCodes.style.display = 'none';
    } else {
      showToast(result.message || '查询失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 渲染激活码详情
function renderAuthCodeDetail(data) {
  let html = `
    <div class="item"><span class="label">激活码:</span><span class="value">${data.auth_code}</span></div>
    <div class="item"><span class="label">状态:</span><span class="value"><span class="status-tag ${data.status}">${getStatusText(data.status)}</span></span></div>
    <div class="item"><span class="label">有效期:</span><span class="value">${data.duration}天</span></div>
    <div class="item"><span class="label">套餐:</span><span class="value">${getPackageText(data.package_type)}</span></div>
    <div class="item"><span class="label">客户端:</span><span class="value">${getClientTypeText(data.client_type)}</span></div>
    <div class="item"><span class="label">生成时间:</span><span class="value">${formatDate(data.generate_date)}</span></div>
    <div class="item"><span class="label">激活时间:</span><span class="value">${data.activated_date ? formatDate(data.activated_date) : '-'}</span></div>
    <div class="item"><span class="label">过期时间:</span><span class="value">${data.expiry_date ? formatDate(data.expiry_date) : '-'}</span></div>
    <div class="item"><span class="label">机器码:</span><span class="value">${data.machine_code || '-'}</span></div>
  `;
  
  // 套餐配额信息（新协议）
  if (data.max_devices !== undefined || data.max_daily_yanghao !== undefined) {
    html += `<div class="permissions-card"><h4>套餐配额</h4>`;
    if (data.max_devices !== undefined) {
      html += `<div class="perm-item"><span>最大设备数:</span><span>${data.max_devices === -1 ? '无限制' : data.max_devices + '台'}</span></div>`;
    }
    if (data.max_daily_yanghao !== undefined) {
      html += `<div class="perm-item"><span>每日养号次数:</span><span>${data.max_daily_yanghao === -1 ? '无限制' : data.max_daily_yanghao + '次'}</span></div>`;
    }
    if (data.max_daily_create !== undefined) {
      html += `<div class="perm-item"><span>每日创作次数:</span><span>${data.max_daily_create === -1 ? '无限制' : data.max_daily_create + '次'}</span></div>`;
    }
    if (data.max_daily_export !== undefined) {
      html += `<div class="perm-item"><span>每日导出次数:</span><span>${data.max_daily_export === -1 ? '无限制' : data.max_daily_export + '次'}</span></div>`;
    }
    if (data.max_daily_main_image !== undefined) {
      html += `<div class="perm-item"><span>每日主图生成:</span><span>${data.max_daily_main_image === -1 ? '无限制' : data.max_daily_main_image + '次'}</span></div>`;
    }
    if (data.max_daily_cover_image !== undefined) {
      html += `<div class="perm-item"><span>每日封面生成:</span><span>${data.max_daily_cover_image === -1 ? '无限制' : data.max_daily_cover_image + '次'}</span></div>`;
    }
    if (data.max_single_yanghao_minutes !== undefined) {
      html += `<div class="perm-item"><span>单次养号时长:</span><span>${data.max_single_yanghao_minutes === -1 ? '无限制' : data.max_single_yanghao_minutes + '分钟'}</span></div>`;
    }
    if (data.daily_yanghao_device_limit !== undefined) {
      html += `<div class="perm-item"><span>设备限制:</span><span>${data.daily_yanghao_device_limit ? '每天仅1个设备养号' : '无限制'}</span></div>`;
    }
    html += `</div>`;
  }
  
  elements.authCodeDetailCard.innerHTML = html;
}

// 复制激活码
function copyAuthCode() {
  if (currentAuthCode) {
    navigator.clipboard.writeText(currentAuthCode.auth_code);
    showToast('已复制到剪贴板');
  }
}

// 复制生成的激活码
function copyGeneratedCodes() {
  const text = elements.generatedCodesText.value;
  navigator.clipboard.writeText(text);
  showToast('已复制到剪贴板');
}

// 显示修改弹窗
function showUpdateModal() {
  if (!currentAuthCode) {
    showToast('请先选择一个激活码');
    return;
  }
  elements.updateModal.classList.add('show');
}

// 隐藏修改弹窗
function hideUpdateModal() {
  elements.updateModal.classList.remove('show');
}

// 确认修改
async function confirmUpdate() {
  const updateData = {};
  
  if (elements.updateDurationSelect.value) {
    if (elements.updateDurationSelect.value === 'custom') {
      const customDuration = parseInt(elements.updateDurationCustom.value);
      if (isNaN(customDuration) || customDuration > 9999) {
        showToast('请输入有效的自定义天数（1-9999）');
        return;
      }
      updateData.duration = customDuration < 0 ? -1 : customDuration;
    } else {
      updateData.duration = parseInt(elements.updateDurationSelect.value);
    }
  }
  if (elements.updatePackageType.value) {
    updateData.package_type = elements.updatePackageType.value;
  }
  if (elements.updateStatus.value) {
    updateData.status = elements.updateStatus.value;
  }
  if (elements.unbindMachine.checked) {
    updateData.unbind_machine = true;
  }
  
  if (Object.keys(updateData).length === 0) {
    showToast('请选择要修改的内容');
    return;
  }
  
  try {
    const result = await apiRequest('/auth/update', {
      auth_code: currentAuthCode.auth_code,
      update_data: updateData
    });
    
    if (result.status === 'success') {
      showToast('修改成功');
      hideUpdateModal();
      // 刷新详情
      await queryAuthCode();
    } else {
      showToast(result.message || '修改失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 删除激活码
async function deleteAuthCode() {
  if (!currentAuthCode) {
    showToast('请先选择一个激活码');
    return;
  }
  
  if (!confirm('确定要删除这个激活码吗？此操作不可恢复。')) {
    return;
  }
  
  try {
    const result = await apiRequest('/auth/delete', {
      auth_code: currentAuthCode.auth_code
    });
    
    if (result.status === 'success') {
      showToast('删除成功');
      elements.authCodeDetail.style.display = 'none';
      currentAuthCode = null;
    } else {
      showToast(result.message || '删除失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// ==================== 设备管理 ====================

// 查询设备
async function queryDevice() {
  const machineCode = elements.machineCodeInput.value.trim();
  const clientType = elements.filterClientType.value || 'browser-extension';
  
  if (!machineCode) {
    showToast('请输入机器码');
    return;
  }
  
  try {
    const result = await apiRequest('/device/info', { 
      machine_code: machineCode,
      client_type: clientType
    });
    
    if (result.status === 'success') {
      currentDevice = result.data;
      renderDeviceDetail(result.data);
      elements.deviceDetail.style.display = 'block';
      elements.deviceList.style.display = 'none';
    } else {
      showToast(result.message || '查询失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 渲染设备详情
function renderDeviceDetail(data) {
  let html = `
    <div class="item"><span class="label">机器码:</span><span class="value">${data.machine_code}</span></div>
    <div class="item"><span class="label">客户端:</span><span class="value">${getClientTypeText(data.client_type)}</span></div>
    <div class="item"><span class="label">激活状态:</span><span class="value">${data.is_active ? '已激活' : '未激活'}</span></div>
    <div class="item"><span class="label">激活码:</span><span class="value">${data.auth_code || '-'}</span></div>
    <div class="item"><span class="label">套餐:</span><span class="value">${data.package_type ? getPackageText(data.package_type) : '-'}</span></div>
    <div class="item"><span class="label">激活时间:</span><span class="value">${data.activated_date ? formatDate(data.activated_date) : '-'}</span></div>
    <div class="item"><span class="label">过期时间:</span><span class="value">${data.expiry_date ? formatDate(data.expiry_date) : '-'}</span></div>
    <div class="item"><span class="label">剩余天数:</span><span class="value">${data.days_remaining === -1 ? '永久' : data.days_remaining + '天'}</span></div>
    <div class="item"><span class="label">首次激活:</span><span class="value">${data.first_activation ? '是' : '否'}</span></div>
  `;
  
  // 套餐配额信息（新协议）
  html += `<div class="permissions-card"><h4>套餐配额</h4>`;
  html += `<div class="perm-item"><span>最大设备数:</span><span>${data.max_devices === -1 ? '无限制' : data.max_devices + '台'}</span></div>`;
  html += `<div class="perm-item"><span>每日养号次数:</span><span>${data.max_daily_yanghao === -1 ? '无限制' : data.max_daily_yanghao + '次'}</span></div>`;
  html += `<div class="perm-item"><span>每日创作次数:</span><span>${data.max_daily_create === -1 ? '无限制' : data.max_daily_create + '次'}</span></div>`;
  html += `<div class="perm-item"><span>每日导出次数:</span><span>${data.max_daily_export === -1 ? '无限制' : data.max_daily_export + '次'}</span></div>`;
  html += `<div class="perm-item"><span>每日主图生成:</span><span>${data.max_daily_main_image === -1 ? '无限制' : data.max_daily_main_image + '次'}</span></div>`;
  html += `<div class="perm-item"><span>每日封面生成:</span><span>${data.max_daily_cover_image === -1 ? '无限制' : data.max_daily_cover_image + '次'}</span></div>`;
  html += `<div class="perm-item"><span>单次养号时长:</span><span>${data.max_single_yanghao_minutes === -1 ? '无限制' : data.max_single_yanghao_minutes + '分钟'}</span></div>`;
  if (data.daily_yanghao_device_limit !== undefined) {
    html += `<div class="perm-item"><span>设备限制:</span><span>${data.daily_yanghao_device_limit ? '每天仅1个设备养号' : '无限制'}</span></div>`;
  }
  html += `</div>`;
  
  // 权限信息（兼容旧协议）
  if (data.permissions) {
    html += `<div class="permissions-card"><h4>功能权限</h4>`;
    
    if (data.permissions.prompt_word) {
      html += `<div class="perm-item"><span>提示词管理:</span><span>${data.permissions.prompt_word.daily_limit === -1 ? '无限制' : '每天' + data.permissions.prompt_word.daily_limit + '次'}</span></div>`;
    }
    if (data.permissions.download) {
      html += `<div class="perm-item"><span>下载功能:</span><span>${data.permissions.download.daily_limit === -1 ? '无限制' : '每天' + data.permissions.download.daily_limit + '次'}</span></div>`;
    }
    if (data.permissions.search) {
      if (data.permissions.search.high_value_notes) {
        html += `<div class="perm-item"><span>高价值笔记:</span><span>${data.permissions.search.high_value_notes.daily_limit === -1 ? '无限制' : '每天' + data.permissions.search.high_value_notes.daily_limit + '次'}</span></div>`;
      }
      if (data.permissions.search.keyword_expansion) {
        html += `<div class="perm-item"><span>关键词拓展:</span><span>${data.permissions.search.keyword_expansion.daily_limit === -1 ? '无限制' : '每天' + data.permissions.search.keyword_expansion.daily_limit + '次'}</span></div>`;
      }
    }
    
    html += `</div>`;
  }
  
  elements.deviceDetailCard.innerHTML = html;
}

// 渲染设备列表
function renderDeviceList(data) {
  if (!data.items || data.items.length === 0) {
    elements.deviceListContainer.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">暂无数据</p>';
    elements.deviceList.style.display = 'block';
    elements.deviceDetail.style.display = 'none';
    return;
  }
  
  let html = data.items.map(item => `
    <div class="list-item" data-machine-code="${item.machine_code}" data-client-type="${item.client_type}">
      <div class="title">${item.machine_code}</div>
      <div class="meta">
        <span>${getClientTypeText(item.client_type)}</span>
        <span>${item.is_active ? '已激活' : '未激活'}</span>
        <span>${item.expired ? '已过期' : '有效'}</span>
        <span>${item.days_remaining === -1 ? '永久' : item.days_remaining + '天'}</span>
      </div>
    </div>
  `).join('');
  
  elements.deviceListContainer.innerHTML = html;
  elements.deviceList.style.display = 'block';
  elements.deviceDetail.style.display = 'none';
  
  // 添加点击事件
  document.querySelectorAll('.list-item[data-machine-code]').forEach(item => {
    item.addEventListener('click', async () => {
      elements.machineCodeInput.value = item.dataset.machineCode;
      elements.filterClientType.value = item.dataset.clientType;
      await queryDevice();
    });
  });
  
  // 分页
  renderPagination('device', data.total, data.page, data.page_size);
}

// 解除设备绑定
async function unbindDevice() {
  if (!currentDevice) {
    showToast('请先选择一个设备');
    return;
  }
  
  if (!confirm('确定要解除该设备的绑定吗？')) {
    return;
  }
  
  try {
    const result = await apiRequest('/device/unbind', {
      machine_code: currentDevice.machine_code,
      client_type: currentDevice.client_type
    });
    
    if (result.status === 'success') {
      showToast('解绑成功');
      // 刷新详情
      await queryDevice();
    } else {
      showToast(result.message || '解绑失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 删除设备
async function deleteDevice() {
  if (!currentDevice) {
    showToast('请先选择一个设备');
    return;
  }
  
  if (!confirm('确定要删除这个设备记录吗？')) {
    return;
  }
  
  try {
    const result = await apiRequest('/device/delete', {
      machine_code: currentDevice.machine_code,
      client_type: currentDevice.client_type
    });
    
    if (result.status === 'success') {
      showToast('删除成功');
      elements.deviceDetail.style.display = 'none';
      currentDevice = null;
    } else {
      showToast(result.message || '删除失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// ==================== 权限管理 ====================

// 切换限制输入框状态
function toggleLimitInput(checkbox, input) {
  if (checkbox.checked) {
    input.disabled = true;
    input.style.opacity = '0.5';
  } else {
    input.disabled = false;
    input.style.opacity = '1';
  }
}

// 保存权限设置
async function savePermissions() {
  const clientType = elements.permissionClientType.value;
  const packageType = elements.permissionPackageType.value;
  
  let permissions;
  if (clientType === 'pc-client') {
    // PC客户端权限
    permissions = {
      auto_use: {
        device_count: elements.autoUseDeviceCountUnlimited.checked ? -1 : parseInt(elements.autoUseDeviceCount.value),
        daily_count: elements.autoUseDailyCountUnlimited.checked ? -1 : parseInt(elements.autoUseDailyCount.value),
        device_time: elements.autoUseDeviceTimeUnlimited.checked ? -1 : parseInt(elements.autoUseDeviceTime.value)
      },
      create: {
        daily_limit: elements.createUnlimited.checked ? -1 : parseInt(elements.createDailyLimit.value)
      },
      pdf: {
        daily_limit: elements.pdfUnlimited.checked ? -1 : parseInt(elements.pdfDailyLimit.value)
      },
      cover: {
        daily_limit: elements.coverUnlimited.checked ? -1 : parseInt(elements.coverDailyLimit.value)
      },
      transfer: {
        daily_limit: elements.transferUnlimited.checked ? -1 : parseInt(elements.transferDailyLimit.value)
      }
    };
  } else {
    // 浏览器插件权限
    permissions = {
      prompt_word: {
        daily_limit: elements.promptWordUnlimited.checked ? -1 : parseInt(elements.promptWordDailyLimit.value),
        enable_like_filter: false
      },
      download: {
        daily_limit: elements.downloadUnlimited.checked ? -1 : parseInt(elements.downloadDailyLimit.value)
      },
      search: {
        high_value_notes: {
          daily_limit: elements.highValueNotesUnlimited.checked ? -1 : parseInt(elements.highValueNotesDailyLimit.value)
        },
        keyword_expansion: {
          daily_limit: elements.keywordExpansionUnlimited.checked ? -1 : parseInt(elements.keywordExpansionDailyLimit.value)
        }
      }
    };
  }
  
  try {
    const result = await apiRequest('/permissions/set', {
      client_type: clientType,
      package_type: packageType,
      permissions: permissions
    });
    
    if (result.status === 'success') {
      showToast('权限设置保存成功');
      await loadPermissions(clientType, packageType);
    } else {
      showToast(result.message || '保存失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 加载权限设置
async function loadPermissions(clientType, packageType) {
  try {
    // 先获取所有权限配置
    const result = await apiRequest('/permissions/list', {});
    
    if (result.status === 'success') {
      const allPermissions = result.data.items;
      // 找到对应客户端和套餐的权限配置
      const permissionsConfig = allPermissions.find(item => 
        item.client_type === clientType && item.package_type === packageType
      );
      
      if (permissionsConfig) {
        const permissions = permissionsConfig.permissions;
        
        if (clientType === 'pc-client') {
          // PC客户端权限填充
          if (permissions.auto_use) {
            elements.autoUseDeviceCount.value = permissions.auto_use.device_count === -1 ? 3 : permissions.auto_use.device_count;
            elements.autoUseDeviceCountUnlimited.checked = permissions.auto_use.device_count === -1;
            toggleLimitInput(elements.autoUseDeviceCountUnlimited, elements.autoUseDeviceCount);
            
            elements.autoUseDailyCount.value = permissions.auto_use.daily_count === -1 ? 9 : permissions.auto_use.daily_count;
            elements.autoUseDailyCountUnlimited.checked = permissions.auto_use.daily_count === -1;
            toggleLimitInput(elements.autoUseDailyCountUnlimited, elements.autoUseDailyCount);
            
            elements.autoUseDeviceTime.value = permissions.auto_use.device_time === -1 ? 60 : permissions.auto_use.device_time;
            elements.autoUseDeviceTimeUnlimited.checked = permissions.auto_use.device_time === -1;
            toggleLimitInput(elements.autoUseDeviceTimeUnlimited, elements.autoUseDeviceTime);
          }
          
          if (permissions.create) {
            elements.createDailyLimit.value = permissions.create.daily_limit === -1 ? 15 : permissions.create.daily_limit;
            elements.createUnlimited.checked = permissions.create.daily_limit === -1;
            toggleLimitInput(elements.createUnlimited, elements.createDailyLimit);
          }
          
          if (permissions.pdf) {
            elements.pdfDailyLimit.value = permissions.pdf.daily_limit === -1 ? 30 : permissions.pdf.daily_limit;
            elements.pdfUnlimited.checked = permissions.pdf.daily_limit === -1;
            toggleLimitInput(elements.pdfUnlimited, elements.pdfDailyLimit);
          }
          
          if (permissions.cover) {
            elements.coverDailyLimit.value = permissions.cover.daily_limit === -1 ? 30 : permissions.cover.daily_limit;
            elements.coverUnlimited.checked = permissions.cover.daily_limit === -1;
            toggleLimitInput(elements.coverUnlimited, elements.coverDailyLimit);
          }
          
          if (permissions.transfer) {
            elements.transferDailyLimit.value = permissions.transfer.daily_limit === -1 ? 30 : permissions.transfer.daily_limit;
            elements.transferUnlimited.checked = permissions.transfer.daily_limit === -1;
            toggleLimitInput(elements.transferUnlimited, elements.transferDailyLimit);
          }
        } else {
          // 浏览器插件权限填充
          if (permissions.prompt_word) {
            elements.promptWordDailyLimit.value = permissions.prompt_word.daily_limit === -1 ? 10 : permissions.prompt_word.daily_limit;
            elements.promptWordUnlimited.checked = permissions.prompt_word.daily_limit === -1;
            toggleLimitInput(elements.promptWordUnlimited, elements.promptWordDailyLimit);
          }
          
          if (permissions.download) {
            elements.downloadDailyLimit.value = permissions.download.daily_limit === -1 ? 5 : permissions.download.daily_limit;
            elements.downloadUnlimited.checked = permissions.download.daily_limit === -1;
            toggleLimitInput(elements.downloadUnlimited, elements.downloadDailyLimit);
          }
          
          if (permissions.search) {
            if (permissions.search.high_value_notes) {
              elements.highValueNotesDailyLimit.value = permissions.search.high_value_notes.daily_limit === -1 ? 3 : permissions.search.high_value_notes.daily_limit;
              elements.highValueNotesUnlimited.checked = permissions.search.high_value_notes.daily_limit === -1;
              toggleLimitInput(elements.highValueNotesUnlimited, elements.highValueNotesDailyLimit);
            }
            
            if (permissions.search.keyword_expansion) {
              elements.keywordExpansionDailyLimit.value = permissions.search.keyword_expansion.daily_limit === -1 ? 10 : permissions.search.keyword_expansion.daily_limit;
              elements.keywordExpansionUnlimited.checked = permissions.search.keyword_expansion.daily_limit === -1;
              toggleLimitInput(elements.keywordExpansionUnlimited, elements.keywordExpansionDailyLimit);
            }
          }
        }
      } else {
        // 如果没有找到配置，使用默认值
        if (clientType === 'pc-client') {
          // PC客户端默认值
          elements.autoUseDeviceCount.value = 3;
          elements.autoUseDeviceCountUnlimited.checked = false;
          elements.autoUseDailyCount.value = 9;
          elements.autoUseDailyCountUnlimited.checked = false;
          elements.autoUseDeviceTime.value = 60;
          elements.autoUseDeviceTimeUnlimited.checked = false;
          elements.createDailyLimit.value = 15;
          elements.createUnlimited.checked = false;
          elements.pdfDailyLimit.value = 30;
          elements.pdfUnlimited.checked = false;
          elements.coverDailyLimit.value = 30;
          elements.coverUnlimited.checked = false;
          elements.transferDailyLimit.value = 30;
          elements.transferUnlimited.checked = false;
          
          // 启用所有输入框
          toggleLimitInput(elements.autoUseDeviceCountUnlimited, elements.autoUseDeviceCount);
          toggleLimitInput(elements.autoUseDailyCountUnlimited, elements.autoUseDailyCount);
          toggleLimitInput(elements.autoUseDeviceTimeUnlimited, elements.autoUseDeviceTime);
          toggleLimitInput(elements.createUnlimited, elements.createDailyLimit);
          toggleLimitInput(elements.pdfUnlimited, elements.pdfDailyLimit);
          toggleLimitInput(elements.coverUnlimited, elements.coverDailyLimit);
          toggleLimitInput(elements.transferUnlimited, elements.transferDailyLimit);
        } else {
          // 浏览器插件默认值
          elements.promptWordDailyLimit.value = 10;
          elements.promptWordUnlimited.checked = false;
          elements.downloadDailyLimit.value = 5;
          elements.downloadUnlimited.checked = false;
          elements.highValueNotesDailyLimit.value = 3;
          elements.highValueNotesUnlimited.checked = false;
          elements.keywordExpansionDailyLimit.value = 10;
          elements.keywordExpansionUnlimited.checked = false;
          
          // 启用所有输入框
          toggleLimitInput(elements.promptWordUnlimited, elements.promptWordDailyLimit);
          toggleLimitInput(elements.downloadUnlimited, elements.downloadDailyLimit);
          toggleLimitInput(elements.highValueNotesUnlimited, elements.highValueNotesDailyLimit);
          toggleLimitInput(elements.keywordExpansionUnlimited, elements.keywordExpansionDailyLimit);
        }
      }
    } else {
      showToast(result.message || '加载失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 加载所有权限配置并显示列表
async function loadAllPermissions() {
  try {
    const result = await apiRequest('/permissions/list', {});
    
    if (result.status === 'success') {
      renderPermissionsList(result.data.items);
    } else {
      showToast(result.message || '加载权限列表失败');
    }
  } catch (error) {
    console.error(error);
  }
}

// 渲染权限列表
function renderPermissionsList(permissions) {
  let html = '';
  
  permissions.forEach(item => {
    let metaHtml = '';
    if (item.client_type === 'pc-client') {
      // PC客户端权限显示
      const autoUse = item.permissions.auto_use || {};
      const create = item.permissions.create || {};
      const pdf = item.permissions.pdf || {};
      const cover = item.permissions.cover || {};
      const transfer = item.permissions.transfer || {};
      
      metaHtml = `
        <span>养号设备: ${autoUse.device_count === -1 ? '无限制' : autoUse.device_count + '台/天'}</span>
        <span>养号次数: ${autoUse.daily_count === -1 ? '无限制' : autoUse.daily_count + '次/天'}</span>
        <span>养号时长: ${autoUse.device_time === -1 ? '无限制' : autoUse.device_time + '分钟'}</span>
        <span>创作: ${create.daily_limit === -1 ? '无限制' : create.daily_limit + '次/天'}</span>
        <span>PDF: ${pdf.daily_limit === -1 ? '无限制' : pdf.daily_limit + '次/天'}</span>
        <span>封面: ${cover.daily_limit === -1 ? '无限制' : cover.daily_limit + '次/天'}</span>
        <span>传输: ${transfer.daily_limit === -1 ? '无限制' : transfer.daily_limit + '次/天'}</span>
      `;
    } else {
      // 浏览器插件权限显示
      const promptWord = item.permissions.prompt_word || {};
      const download = item.permissions.download || {};
      const search = item.permissions.search || {};
      const highValueNotes = search.high_value_notes || {};
      const keywordExpansion = search.keyword_expansion || {};
      
      metaHtml = `
        <span>提示词: ${promptWord.daily_limit === -1 ? '无限制' : promptWord.daily_limit + '次/天'}</span>
        <span>下载: ${download.daily_limit === -1 ? '无限制' : download.daily_limit + '次/天'}</span>
        <span>高价值笔记: ${highValueNotes.daily_limit === -1 ? '无限制' : highValueNotes.daily_limit + '次/天'}</span>
        <span>关键词拓展: ${keywordExpansion.daily_limit === -1 ? '无限制' : keywordExpansion.daily_limit + '次/天'}</span>
      `;
    }
    
    html += `
      <div class="list-item">
        <div class="title">${getClientTypeText(item.client_type)} - ${getPackageText(item.package_type)}</div>
        <div class="meta">
          ${metaHtml}
        </div>
      </div>
    `;
  });
  
  elements.permissionsListContainer.innerHTML = html;
  elements.permissionsList.style.display = 'block';
}

// ==================== 辅助函数 ====================

// 渲染分页
function renderPagination(type, total, page, pageSize) {
  const totalPages = Math.ceil(total / pageSize);
  const paginationEl = type === 'authCode' ? 
    document.getElementById('authCodePagination') : 
    document.getElementById('devicePagination');
  
  if (totalPages <= 1) {
    paginationEl.innerHTML = '';
    return;
  }
  
  let html = `
    <button ${page <= 1 ? 'disabled' : ''} data-page="${page - 1}">上一页</button>
    <span>${page} / ${totalPages}</span>
    <button ${page >= totalPages ? 'disabled' : ''} data-page="${page + 1}">下一页</button>
  `;
  
  paginationEl.innerHTML = html;
  
  paginationEl.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', async () => {
      const newPage = parseInt(btn.dataset.page);
      if (type === 'authCode') {
        await listAuthCodes(newPage);
      } else {
        await listDevices(newPage);
      }
    });
  });
}

// 状态文本
function getStatusText(status) {
  const map = {
    'unused': '未使用',
    'used': '已使用',
    'expired': '已过期',
    'revoked': '已吊销'
  };
  return map[status] || status;
}

// 套餐文本
function getPackageText(type) {
  const map = {
    'free': '免费版',
    'basic': '基础版',
    'advanced': '高级版',
    'premium': '高级版',
    'lifetime': '永久版'
  };
  return map[type] || type;
}

// 客户端类型文本
function getClientTypeText(type) {
  const map = {
    'browser-extension': '浏览器插件',
    'pc-client': 'PC客户端'
  };
  return map[type] || type;
}

// 格式化日期
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}
