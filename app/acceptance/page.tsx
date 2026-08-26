import type { Metadata } from 'next';
import { PageFooter, SiteShell } from '../components/site-shell';

export const metadata: Metadata = { title: '验收清单' };
const toc=[{id:'g0',label:'G0 范围与权利'},{id:'g1',label:'G1 源码与构建'},{id:'g2a',label:'G2-A Codex/RA'},{id:'g2b',label:'G2-B ACP'},{id:'g3',label:'G3 内部集成'},{id:'g4',label:'G4 ReasLab E2E'}];
const groups=[
  {id:'g0',k:'G0',title:'路线、范围与权利',items:['delivery.yaml.route 已冻结为两条标准路线之一','Agent stable ID、版本、能力、non-goals 和交付边界已冻结','完整可维护源码与所需维护权已确认','ReasLab / RA / IIPE 源码、生产配置与其他 Agent 信息不对外','数据、模型权重、许可证和外部服务条件已确认','所有 P0 风险已关闭']},
  {id:'g1',k:'G1',title:'源码与构建',items:['精确 source commit、签名 release/tag 和 checksums 已提交','instructions、roles、skills、tools 和 orchestration 完整','构建脚本、CI、依赖 manifest 与 lockfiles 完整','配置 schema、默认值和非敏感变量说明完整','unit、integration、contract、negative 和安全测试完整','SBOM、licenses、notices 与 source inventory 完整','非原作者从 clean checkout 完成 build/test/package/run','不存在个人路径、隐藏私服、真实 Secret 或客户数据']},
  {id:'g2a',k:'G2-A',title:'Codex / RA 路线',items:['AGENTS.md 在 clean-room Codex 中被发现且无冲突','skills、scripts、references 和 assets 完整','.codex/config.toml.example 不含 Secret；MCP 有源码/版本/mock','agent.yaml 只声明实际支持的公开能力','compatibility-map 覆盖全部产品对象','每个 mapped 项有内部 adapter owner 与验收案例','local_only / reaslab_only 差异已有用户说明','成功、输入不足、工具失败和取消案例通过']},
  {id:'g2b',k:'G2-B',title:'ACP 路线',items:['agent-card.yaml 与 acp-profile.yaml 和实现一致','镜像支持目标架构与非 root 用户','workdir 与 command 可由 docker exec -i 启动','stdout 仅 JSON-RPC JSONL；日志仅 stderr','initialize/authenticate/new/load/prompt/cancel 全部通过','ContentBlock、update 顺序和 stopReason 合规','request 与 notification 两种 cancel 均通过','session/load 恢复真实或稳定失败','Provider 模式、未知 _meta 和凭据生命周期已验证','多 session、错误隔离、重启与幂等风险已验证']},
  {id:'g3',k:'G3',title:'内部集成',items:['外部团队未获得 RA / IIPE 源码或内部仓库访问','RA adapter 或 ACP 注册仅在内部仓库完成','source、internal revision、image digest 与 profile digest 可对应','平台使用精确 image digest，不仅使用浮动 tag','workspace、UID/GID、workdir、command 与网络策略已记录','Secret 不进入历史、日志、错误、产物或命令行']},
  {id:'g4',k:'G4',title:'ReasLab E2E',items:['真实 UI → BE → container → Agent 链路通过','成功、refusal、输入错误、内部失败、timeout 与 cancel 通过','两用户、两项目、并发 session 的状态与凭据隔离通过','工具状态、文件修改、产物 MIME/hash 和 partial 标识正确','Agent 名称、作者、版本、限制与免责声明正确','进程重启和 session 恢复/失败语义正确','回滚到上一精确版本通过','外部修复证据充分，但没有泄露内部实现']},
];

export default function Acceptance(){return <SiteShell toc={toc}><article className="doc-inner content">
  <p className="eyebrow">Production Readiness</p><h1>接入验收清单</h1><p className="lead">填写规则：已提供、未提供或 N/A（附理由）。任何项都不得留空；P0 未关闭时不得进入生产。</p>
  <div className="callout warn"><p className="callout-title">验收原则</p><p>页面能完成一次对话、构建成功或镜像已上传，都不能单独作为接入完成证据。验收必须绑定精确来源链和真实运行环境。</p></div>
  {groups.map(group=><section className="content-section" id={group.id} key={group.id}><p className="section-kicker">{group.k} · Acceptance Gate</p><h2>{group.title}</h2><ul className="checklist">{group.items.map(item=><li key={item}>{item}</li>)}</ul></section>)}
  <section className="content-section"><p className="section-kicker">Decision</p><h2>生产决策</h2><ul className="checklist"><li>验收报告记录精确版本、环境、数据范围、时间与 owner</li><li>无未关闭 P0；P1 有期限、缓解和最终风险接受人</li><li>产品、工程、平台、安全/数据负责人已签字</li><li>支持 SLA、升级窗口、漏洞通知、停服与离场方案已确认</li></ul></section>
  <PageFooter />
  </article></SiteShell>}
