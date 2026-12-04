'use strict';

const fs = require('node:fs');
const { DEFAULT_DOC_NAME, DEFAULT_APP_NAME } = require('./disguise');

const DEFAULT_CONFIG = Object.freeze({
  docName: DEFAULT_DOC_NAME,
  appName: DEFAULT_APP_NAME,
  disguise: true,
});

/**
 * 把任意输入规整成一份合法配置：缺失或类型错误的字段用默认值补齐。
 */
function normalizeConfig(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    docName:
      typeof source.docName === 'string' && source.docName.trim()
        ? source.docName
        : DEFAULT_CONFIG.docName,
    appName:
      typeof source.appName === 'string' && source.appName.trim()
        ? source.appName
        : DEFAULT_CONFIG.appName,
    disguise:
      typeof source.disguise === 'boolean'
        ? source.disguise
        : DEFAULT_CONFIG.disguise,
  };
}

/**
 * 读取配置文件；文件不存在或内容损坏时返回默认配置。
 */
function loadConfig(filePath) {
  try {
    const text = fs.readFileSync(filePath, 'utf8');
    return normalizeConfig(JSON.parse(text));
  } catch (err) {
    return { ...DEFAULT_CONFIG };
  }
}

/**
 * 写出配置（先规整再落盘），返回实际写入的配置对象。
 */
function saveConfig(filePath, config) {
  const normalized = normalizeConfig(config);
  fs.writeFileSync(filePath, JSON.stringify(normalized, null, 2), 'utf8');
  return normalized;
}

module.exports = {
  DEFAULT_CONFIG,
  normalizeConfig,
  loadConfig,
  saveConfig,
};
