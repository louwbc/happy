'use strict';

const DEFAULT_DOC_NAME = '季度工作总结.docx';
const DEFAULT_APP_NAME = 'Microsoft Word';

/**
 * 生成用于窗口标题栏 / 任务栏的伪装标题。
 * 缺失或非法的字段回退到默认值，保证标题始终像一份办公文档。
 */
function buildWindowTitle(config) {
  const cfg = config && typeof config === 'object' ? config : {};
  const docName =
    typeof cfg.docName === 'string' && cfg.docName.trim()
      ? cfg.docName
      : DEFAULT_DOC_NAME;
  const appName =
    typeof cfg.appName === 'string' && cfg.appName.trim()
      ? cfg.appName
      : DEFAULT_APP_NAME;
  return `${docName} - ${appName}`;
}

/**
 * 中等程度伪装样式：把微信读书的彩色阅读界面改成一张居中的 A4 白纸文档，
 * 并隐藏顶栏、社交、推荐等会暴露身份的元素。
 *
 * 注意：微信读书网页的 DOM class 会随版本变化，若某些元素没被隐藏，
 * 可在 DevTools 里查看实际结构后，往下面的选择器里补充。
 */
function buildDisguiseCss() {
  return `
:root {
  --disguise-paper: #ffffff;
  --disguise-ink: #1f1f1f;
  --disguise-desk: #eceff1;
}

/* 桌面底色，突出中间的白纸 */
html, body {
  background: var(--disguise-desk) !important;
}

/* 隐藏暴露身份的顶栏、社交、推荐等元素 */
.readerTopBar,
.readerNavBar,
.chapterRecommend,
.wr_whiteTheme .readerTopBar,
[class*="topBar"],
[class*="TopBar"],
[class*="social"],
[class*="footer"] {
  display: none !important;
}

/* 正文容器变成居中的 A4 白纸 */
.readerChapterContent,
[class*="readerChapterContent"] {
  background: var(--disguise-paper) !important;
  max-width: 760px !important;
  margin: 40px auto !important;
  padding: 56px 64px !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .12) !important;
  font-family: Georgia, "Songti SC", "SimSun", serif !important;
  color: var(--disguise-ink) !important;
  line-height: 1.9 !important;
}

/* 正文里的文字统一成衬线字体、深灰墨色 */
.readerChapterContent p,
.readerChapterContent span,
.readerChapterContent div {
  font-family: Georgia, "Songti SC", "SimSun", serif !important;
  color: var(--disguise-ink) !important;
}
`;
}

module.exports = {
  DEFAULT_DOC_NAME,
  DEFAULT_APP_NAME,
  buildWindowTitle,
  buildDisguiseCss,
};
