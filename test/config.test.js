const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  DEFAULT_CONFIG,
  normalizeConfig,
  loadConfig,
  saveConfig,
} = require('../src/config');

function tmpFile() {
  return path.join(
    os.tmpdir(),
    `solo-disguise-${Date.now()}-${Math.random().toString(16).slice(2)}.json`
  );
}

test('normalizeConfig 用默认值补齐缺失字段', () => {
  const cfg = normalizeConfig({ docName: '我的笔记.docx' });
  assert.strictEqual(cfg.docName, '我的笔记.docx');
  assert.strictEqual(cfg.appName, DEFAULT_CONFIG.appName);
  assert.strictEqual(cfg.disguise, DEFAULT_CONFIG.disguise);
});

test('normalizeConfig 忽略非法输入并回退默认', () => {
  assert.deepStrictEqual(normalizeConfig(null), DEFAULT_CONFIG);
  assert.deepStrictEqual(normalizeConfig('x'), DEFAULT_CONFIG);
});

test('normalizeConfig 对错误类型的字段回退默认', () => {
  const cfg = normalizeConfig({ docName: 123, disguise: 'yes' });
  assert.strictEqual(cfg.docName, DEFAULT_CONFIG.docName);
  assert.strictEqual(cfg.disguise, DEFAULT_CONFIG.disguise);
});

test('loadConfig 文件不存在时返回默认配置', () => {
  assert.deepStrictEqual(loadConfig(tmpFile()), DEFAULT_CONFIG);
});

test('loadConfig 遇到损坏 JSON 时返回默认配置', () => {
  const f = tmpFile();
  fs.writeFileSync(f, '{ not json');
  try {
    assert.deepStrictEqual(loadConfig(f), DEFAULT_CONFIG);
  } finally {
    fs.rmSync(f, { force: true });
  }
});

test('saveConfig 与 loadConfig 往返保持一致', () => {
  const f = tmpFile();
  const input = { docName: '季度汇报.docx', appName: 'WPS 文字', disguise: false };
  try {
    saveConfig(f, input);
    assert.deepStrictEqual(loadConfig(f), input);
  } finally {
    fs.rmSync(f, { force: true });
  }
});
