/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

'use client';
import { Clock } from 'lucide-react';
import { ViewMode, VISIBLE_VIEW_CONFIG } from '@/app/crypto-strategies/strategy.config';
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'crypto_strategy_view_mode';

interface ControlBarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export function ControlBar({
  viewMode,
  onViewModeChange
}: ControlBarProps) {
  // 挂载时从 localStorage 读取，通知父组件更新viewMode
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        onViewModeChange(saved as ViewMode);
      }
    } catch {
      // ignore localStorage error
    }
  }, [onViewModeChange]);

  const handleChange = (mode: ViewMode) => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore
    }
    onViewModeChange(mode);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">导航菜单</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VISIBLE_VIEW_CONFIG.map(option => {
              const isActive = viewMode === option.id;
              const IconComp = option.Icon;
              return (
                <button
                  key={option.id}
                  onClick={() => handleChange(option.id)}
                  className={`flex items-start p-5 rounded-xl transition-all duration-200 hover:scale-[1.02] hover:shadow-lg cursor-pointer border-2 ${
                    isActive
                      ? `shadow-lg ${option.bgColor} ${option.borderColor}`
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className={`p-3 rounded-lg ${isActive ? option.bgColor : 'bg-gray-100'}`}>
                    <div className={isActive ? option.iconColor : 'text-gray-500'}>
                      <IconComp className="w-5 h-5 mr-2" />
                    </div>
                  </div>
                  <div className="ml-4 text-left">
                    <h4 className={`font-semibold ${isActive ? option.textColor : 'text-gray-800'}`}>
                      {option.label}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">{option.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                <span className="text-sm text-gray-600">系统运行正常</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                <span className="text-sm text-gray-600">数据实时同步</span>
              </div>
            </div>
            <div className="flex items-center text-sm text-gray-600" suppressHydrationWarning>
              <Clock className="w-4 h-4 mr-2" />
              更新于: {new Date().toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
