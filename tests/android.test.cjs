const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function app() {
  const fields = new Map();
  const context = vm.createContext({console, chrome: {}, document: {
    getElementById(id) {
      if (!fields.has(id)) fields.set(id, {value: '', checked: false, style: {}, addEventListener() {}});
      return fields.get(id);
    }, querySelectorAll() { return []; }, addEventListener() {}
  }});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../popup.js'), 'utf8'), context);
  context.toast = [];
  vm.runInContext('showToast = text => toast.push(text); apiRequest = (path, body) => request(path, body);', context);
  const set = (id, value) => { fields.get(id).value = value; };
  set('permissionClientType', 'android-client'); set('permissionPackageType', 'basic');
  fields.get('androidEnabled').checked = true;
  set('androidDailyCount', '3'); set('androidDeviceTime', '20');
  return {context, fields, set};
}

test('Android permissions preserve server fields and send the intended type', async () => {
  const {context} = app();
  const calls = [];
  const original = {future_feature: {enabled: true}, auto_use: {custom_policy: 'keep'}};
  context.request = async (path, body) => {
    calls.push({path, body: JSON.parse(JSON.stringify(body))});
    return path === '/permissions/list' ? {status: 'success', data: {items: [{client_type: 'android-client', package_type: 'basic', permissions: original}]}} : {status: 'success'};
  };
  await vm.runInContext('savePermissions()', context);
  const saved = calls.find(call => call.path === '/permissions/set').body;
  assert.equal(saved.client_type, 'android-client');
  assert.deepEqual(saved.permissions.future_feature, {enabled: true});
  assert.deepEqual(saved.permissions.auto_use, {custom_policy: 'keep', enabled: true, device_count: 1, daily_count: 3, device_time: 20});
  assert.equal(saved.permissions.prompt_word, undefined);
});

test('invalid enabled quotas do not write and failed reads do not overwrite', async () => {
  const {context, set} = app(); const writes = [];
  context.request = async (path, body) => { if (path !== '/permissions/list') writes.push(body); return {status: 'success', data: {items: []}}; };
  set('androidDailyCount', '0');
  await vm.runInContext('savePermissions()', context);
  assert.equal(writes.length, 0);
  context.request = async () => { throw new Error('offline'); };
  await vm.runInContext('savePermissions()', context);
  assert.equal(writes.length, 0);
});

test('late permission responses cannot replace another selected client', async () => {
  const {context, fields, set} = app(); let resolve;
  context.request = () => new Promise(done => { resolve = done; });
  const pending = vm.runInContext("loadPermissions('android-client', 'basic')", context);
  set('permissionClientType', 'pc-client');
  resolve({status: 'success', data: {items: [{client_type: 'android-client', package_type: 'basic', permissions: {auto_use: {daily_count: 999}}}]}});
  await pending;
  assert.equal(fields.get('androidDailyCount').value, '3');
});

test('Android-only permissions render without browser feature fields', () => {
  const {context, fields} = app();
  vm.runInContext("renderPermissionsList([{client_type:'android-client', package_type:'basic', permissions:{auto_use:{enabled:true,daily_count:3,device_time:20}}}])", context);
  assert.match(fields.get('permissionsListContainer').innerHTML, /Android客户端/);
  assert.match(fields.get('permissionsListContainer').innerHTML, /单次分钟：20/);
  const html = fs.readFileSync(path.join(__dirname, '../popup.html'), 'utf8');
  assert.equal((html.match(/value="android-client"/g) || []).length, 3);
});
