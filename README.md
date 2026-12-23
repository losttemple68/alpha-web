# alpha-web
> Next.js 量化交易系统 Web 前端控制台，配合 alpha-chain-x 策略引擎使用

| 策略详情 | 策略详情 |
| ---- | ---- |
| ![策略详情](docs/assets/strategy-1.png) | ![策略详情](docs/assets/strategy-2.png) |
| ![策略详情](docs/assets/strategy-3.png) | ![策略详情](docs/assets/strategy-4.png) |
| ![回测](docs/assets/backtest-1.png) |  ![回测](docs/assets/backtest-2.png) | |


## 简介
alpha-web 是 `alpha_chain_x` 的配套前端管理面板，用于可视化管理量化策略、查看交易数据与回测报告。

## 功能清单
- 策略实例管理：启停、参数查看、运行状态监控
- 实时盈亏、已实现收益统计面板
- 成交记录、策略日志查询
- 回测任务提交、权益曲线与指标报告

## 技术栈
- 框架：Next.js（Standalone 打包）
- UI：React
- 通信：HTTPs
- 运行托管：pm2
- 反向代理：Nginx

## 配套项目
- 策略引擎：[losttemple68/alpha_chain_x](https://github.com/losttemple68/alpha_chain_x)

## 注意事项
- 环境变量 `NEXT_PUBLIC_BASE_URL` 在打包阶段固化，修改后需要重新 build
- 生产推荐使用 Nginx 反向代理
- 部署步骤参考：[develop.md](./develop.md)
