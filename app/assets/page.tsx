/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

// app/assets/page.tsx
'use client';
import { useApiStatus } from './hooks/useApiStatus';
import { useAssets } from './hooks/useAssets';
import { AssetPage } from './AssetPage/AssetPage';
import { LoadingScreen } from './components/LoadingScreen';
import ConnectPage from './connect/page';

export default function AssetsPage() {
  const { hasApi, isLoading: apiLoading, connect, disconnect } = useApiStatus();
  const { assets, stats, isLoading: assetsLoading, loadAssets } = useAssets();

  // 加载中状态
  if (apiLoading) {
    return <LoadingScreen message="检查API状态..." />;
  }

  // 未连接API状态
  if (hasApi === false) {
    return (
      <ConnectPage 
        onConnect={connect} 
        onDemoMode={() => {
          // 使用演示数据
          connect({ apiKey: 'demo', apiSecret: 'demo', exchange: 'demo' });
        }}
      />
    );
  }

  // 已连接API状态
  return (
    <AssetPage
      stats={stats}
      assets={assets}
      onRefresh={loadAssets}
      onDisconnect={disconnect}
      isLoading={assetsLoading}
    />
  );
}