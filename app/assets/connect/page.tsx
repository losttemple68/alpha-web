/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';

import { Link as LinkIcon, AlertCircle } from 'lucide-react';
import { ApiForm } from './ApiForm';
import { PermissionInfo } from './PermissionInfo';

interface ConnectPageProps {
  onConnect: (config: { apiKey: string; apiSecret: string; exchange: string }) => void;
  onDemoMode?: () => void;
}

// 去掉前面的 export，最后 default 导出
function ConnectPage({ onConnect, onDemoMode }: ConnectPageProps) {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* 图标和标题 */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <LinkIcon className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">连接交易账户</h1>
            <p className="text-gray-600 mt-2">连接到您的交易所查看资产</p>
          </div>

          {/* 警告信息 */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 shrink-0" />
              <div>
                <p className="text-sm text-yellow-800 font-medium">需要API密钥</p>
                <p className="text-sm text-yellow-700 mt-1">
                  连接API密钥以查看您的资产数据和交易历史
                </p>
              </div>
            </div>
          </div>

          {/* API表单 */}
          <ApiForm onConnect={onConnect} onDemoMode={onDemoMode} />

          {/* 权限说明 */}
          <PermissionInfo />

          {/* 帮助链接 */}
          <div className="mt-6 pt-6 border-t text-center">
            <p className="text-sm text-gray-500">
              不知道如何获取API密钥？
              <a href="#" className="text-blue-600 hover:text-blue-700 ml-1">
                查看帮助文档
              </a>
            </p>
          </div>
        </div>

        {/* 安全提示 */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>您的API密钥将安全地存储在本地浏览器中</p>
        </div>
      </div>
    </div>
  );
}

export default ConnectPage;
