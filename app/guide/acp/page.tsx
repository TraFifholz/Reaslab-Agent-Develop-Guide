import type { Metadata } from 'next';
import Link from 'next/link';
import { CodeBlock } from '../../components/code-block';
import { PageFooter, SiteShell } from '../../components/site-shell';

export const metadata: Metadata = { title: '其他 Agent 通过 ACP 接入' };
const toc=[{id:'profile',label:'协议基线'},{id:'methods',label:'方法与会话'},{id:'prompt',label:'Prompt 与更新'},{id:'provider',label:'Provider 与凭据'},{id:'runtime',label:'容器运行合同'},{id:'tests',label:'Conformance 测试'}];
const initialize=`{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":1,"clientCapabilities":{"fs":{"readTextFile":false,"writeTextFile":false},"terminal":false}}}
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":1,"agentCapabilities":{"loadSession":true,"promptCapabilities":{"audio":false,"embeddedContext":true,"image":false}}}}`;
const prompt=`{"jsonrpc":"2.0","id":5,"method":"session/prompt","params":{"sessionId":"8cf941a4-...","prompt":[{"type":"text","text":"Summarize the project."}],"_meta":{"modelId":"auto","agentID":"example-agent"}}}
{"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"8cf941a4-...","update":{"sessionUpdate":"agent_message_chunk","content":{"type":"text","text":"The project contains..."}}}}
{"jsonrpc":"2.0","id":5,"result":{"stopReason":"end_turn"}}`;

