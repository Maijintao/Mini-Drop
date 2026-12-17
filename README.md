# Mini-Drop 性能分析与持续剖析平台

> 此为答辩前最终版本

Mini-Drop 是一套面向生产环境的分布式系统性能分析与持续剖析（Continuous Profiling）平台，支持对多主机、多语言服务进行低开销采样、调用栈还原、交互式火焰图可视化、热点 TopN 统计以及时间窗对比分析。

---

## 界面与火焰图效果展示

### 1. 全局主机与服务 Dashboard
集中展示纳管主机列表、在线状态、采集器能力（按需采样 / `pprof` / Native Continuous Profiling）及快速检索入口。

![主机与服务 Dashboard](assets/screenshots/01-dashboard.png)

### 2. 主机性能中心
聚合单台主机的运行状态、资源概览、按需任务记录、周期调度计划与持续剖析会话。

![主机性能中心](assets/screenshots/02-host-detail-flamegraph.png)

### 3. Native Continuous Profiling 交互式火焰图与热点 TopN
支持按时间窗口、语言、进程（`comm`）与栈视图（混合栈 / 用户栈 / 内核栈）实时过滤，提供采集覆盖度条、D3 交互式火焰图缩放检索及函数自身/累计耗时 TopN 排行。

![交互式火焰图与热点 TopN](assets/screenshots/03-profiles-flamegraph.png)

---

## 核心能力

- **多引擎与多语言采集**：支持 `perf_event`（CPU 混合栈）、eBPF（IO / 调度延迟直方图）、Go `pprof`、Java `async-profiler`、Python `py-spy` 等多种采集器。
- **持续剖析与冷热分层**：采集端按时间窗口聚合采样批次并压缩上传，`apiserver` 支持热点摘要实时入库与 Parquet / 对象存储冷层归档。
- **交互式可视化分析**：基于 React + `d3-flame-graph` + Web Worker 构建，支持大节点火焰图流畅缩放、关键字高亮定位、TopN 榜单与多时间窗 Diff 对比。
- **周期调度与哨兵规则**：支持 Cron / 固定间隔自动触发深度采样，并可配置异常阈值哨兵规则进行自动诊断留存。

---

## 系统架构与目录说明

```text
Mini-Drop/
├── drop/               # C++ 采集端与控制中心（drop_agent / drop_server / Protobuf）
├── apiserver/          # Go 后端网关与控制面（Gin / GORM / PostgreSQL / MinIO / gRPC）
├── analysis/           # Python 离线分析服务（符号化、火焰图构建、热点归因、pprof 解析）
├── web_frontend/       # React 前端控制台（Dashboard、主机详情、交互式火焰图、Diff）
├── deploy/             # Kubernetes 部署清单模板
├── scripts/            # 运维、验收与构建辅助脚本
├── docker-compose.yml  # 全栈容器编排配置
└── Makefile            # 常用测试、健康检查与演示命令
```

---

## 快速启动

### 方式一：容器编排全栈启动

```bash
docker compose up -d
```

### 方式二：本地开发模式启动（前端 + Go 后端）

1. **启动依赖**（PostgreSQL 与 MinIO）：
   - PostgreSQL 监听 `5432`（配置见 `apiserver/apiserver.yaml` 或通过 `PG_DSN` 环境变量覆盖）
   - MinIO 监听 `9000`
2. **启动后端 `apiserver`**（默认监听 `8191`）：
   ```bash
   cd apiserver
   go run . -c apiserver.yaml
   ```
3. **启动前端 `web_frontend`**（默认监听 `3000`，自动代理 `/api` 至 `8191`）：
   ```bash
   cd web_frontend
   npm install
   npm start
   ```
