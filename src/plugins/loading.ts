// @unocss-include
import { getRgb } from '@sa/color';
import { DARK_CLASS } from '@/constants/app';
import { localStg } from '@/utils/storage';
import { toggleHtmlClass } from '@/utils/common';
import { $t } from '@/locales';
import '@/styles/scss/loading.scss';

/**
 * 根据主题设置计算实际的暗黑模式状态
 * 与 store/modules/theme/index.ts 中的 darkMode 计算逻辑保持一致
 * @returns 是否为暗黑模式
 */
export function computeDarkMode(): boolean {
  const themeSettings = localStg.get('themeSettings');
  const themeScheme = themeSettings?.themeScheme || 'light';

  if (themeScheme === 'auto') {
    // 自动模式：跟随系统主题
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  return themeScheme === 'dark';
}

export function setupLoading() {
  const app = document.getElementById('app');

  const themeColor = localStg.get('themeColor') || '#2080f0';
  // 使用与 store 一致的计算逻辑，确保新标签页主题正确
  const darkMode = computeDarkMode();
  const { r, g, b } = getRgb(themeColor);

  const primaryColor = `--primary-color: ${r} ${g} ${b}`;

  if (darkMode) {
    toggleHtmlClass(DARK_CLASS).add();
  } else {
    // 确保亮色模式时移除 dark 类（处理缓存的旧状态）
    toggleHtmlClass(DARK_CLASS).remove();
  }

  const loading = `
<div class="fixed-center flex-col bg-layout" style="${primaryColor}">
  <div class="my-52px h-120px w-120px">
    <!-- From Uiverse.io by SchawnnahJ -->
    <div class="loader"></div>
  </div>
  <h2 class="text-30px text-primary-400 font-500">${$t('system.title')}</h2>
</div>`;

  if (app) {
    app.innerHTML = loading;
  }
}
