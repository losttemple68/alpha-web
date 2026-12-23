/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

/**
 * 顶部红色失败告警弹窗
 */
export function showErrorAlert(message: string) {
  // 创建顶部悬浮红色提示
  const alertDiv = document.createElement('div');
  alertDiv.style.cssText = `
    position: fixed;
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #f5222d;
    color: #fff;
    padding: 12px 24px;
    border-radius: 6px;
    z-index: 99999;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  alertDiv.innerText = message;
  document.body.appendChild(alertDiv);

  // 3秒后自动关闭
  setTimeout(() => {
    alertDiv.remove();
  }, 3000);
}

/**
 * 成功提示
 */
export function showSuccessAlert(message: string) {
  const alertDiv = document.createElement('div');
  alertDiv.style.cssText = `
    position: fixed;
    top: 16px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #52c41a;
    color: #fff;
    padding: 12px 24px;
    border-radius: 6px;
    z-index: 99999;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  alertDiv.innerText = message;
  document.body.appendChild(alertDiv);

  setTimeout(() => {
    alertDiv.remove();
  }, 3000);
}