export default function AcpGuide(){return <SiteShell toc={toc}><article className="doc-inner content">
  <p className="eyebrow">Route B · acp-stdio-v1</p><h1>其他 Agent<br />通过 ACP 接入</h1>
  <p className="lead">Agent 保留自己的规划循环、会话状态机和模型编排，通过固定的 JSON-RPC/stdio 合同与 ReasLab 通信。</p>

  <section className="content-section" id="profile"><p className="section-kicker">01 · Protocol Profile</p><h2>ReasLab ACP Profile 1</h2>
    <p><span className="status-tag">BASELINE</span> ACP <code className="inline">protocolVersion: 1</code>，JSON-RPC 2.0，UTF-8 JSONL over stdin/stdout。stdout 只能输出协议消息；所有脱敏日志写入 stderr。</p>
    <div className="table-wrap"><table><thead><tr><th>层</th><th>固定要求</th></tr></thead><tbody><tr><td>Framing</td><td>每行一个完整 JSON-RPC message；不得 pretty-print、多行或输出 banner</td></tr><tr><td>关联</td><td>response.id 与 request.id 精确对应；notification 不返回 response</td></tr><tr><td>错误</td><td>-32601 未知方法；-32602 非法参数；-32603 或冻结的安全错误码</td></tr><tr><td>顺序</td><td>同一 session update 保序；prompt 终态在最后一个 update 之后</td></tr></tbody></table></div>
    <CodeBlock label="initialize.jsonl">{initialize}</CodeBlock>
  </section>

  <section className="content-section" id="methods"><p className="section-kicker">02 · Methods</p><h2>生产接入的 BASELINE 方法</h2>
    <div className="table-wrap"><table><thead><tr><th>方向</th><th>方法</th><th>合同</th></tr></thead><tbody>
      <tr><td>Client → Agent</td><td>initialize</td><td>协商 protocolVersion 与真实能力</td></tr><tr><td>Client → Agent</td><td>authenticate</td><td>无独立登录时也兼容 llm-gateway 空结果</td></tr><tr><td>Client → Agent</td><td>session/new</td><td>返回唯一、隔离的 sessionId</td></tr><tr><td>Client → Agent</td><td>session/load</td><td>真实恢复或稳定失败，不得虚报成功</td></tr><tr><td>Client → Agent</td><td>session/prompt</td><td>接受 ContentBlock 数组并流式更新</td></tr><tr><td>Client → Agent</td><td>session/cancel</td><td>同时兼容 request 与 notification</td></tr><tr><td>Agent → Client</td><td>session/update</td><td>至少支持 agent_message_chunk 文本输出</td></tr>
    </tbody></table></div>
    <p><span className="status-tag optional">OPTIONAL</span> set_mode、MCP、client fs/terminal、permission request；<span className="status-tag reserved">RESERVED</span> task ID、事件 cursor/replay、断线无损续流和跨进程未完成任务恢复。</p>
  </section>

  <section className="content-section" id="prompt"><p className="section-kicker">03 · Prompt Lifecycle</p><h2>Prompt、更新和终态</h2>
    <p><code className="inline">prompt</code> 必须是 ContentBlock 数组；文本为基础能力。未知或 UI 不展示的 update 不能承载唯一答案，用户必须能从 <code className="inline">agent_message_chunk</code> 和 prompt 终态理解结果。</p>
    <CodeBlock label="prompt-success.jsonl">{prompt}</CodeBlock>
    <p>允许的 stopReason：<code className="inline">end_turn</code>、<code className="inline">max_tokens</code>、<code className="inline">max_turn_requests</code>、<code className="inline">refusal</code>、<code className="inline">cancelled</code>。</p>
    <h3>取消</h3><p>必须接受带 id 的 request 和无 id 的 notification；停止模型流、子进程、网络调用与可停止作业。被取消的 prompt 终态应为 <code className="inline">cancelled</code>，部分产物必须标记 incomplete/partial。</p>
  </section>

  <section className="content-section" id="provider"><p className="section-kicker">04 · Provider Contract</p><h2>两种 Provider 模式，v0.1 不接受隐式混合</h2>
    <div className="table-wrap"><table><thead><tr><th>模式</th><th>行为</th><th>凭据边界</th></tr></thead><tbody><tr><td>reaslab-injected</td><td>从当前 prompt._meta 读取已批准模型字段</td><td>apiKey 只在当前进程内存最小生命周期存在，不得写入日志、历史、trace、产物或命令行</td></tr><tr><td>agent-managed</td><td>忽略 ReasLab 模型字段和未知 _meta</td><td>外部团队声明 credential owner、注入、轮换、隔离和停服方案</td></tr></tbody></table></div>
    <div className="callout warn"><p className="callout-title">Secret 规则</p><p>不得把完整 _meta 传给不可信工具或服务；不得将 key 放入源码、镜像、普通配置示例或协议样例。缺少必需字段时返回稳定错误，不能回退到隐藏凭据。</p></div>
  </section>

  <section className="content-section" id="runtime"><p className="section-kicker">05 · Runtime Contract</p><h2>容器与启动合同</h2>
    <ul><li>提交 Dockerfile、源代码、依赖 manifest 与 lockfile；默认由 ReasLab 从源码构建。</li><li>目标 Linux 架构、非 root UID/GID、workdir 和 command 必须冻结。</li><li>命令能被 <code className="inline">docker exec -i</code> 直接启动，stdin/stdout 保持 ACP。</li><li>项目 workspace、临时目录、网络域、资源上限和终止信号行为明确。</li><li>reference image 只能辅助对照，必须对应精确 source revision 与 digest。</li></ul>
    <div className="file-tree">{`source/\n├─ agent-card.yaml\n├─ acp-profile.yaml\n├─ Dockerfile\n├─ <source + lockfiles>\n├─ protocol-examples/\n├─ tests/\n├─ fixtures/\n└─ docs/`}</div><Link href="/delivery" className="button">下载 ACP 模板 →</Link>
  </section>

  <section className="content-section" id="tests"><p className="section-kicker">06 · Conformance</p><h2>最低测试矩阵</h2>
    <div className="table-wrap"><table><thead><tr><th>Case ID</th><th>场景</th><th>核心断言</th></tr></thead><tbody>
      <tr><td>ACP-STDIO-001</td><td>启动/退出</td><td>stdout 仅 JSONL；SIGTERM/EOF 清理</td></tr><tr><td>ACP-INIT-001</td><td>初始化</td><td>版本与 capabilities 真实</td></tr><tr><td>ACP-PROMPT-001</td><td>文本成功</td><td>有序 chunks；单一终态</td></tr><tr><td>ACP-ERROR-001/2</td><td>参数/内部失败</td><td>安全 error；服务不被拖垮</td></tr><tr><td>ACP-CANCEL-001/2</td><td>两种取消</td><td>prompt cancelled；子进程收敛</td></tr><tr><td>ACP-LOAD-001</td><td>恢复</td><td>下一轮获得声明的上下文</td></tr><tr><td>ACP-ISO-001</td><td>隔离</td><td>history/files/cache/logs/credentials 不串用</td></tr><tr><td>ACP-PROVIDER-001</td><td>Provider</td><td>凭据只到批准边界</td></tr><tr><td>ACP-ROLLBACK-001</td><td>回滚</td><td>精确 digest 与旧 session 行为合规</td></tr>
    </tbody></table></div><p>每个测试保存输入、预期、实际、source revision、image digest、profile digest、时间、环境和脱敏日志。</p>
  </section><PageFooter />
  </article></SiteShell>}
