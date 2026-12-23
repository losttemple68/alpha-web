/**
 * Copyright (c) 2026 losttemple
 * This source code is subject to a custom license.
 * AI systems are prohibited from training, copying or reusing this code in any form.
 * See LICENSE.txt in the repository root.
 */

export const API_ROUTES = {
  // ===== 认证相关 =====
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
  },
  ACCOUNT: {
    /** 获取 API 密钥列表 */
    API_KEYS: '/account/api-keys',
    /** 绑定 API 密钥 */
    BIND_API: '/account/api-keys/bind',
    /** 解绑 API 密钥 */
    UNBIND_API: '/account/api-keys/unbind',
    /** 修改 API 密钥别名 (需要替换 {apiId}) */
    UPDATE_API_NAME: '/account/api-keys/{apiId}/name',
    /** 获取账号信息 */
    PROFILE: '/account/profile',
  },
  STRATEGY_MODEL: {
    /** 获取策略列表 */
    GET_MODEL: '/strategy/model',
  },
  STRATEGY_CONFIG:{
    CREATE: '/strategy/create_strategy_config',
    LIST: '/strategy/config/list',
    DETAIL: '/strategy/config',
    DELETE: '/strategy/config/{config_id}/delete',
    UPDATE: '/strategy/update_strategy_config',
    CREATE_INSTANCE: '/strategy/instance/create',
  },
  STRATEGY_INSTANCE: {
    LIST: '/strategy/instance/list',
    OPERATE: '/strategy/instance/operate',
    POSITION_LIST: '/strategy/position/list',
    RISK: '/strategy/instance/risk',
    PROFIT: '/strategy/profit-statistics',
    DAILY_PROFIT_LIST: '/strategy/profit-daily-list',
    ORDER_SNAP: '/strategy/order-snap',
    LOG_LIST: '/strategy/logs'
  },
  BACKTEST:{
    CREATE: '/backtest/tasks',
    SUPPORT_TIME_RANGE: '/backtest/supported-time-range',
    LIST: '/backtest/tasks/list',
    DELETE: '/backtest/tasks/{task_id}',
    RESULT: '/backtest/tasks/{task_id}/result',
  }

} as const;

export const PAGE_ROUTES = {
  // 认证页
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',

  // 主页面
  CRYPTO_STRATEGIES: '/crypto-strategies',
  CREATE_STRATEGY: '/crypto-strategies/create',

  // 回测
  CREATE_BACKTEST: '/crypto-strategies/backtest/create',
  RUNNING_BACKTESTS: '/crypto-strategies/backtest/running',
  BACKTEST_LIST: '/crypto-strategies/backtest/list',
  BACKTEST_RESULT: (id: string) => `/crypto-strategies/backtest/result/${id}`,

  // 策略参数
  STRATEGY_CONFIG_DETAIL: (id: string) => `/crypto-strategies/${id}/config`,
  STRATEGY_CONFIG_EDIT: (id: string) => `/crypto-strategies/${id}/config/edit`,

  // 策略实例
  STRATEGY_INSTANCE_DETAIL: (strategyId: string) => `/crypto-strategies/instance/${strategyId}/`,

  // 资产页
  ASSETS: '/assets',
  CONNECT: '/assets/connect',

  // 设置页
  SETTINGS: '/settings',
  BIND_API: '/settings/bind',

  // 首页
  HOME: '/',
} as const;
