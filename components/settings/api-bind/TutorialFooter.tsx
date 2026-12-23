/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

const BINANCE_API_TUTORIAL = 
  'https://www.binance.com/zh-CN/support/faq/how-to-create-api-keys-on-binance-360002502072';

export default function TutorialFooter() {
  return (
    <div className="mt-6 text-center text-sm text-gray-500">
      <p>
        如何获取API密钥？
        <a
          href={BINANCE_API_TUTORIAL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline ml-1"
        >
          查看教程
        </a>
      </p>
    </div>
  );
}
