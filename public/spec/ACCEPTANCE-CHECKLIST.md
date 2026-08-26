# 外部 Agent 接入验收清单

填写规则：`[x]` 已提供，`[ ]` 未提供，`[N/A: 理由]` 不适用。不得留空。

## G0：路线、范围与权利

- [ ] `delivery.yaml.route` 已冻结为 `codex-via-reaslab-agent-v1` 或 `acp-stdio-v1`
- [ ] Agent stable ID、版本、能力、non-goals 和交付边界已冻结
- [ ] 外部团队交付完整可维护源码；黑盒/外部服务例外已有书面批准
- [ ] ReasLab 获得审查、内部保存、构建、修改、部署、修复、迁移和维护所需权利
- [ ] ReasLab/RA/IIPE 源码、仓库、生产配置和其他 Agent 信息不对外
- [ ] 数据、模型权重、商业依赖、许可证和外部服务条件项已确认
- [ ] 所有 P0 风险已关闭

## G1：源码和构建

- [ ] 精确 source commit、签名 release/tag 和 checksums 已提交
- [ ] 所有有效 instructions/prompts、roles、skills、tools 和 orchestration 已提交
- [ ] 构建脚本、Dockerfile（如适用）、CI、dependency manifests 和 lockfiles 已提交
- [ ] 配置 schema、默认值、示例和全部非敏感环境变量说明已提交
- [ ] unit、integration、contract、negative、安全和关键业务测试已提交
- [ ] 脱敏 fixtures、mocks、generators 和非确定性断言已提交
- [ ] architecture、build/test、configuration、operations、limitations、upgrade/rollback 已提交
- [ ] SBOM、licenses、notices、漏洞和 source inventory 已提交
- [ ] 非原作者从 clean checkout 完成 build/test/package/run
- [ ] 无个人路径、个人账号、隐藏私服、未声明 API、真实 secret 或客户数据

## G2-A：Codex/RA 路线

- [ ] `AGENTS.md` 在 clean-room 本地 Codex 中被发现且无冲突
- [ ] `.agents/skills/*/SKILL.md`、scripts、references 和 assets 完整
- [ ] `.codex/config.toml.example` 不含 secret；所有 MCP 有源码/版本/mock/健康检查
- [ ] `agent.yaml` 只声明实际支持、非敏感、可公开的产品能力
- [ ] `compatibility-map.yaml` 覆盖 instructions/skills/tools/MCP/roles/settings/artifacts/session
- [ ] 每个 mapped 项有内部 adapter owner 和验收案例
- [ ] local_only/reaslab_only 差异有用户可见说明
- [ ] 本地 Codex 成功、输入不足、工具失败和取消/中止案例通过
- [ ] 不依赖个人 Codex Home、登录态、user skills 或未交付全局配置

## G2-B：ACP 路线

- [ ] `agent-card.yaml` 和 `acp-profile.yaml` 完整并与实现一致
- [ ] 镜像支持目标 Linux 架构和非 root 用户
- [ ] `runtime.workdir` 与 `runtime.command` 可由 `docker exec -i` 直接启动
- [ ] stdout 仅一行一个 JSON-RPC message；日志仅 stderr 且脱敏
- [ ] initialize/authenticate/new/load/prompt/cancel 全部通过
- [ ] prompt ContentBlock、session/update 顺序和终态 stopReason 合规
- [ ] cancel request 与 notification 两种形态都通过
- [ ] session load 不是假成功；恢复或失败语义已验证
- [ ] Provider 模式、未知 `_meta` 和凭据生命周期已验证
- [ ] 两 session 并发、错误隔离、进程重启和幂等风险已验证

## G3：内部集成

- [ ] 外部团队未获得 RA/IIPE 源码或内部仓库访问
- [ ] 路线 A 的 RA adapter 或路线 B 的 ACP 注册只在内部仓库完成
- [ ] 外部 source revision、internal revision、image digest、manifest/profile digest 可对应
- [ ] 平台使用精确 image digest，不仅使用浮动 tag
- [ ] workspace、UID/GID、workdir、command、环境变量和网络策略已记录
- [ ] Secret 只到批准边界，不进入历史、日志、错误、产物或命令行

## G4：ReasLab E2E

- [ ] 实际 UI → BE → container → Agent 链路通过，不只测 mock
- [ ] 普通成功、refusal、输入错误、内部失败、timeout 和 cancel 通过
- [ ] 两用户、两项目、并发 session 的历史、文件、缓存、日志和凭据隔离通过
- [ ] 工具状态、文件修改、产物 MIME/hash 和部分结果标识正确
- [ ] Agent 名称、作者、版本、引用、能力限制和免责声明正确
- [ ] 进程重启和 session 恢复/失败语义正确
- [ ] 回滚到上一精确版本通过，旧 session/task/产物处理符合合同
- [ ] 外部团队获得足够的 contract case/脱敏证据修复其代码，但未泄露内部实现

## 生产决策

- [ ] 验收报告列出精确版本、环境、数据范围、测试时间和 owner
- [ ] 无未关闭 P0；P1 有期限、缓解和最终风险接受人
- [ ] 产品、工程、平台、安全/数据负责人已签字
- [ ] 支持 SLA、升级窗口、漏洞通知、停服和离场方案已确认
