# 激活码管理系统 - 浏览器插件

基于 [activation-api](https://github.com/q10myhsg/activation-api) 接口协议开发的 Chrome 浏览器插件，用于管理激活码和设备。

## 功能特性

### 激活码管理
- ✅ 生成激活码（支持批量生成）
- ✅ 查询激活码详情
- ✅ 列出激活码（支持状态筛选）
- ✅ 修改激活码（延期、更改套餐、解除绑定）
- ✅ 删除激活码

### 设备管理
- ✅ 查询设备详情
- ✅ 列出设备
- ✅ 解除设备绑定
- ✅ 删除设备记录

### 权限展示
- 显示设备的功能权限
- 每日使用次数限制
- 套餐类型和有效期

## 安装方法

### 1. 开发模式安装（推荐）

1. 打开 Chrome/Edge 浏览器
2. 地址栏输入 `chrome://extensions/` 或 `edge://extensions/`
3. 右上角开启「开发者模式」
4. 点击「加载已解压的扩展程序」
5. 选择 `activation-manager` 文件夹

### 2. 配置 API

1. 点击浏览器工具栏的插件图标
2. 填写配置：
   - **API 地址**: 你的 API 服务地址，如 `https://api.example.com/v1`
   - **管理端 API Key**: 你的管理员 API Key
3. 点击「保存配置」

## 接口对应

| 功能 | 接口 |
|------|------|
| 生成激活码 | POST /auth/generate |
| 查询激活码 | POST /auth/info |
| 列出激活码 | POST /auth/list |
| 修改激活码 | POST /auth/update |
| 删除激活码 | POST /auth/delete |
| 查询设备 | POST /device/info |
| 列出设备 | POST /device/list |
| 解除绑定 | POST /device/unbind |
| 删除设备 | POST /device/delete |

## API Key 设计

本插件使用**管理端 API Key**（`X-API-Key` Header），具有以下权限：
- `/auth/generate` - 生成激活码
- `/auth/info` - 查询激活码
- `/auth/list` - 列出激活码
- `/auth/update` - 修改激活码
- `/auth/delete` - 删除激活码
- `/device/list` - 列出设备
- `/device/unbind` - 解除绑定
- `/device/delete` - 删除设备

## 文件结构

```
activation-manager/
├── manifest.json      # 插件配置
├── popup.html         # 插件界面
├── popup.css          # 样式
├── popup.js           # 逻辑
├── images/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 使用截图

插件界面包含：
- 配置区域：设置 API 地址和 Key
- 激活码管理：生成、查询、列表、修改、删除
- 设备管理：查询设备、列表、解除绑定、删除

## 注意事项

1. 首次使用需配置 API 地址和管理端 Key
2. API 地址需支持跨域请求（CORS）
3. 请妥善保管管理端 API Key，避免泄露

## 技术栈

- HTML5 + CSS3
- JavaScript (原生)
- Chrome Extension Manifest V3
