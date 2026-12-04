const test = require('node:test');
const assert = require('node:assert');
const {
  buildWindowTitle,
  buildDisguiseCss,
  DEFAULT_DOC_NAME,
  DEFAULT_APP_NAME,
} = require('../src/disguise');

test('buildWindowTitle 组合文档名与程序名', () => {
  assert.strictEqual(
    buildWindowTitle({ docName: '季度总结.docx', appName: 'Microsoft Word' }),
    '季度总结.docx - Microsoft Word'
  );
});

test('buildWindowTitle 缺省字段回退到默认文档名', () => {
  const expected = `${DEFAULT_DOC_NAME} - ${DEFAULT_APP_NAME}`;
  assert.strictEqual(buildWindowTitle(), expected);
  assert.strictEqual(buildWindowTitle({}), expected);
  assert.strictEqual(buildWindowTitle(null), expected);
});

test('buildDisguiseCss 输出白纸文档样式', () => {
  const css = buildDisguiseCss();
  assert.match(css, /serif/);
  assert.match(css, /#fff|#ffffff|white/i);
});

test('buildDisguiseCss 隐藏微信读书身份标识元素', () => {
  const css = buildDisguiseCss();
  assert.match(css, /display:\s*none/);
});

test('buildDisguiseCss 让正文以居中纸张呈现', () => {
  const css = buildDisguiseCss();
  assert.match(css, /max-width/);
  assert.match(css, /margin/);
});
