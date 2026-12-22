import React, { useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileCode2,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wand2,
  XCircle,
} from 'lucide-react';

export interface Domain5MicroLabProps {
  lessonSlug: string;
}

/* ============================================================================
 * MICRO-LAB 1 (5.1): 6-Step Agentic AI NetOps Loop Stepper
 * ========================================================================== */

type HitlDecision = 'approve' | 'dry-run' | 'reject';

interface AgentStepMeta {
  index: number;
  shortLabel: string;
  title: string;
  phaseBadge: string;
  summaryVi: string;
  safetyBoundaryVi: string;
}

const AGENT_STEPS: AgentStepMeta[] = [
  {
    index: 0,
    shortLabel: '1. Observe',
    title: 'Bước 1 · Observe Telemetry (Thu thập dữ liệu đa nguồn)',
    phaseBadge: 'Read-Only Telemetry',
    summaryVi:
      'Agentic AI liên tục lắng nghe Syslog, SNMP Trap và gNMI Streaming Telemetry theo thời gian thực để phát hiện bất thường trên R-CORE-01 trước khi người dùng báo lỗi.',
    safetyBoundaryVi:
      'Biên độ an toàn: Chỉ đọc (Read-Only). Không có quyền ghi cấu hình hoặc thay đổi bảng định tuyến ở pha quan sát.',
  },
  {
    index: 1,
    shortLabel: '2. Correlate RCA',
    title: 'Bước 2 · Correlate & Reason (Đối chiếu & Tìm nguyên nhân gốc)',
    phaseBadge: 'Root Cause Analysis',
    summaryVi:
      'Agent đối chiếu mốc thời gian: lỗi CRC tăng vọt 482 frame/phút và công suất quang RX tụt xuống -22.4 dBm (ngưỡng cảnh báo -18 dBm) xuất hiện 12 giây trước khi OSPF Dead Timer hết hạn → kết luận lỗi lớp vật lý (SFP/sợi quang Gi0/0/1), KHÔNG phải lỗi cấu hình OSPF.',
    safetyBoundaryVi:
      'Biên độ an toàn: Suy luận dựa trên bằng chứng đo đạc thực tế (grounded telemetry), kèm mức độ tin cậy (confidence 94%) để chống ảo giác (hallucination).',
  },
  {
    index: 2,
    shortLabel: '3. Propose Plan',
    title: 'Bước 3 · Propose Remediation Plan (Đề xuất phương án khắc phục)',
    phaseBadge: 'Plan Generation',
    summaryVi:
      'Thay vì shutdown thô bạo gây rớt gói đột ngột, Agent đề xuất tăng OSPF cost trên Gi0/0/1 lên 500 để chuyển lưu lượng êm (graceful drain) sang đường dự phòng Gi0/0/2, đồng thời mở ticket thay module SFP-10G-LR.',
    safetyBoundaryVi:
      'Biên độ an toàn: Bắt buộc đính kèm đánh giá phạm vi ảnh hưởng (Blast Radius) và kịch bản Rollback tự động.',
  },
  {
    index: 3,
    shortLabel: '4. Guardrail & HITL',
    title: 'Bước 4 · Guardrail & HITL Approval Gate (Cổng kiểm duyệt con người)',
    phaseBadge: 'Human-in-the-Loop',
    summaryVi:
      'Policy Engine kiểm tra tự động: cửa sổ thay đổi hợp lệ, nhưng thay đổi OSPF Cost tác động trực tiếp đến định tuyến Core Layer 3 nên BẮT BUỘC dừng tại cổng Human-in-the-Loop (HITL) chờ kỹ sư NOC chọn hành động bên dưới.',
    safetyBoundaryVi:
      'Chuẩn CCNA v2.0 (5.1): Agent tự trị cao KHÔNG đồng nghĩa bỏ qua kiểm soát. Tác vụ rủi ro cao (định tuyến Core, ACL, BGP/OSPF) luôn yêu cầu HITL Approval hoặc Dry-Run.',
  },
  {
    index: 4,
    shortLabel: '5. Execute Tool',
    title: 'Bước 5 · Controlled Tool Execution (Thực thi qua Ansible / RESTCONF)',
    phaseBadge: 'Scoped Execution',
    summaryVi:
      'Agent không gõ CLI tự do mà chỉ gọi công cụ được cấp phép tối thiểu (Least Privilege API/Ansible Playbook) tuân theo đúng quyết định HITL của bạn ở Bước 4.',
    safetyBoundaryVi:
      'Biên độ an toàn: Sử dụng tài khoản dịch vụ giới hạn quyền, khóa phiên cấu hình và hẹn giờ tự hoàn tác (configure terminal revert timer 5).',
  },
  {
    index: 5,
    shortLabel: '6. Verify & Audit',
    title: 'Bước 6 · Post-Change Verify & Audit Log (Kiểm chứng & Lưu vết bất biến)',
    phaseBadge: 'Closed-Loop Audit',
    summaryVi:
      'Agent tự động chạy tập lệnh kiểm chứng hậu thay đổi (OSPF neighbor, bảng định tuyến, tỷ lệ mất gói) và ghi toàn bộ nhật ký hành động + người phê duyệt vào kho Audit Log bất biến phục vụ tuân thủ (compliance).',
    safetyBoundaryVi:
      'Biên độ an toàn: Vòng lặp khép kín (Closed-Loop) — nếu chỉ số sau thay đổi vượt ngưỡng lỗi, hệ thống kích hoạt Rollback ngay lập tức.',
  },
];

function getAgentStepPayload(stepIdx: number, decision: HitlDecision): { label: string; body: string } {
  switch (stepIdx) {
    case 0:
      return {
        label: 'telemetry-ingest.json · #INC-4092',
        body: `{
  "incident_id": "INC-4092",
  "device": "R-CORE-01",
  "interface": "GigabitEthernet0/0/1",
  "signals": {
    "syslog": "%OSPF-5-ADJCHG: Process 1, Nbr 10.255.0.2 on Gi0/0/1 from FULL to DOWN (Dead timer expired)",
    "snmp_trap": "IF-MIB::linkFlapDetected (count=4 in 180s)",
    "gnmi_telemetry": {
      "in_crc_errors_per_min": 482,
      "rx_optical_power_dbm": -22.4,
      "rx_low_alarm_threshold_dbm": -18.0
    }
  }
}`,
      };
    case 1:
      return {
        label: 'rca-reasoning.json · Confidence 0.94',
        body: `{
  "root_cause": "Physical Layer Optical Attenuation / Degraded SFP on Gi0/0/1",
  "evidence_chain": [
    "T-12s: Optical RX power dropped to -22.4 dBm (below -18.0 dBm alarm)",
    "T-09s: Input CRC errors surged from 0/min to 482/min",
    "T-00s: OSPF Hello packets corrupted -> Dead Timer expired -> FULL to DOWN"
  ],
  "ruled_out": [
    "OSPF Area/Timer mismatch (no config changes in last 14 days)",
    "Backup link Gi0/0/2 healthy (RX -4.1 dBm, 0 CRC errors)"
  ],
  "confidence": 0.94
}`,
      };
    case 2:
      return {
        label: 'remediation-plan.yaml · Risk: MEDIUM',
        body: `plan_id: PLAN-4092-A
target_device: R-CORE-01
risk_level: MEDIUM (L3 Core Routing Cost Change)
blast_radius: "Single uplink Gi0/0/1; redundant path Gi0/0/2 active (34% util)"
actions:
  - step: 1
    tool: "ansible:cisco.ios.ios_ospf_interfaces"
    change: "Set ip ospf cost 500 on Gi0/0/1 (graceful traffic drain)"
  - step: 2
    tool: "itsm:create_hardware_ticket"
    change: "Dispatch field tech to replace SFP-10G-LR on R-CORE-01 Gi0/0/1"
rollback_plan: "Revert ip ospf cost back to 10 (auto-revert timer: 5 min)"`,
      };
    case 3:
      return {
        label: `hitl-gate-policy.json · Decision: ${decision.toUpperCase()}`,
        body: `{
  "policy_checks": {
    "maintenance_window_valid": "PASS",
    "no_destructive_delete": "PASS",
    "rollback_checkpoint_ready": "PASS",
    "core_l3_mutation_guard": "REQUIRE_HUMAN_APPROVAL"
  },
  "human_reviewer": "noc-engineer-l2@corp.local",
  "selected_decision": "${decision}",
  "effect": "${
    decision === 'approve'
      ? 'Authorized scoped execution with 5-minute IOS revert timer.'
      : decision === 'dry-run'
        ? 'Execute Ansible --check --diff only; ZERO live device mutations.'
        : 'Execution BLOCKED. Escalate incident #INC-4092 to NOC L2 manual queue.'
  }"
}`,
      };
    case 4:
      if (decision === 'approve') {
        return {
          label: 'execution-result.log · APPROVED & APPLIED',
          body: `[TOOL] ansible-playbook drain_ospf_link.yml -l R-CORE-01 --extra-vars "revert_min=5"
[IOS]  Creating rollback checkpoint: flash:archive-inc4092-pre
[IOS]  interface GigabitEthernet0/0/1
[IOS]   ip ospf cost 500
[OK]   R-CORE-01: changed=1 failed=0 (commit confirmed; SPF converged in 180ms)
[ITSM] Hardware replacement ticket #HW-8812 created for SFP-10G-LR`,
        };
      }
      if (decision === 'dry-run') {
        return {
          label: 'execution-dryrun.diff · CHECK MODE ONLY',
          body: `[TOOL] ansible-playbook drain_ospf_link.yml -l R-CORE-01 --check --diff
--- before: R-CORE-01 running-config (Gi0/0/1)
+++ after:  R-CORE-01 proposed-config (SIMULATED)
 interface GigabitEthernet0/0/1
- ip ospf cost 10
+ ip ospf cost 500

[DRY-RUN] Zero changes written to R-CORE-01. Awaiting final Approve to apply.`,
        };
      }
      return {
        label: 'execution-blocked.log · REJECTED BY HITL',
        body: `[POLICY] Execution halted — HITL gate returned REJECT.
[AGENT]  No RESTCONF / SSH write session opened against R-CORE-01.
[ITSM]   Incident #INC-4092 reassigned to NOC Tier-2 on-call engineer with full RCA bundle attached.`,
      };
    case 5:
    default:
      if (decision === 'approve') {
        return {
          label: 'post-verify-audit.json · CLOSED-LOOP PASS',
          body: `{
  "audit_id": "AUD-2026-4092",
  "hitl_decision": "approve",
  "post_checks": {
    "ospf_primary_path": "GigabitEthernet0/0/2 (FULL, cost=10)",
    "packet_loss_pct": 0.0,
    "active_crc_impact_on_prod": "Eliminated (traffic drained)"
  },
  "revert_timer": "CANCELLED (verification passed)",
  "status": "MITIGATED_AND_LOGGED"
}`,
        };
      }
      if (decision === 'dry-run') {
        return {
          label: 'post-verify-audit.json · DRY-RUN RECORDED',
          body: `{
  "audit_id": "AUD-2026-4092-SIM",
  "hitl_decision": "dry-run",
  "device_modified": false,
  "diff_verified_by_human": true,
  "next_action": "Switch HITL Gate to 'Approve' when ready to execute live change",
  "status": "SIMULATION_LOGGED"
}`,
        };
      }
      return {
        label: 'post-verify-audit.json · ESCALATED TO HUMAN',
        body: `{
  "audit_id": "AUD-2026-4092-ESC",
  "hitl_decision": "reject",
  "device_modified": false,
  "escalation_queue": "NOC-TIER2-CORE",
  "compliance_note": "HITL veto enforced by guardrail engine before tool invocation.",
  "status": "ESCALATED_MANUAL"
}`,
      };
  }
}

function AgenticNetOpsLab() {
  const [activeStep, setActiveStep] = useState(0);
  const [decision, setDecision] = useState<HitlDecision>('approve');

  const meta = AGENT_STEPS[activeStep] ?? AGENT_STEPS[0];
  const payload = useMemo(() => getAgentStepPayload(activeStep, decision), [activeStep, decision]);

  const decisionBadge =
    decision === 'approve'
      ? { text: 'HITL: Đã phê duyệt (Approve)', cls: 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]' }
      : decision === 'dry-run'
        ? { text: 'HITL: Chạy thử (Dry-Run)', cls: 'border-amber-500/35 bg-[var(--status-warn-soft)] text-[var(--status-warn)]' }
        : { text: 'HITL: Từ chối (Reject)', cls: 'border-rose-500/35 bg-[var(--status-err-soft)] text-[var(--status-err)]' };

  return (
    <section className="my-7 not-prose" aria-label="Phòng thực hành Agentic AI NetOps Loop 6 bước">
      <div className="rbp-shell">
        <div className="rbp-inner p-4 sm:p-5 space-y-4">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  CCNA 5.1 · Agentic AI NetOps Loop
                </span>
                <span className="inline-flex items-center rounded-full border border-rose-500/35 bg-[var(--status-err-soft)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--status-err)]">
                  #INC-4092 · OSPF Flap / CRC Spike
                </span>
              </div>
              <h3 aria-label="Mô phỏng vòng lặp 6 bước Agentic AI xử lý sự cố NOC" className="text-base sm:text-[17px] font-semibold tracking-tight text-ink">
                Mô phỏng vòng lặp 6 bước Agentic AI xử lý sự cố NOC (có cổng HITL)
              </h3>
              <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                Bấm qua từng bước để xem dữ liệu telemetry thực tế và thử thay đổi quyết định tại <strong>Bước 4 (HITL Approval Gate)</strong> để quan sát tác động lên Bước 5 &amp; 6.
              </p>
            </div>

            <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${decisionBadge.cls}`}>
              {decisionBadge.text}
            </span>
          </div>

          {/* 6-Step Interactive Stepper */}
          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5"
            role="tablist"
            aria-label="Các bước vòng lặp Agentic AI"
          >
            {AGENT_STEPS.map((s) => {
              const isCurrent = s.index === activeStep;
              const isDone = s.index < activeStep;
              const isHitl = s.index === 3;
              return (
                <button
                  key={s.index}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setActiveStep(s.index)}
                  className={`flex flex-col items-start rounded-[11px] border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)] text-ink'
                      : isDone
                        ? 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink hover:border-[var(--hairline-strong)]'
                        : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink hover:bg-[var(--control-soft)]'
                  }`}
                >
                  <span className="flex items-center justify-between w-full font-mono text-[10px] font-semibold">
                    <span>{s.shortLabel}</span>
                    {isHitl && (
                      <ShieldCheck className="h-3 w-3 text-[var(--status-warn)]" aria-hidden="true" />
                    )}
                  </span>
                  <span className="mt-0.5 text-[10px] text-muted truncate w-full">
                    {s.phaseBadge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Step Detail & Interactive HITL Decision Gate */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--accent-blue)]">
                    {meta.phaseBadge}
                  </span>
                  <span className="font-mono text-[11px] text-muted tabular-nums">
                    Bước {activeStep + 1}/6
                  </span>
                </div>
                <h4 aria-label={meta.title} className="text-sm font-semibold text-ink">{meta.title}</h4>
                <p className="text-xs sm:text-[13px] leading-relaxed text-ink/90">
                  {meta.summaryVi}
                </p>
              </div>

              {/* Interactive HITL Gate Controls (always highlighted at Step 4, quick toggle available anytime) */}
              <div
                className={`rounded-[14px] border p-3.5 space-y-2.5 transition-colors ${
                  activeStep === 3
                    ? 'border-amber-500/45 bg-[var(--status-warn-soft)]'
                    : 'border-[var(--hairline)] bg-[var(--control-soft)]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <ShieldCheck className="h-4 w-4 text-[var(--status-warn)]" aria-hidden="true" />
                  <span>Cổng phê duyệt Human-in-the-Loop (Bước 4)</span>
                </div>
                <div
                  className="grid grid-cols-1 sm:grid-cols-3 gap-1.5"
                  role="group"
                  aria-label="Chọn quyết định phê duyệt HITL"
                >
                  {(
                    [
                      { id: 'approve', label: 'Approve (Thực thi)', tone: 'ok' },
                      { id: 'dry-run', label: 'Dry-Run (--check)', tone: 'warn' },
                      { id: 'reject', label: 'Reject (Từ chối)', tone: 'err' },
                    ] as const
                  ).map((opt) => {
                    const selected = decision === opt.id;
                    const activeCls =
                      opt.tone === 'ok'
                        ? 'border-emerald-500/50 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                        : opt.tone === 'warn'
                          ? 'border-amber-500/50 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                          : 'border-rose-500/50 bg-[var(--status-err-soft)] text-[var(--status-err)]';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setDecision(opt.id)}
                        className={`rounded-[9px] border px-2.5 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                          selected
                            ? activeCls
                            : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Safety Boundary Callout */}
              <div className="flex items-start gap-2 rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-muted">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" aria-hidden="true" />
                <span>{meta.safetyBoundaryVi}</span>
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveStep((i) => Math.max(0, i - 1))}
                  disabled={activeStep === 0}
                  className="rbp-btn-secondary h-8 rounded-[10px] px-3 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Bước trước
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep((i) => Math.min(AGENT_STEPS.length - 1, i + 1))}
                  disabled={activeStep === AGENT_STEPS.length - 1}
                  className="rbp-btn-primary h-8 rounded-[10px] px-3 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Bước tiếp theo
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Structured Live Telemetry / Audit Payload Viewer */}
            <div className="lg:col-span-7">
              <div className="rounded-[16px] p-[5px] bg-[var(--shell-bg)]">
                <div className="rounded-[12px] overflow-hidden border border-[var(--cli-border)] bg-[var(--cli-bg)] text-[#e6edf3]">
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[var(--cli-header)] border-b border-[var(--cli-border)] text-[11px] text-white/70">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
                      </span>
                      <span className="truncate font-mono font-medium">{payload.label}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-sky-300">
                      Agentic Telemetry
                    </span>
                  </div>
                  <pre tabIndex={0} className="m-0 p-3.5 overflow-x-auto font-mono text-[11.5px] leading-relaxed text-[#e6edf3] whitespace-pre">
                    <code>{payload.body}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * MICRO-LAB 2 (5.2): 4-Slot GenAI Prompt Builder & Secret-Redaction Validator
 * ========================================================================== */

const RAW_LEAKY_CONFIG = `hostname R1-CORP-HCM
enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0
username netadmin privilege 15 password Cisco@2026!
snmp-server community CorpPriv123 RW
!
interface GigabitEthernet0/0
 description WAN-Uplink-Corp
 ip address 113.161.88.14 255.255.255.252
interface GigabitEthernet0/1
 ip address 10.10.20.1 255.255.255.0
 ip ospf 1 area 0
!
router ospf 1
 passive-interface GigabitEthernet0/1`;

const SAFE_SANITIZED_CONFIG = `hostname R1-LAB
enable secret <REDACTED>
username <REDACTED> privilege 15 password <REDACTED>
snmp-server community <REDACTED> RW
!
interface GigabitEthernet0/0
 description WAN-Uplink-Lab
 ip address 198.51.100.14 255.255.255.252
interface GigabitEthernet0/1
 ip address 10.10.20.1 255.255.255.0
 ip ospf 1 area 0
!
router ospf 1
 passive-interface GigabitEthernet0/1`;

const PERSONA_PRESETS = [
  {
    id: 'ccna-netops',
    label: 'Chuyên gia Cisco IOS-XE (Khuyên dùng)',
    value:
      'Bạn là kỹ sư NetOps chuyên sâu Cisco IOS-XE (chuẩn CCNA/CCNP), ưu tiên an toàn thay đổi và kiểm chứng bằng lệnh show.',
  },
  {
    id: 'generic',
    label: 'Chung chung (Chưa tối ưu)',
    value: 'Bạn là trợ lý AI.',
  },
];

const INSTRUCTION_PRESETS = [
  {
    id: 'ospf-rca',
    label: 'Phân tích OSPF + CLI sửa + Verify (Chuẩn)',
    value:
      'Phân tích vì sao OSPF neighbor không hình thành trên GigabitEthernet0/1, đề xuất chính xác lệnh khắc phục Cisco IOS-XE, lệnh show kiểm chứng và bước rollback an toàn.',
  },
  {
    id: 'vague',
    label: 'Mơ hồ (Thiếu ngữ cảnh)',
    value: 'Sửa lỗi mạng giúp tôi.',
  },
];

const FORMAT_PRESETS = [
  {
    id: 'md-table',
    label: 'Bảng Markdown 4 cột (Chuẩn)',
    value:
      'Trình bày bằng bảng Markdown gồm 4 cột: Nguyên nhân gốc | Lệnh sửa IOS-XE | Lệnh show kiểm chứng | Lưu ý Rollback.',
  },
  {
    id: 'json',
    label: 'JSON có cấu trúc cho Automation',
    value:
      'Trả về JSON hợp lệ gồm 3 khóa: root_cause (string), remediation_cli (string[]), verify_commands (string[]).',
  },
  {
    id: 'freeform',
    label: 'Tự do không định dạng',
    value: 'Viết đoạn văn tự do.',
  },
];

interface LeakFinding {
  id: string;
  severity: 'critical' | 'warn';
  category: string;
  excerpt: string;
  fixVi: string;
}

function isSafeOrNonPublicIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b, c] = parts;
  // Wildcard / Subnet masks / Multicast / Reserved
  if (a === 0 || a >= 224) return true;
  // Loopback & Link-local
  if (a === 127 || (a === 169 && b === 254)) return true;
  // RFC 1918 Private IPv4
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  // RFC 6598 CGNAT
  if (a === 100 && b >= 64 && b <= 127) return true;
  // RFC 5737 Documentation IPs (TEST-NET-1, TEST-NET-2, TEST-NET-3)
  if (a === 192 && b === 0 && c === 2) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;
  return false;
}

function inspectPromptSecurityAndQuality(
  persona: string,
  contextData: string,
  instructions: string,
  outputFormat: string
) {
  const combined = `${persona}\n${contextData}\n${instructions}\n${outputFormat}`;
  const leaks: LeakFinding[] = [];

  // 1. enable secret / type 5/7/8/9 hash or raw secret
  const secretRegex = /\b(?:enable\s+secret|secret)\s+(?:[0-9]\s+)?([^\s\n]+)/gi;
  for (const m of combined.matchAll(secretRegex)) {
    const val = m[1] ?? '';
    if (!/^<redacted>$/i.test(val) && !/^\[redacted\]$/i.test(val)) {
      leaks.push({
        id: `secret-${m.index}`,
        severity: 'critical',
        category: 'Secret / Hash rò rỉ',
        excerpt: m[0],
        fixVi: 'Thay toàn bộ chuỗi secret/hash bằng <REDACTED>.',
      });
    }
  }

  // 2. password
  const passRegex = /\bpassword\s+(?:[0-9]\s+)?([^\s\n]+)/gi;
  for (const m of combined.matchAll(passRegex)) {
    const val = m[1] ?? '';
    if (!/^<redacted>$/i.test(val) && !/^\[redacted\]$/i.test(val)) {
      leaks.push({
        id: `pass-${m.index}`,
        severity: 'critical',
        category: 'Mật khẩu rò rỉ',
        excerpt: m[0],
        fixVi: 'Che mật khẩu bằng <REDACTED> trước khi gửi cho LLM.',
      });
    }
  }

  // 3. snmp-server community
  const snmpRegex = /\bsnmp-server\s+community\s+([^\s\n]+)/gi;
  for (const m of combined.matchAll(snmpRegex)) {
    const val = m[1] ?? '';
    if (!/^<redacted>$/i.test(val) && !/^\[redacted\]$/i.test(val)) {
      leaks.push({
        id: `snmp-${m.index}`,
        severity: 'critical',
        category: 'SNMP Community String',
        excerpt: m[0],
        fixVi: 'Thay chuỗi community (đặc biệt quyền RW) bằng <REDACTED>.',
      });
    }
  }

  // 4. API key / Bearer token / Private Key
  const apiKeyRegex = /\b(api[_-]?key|bearer|token)\s*[:=]?\s*([A-Za-z0-9._-]{8,})/gi;
  for (const m of combined.matchAll(apiKeyRegex)) {
    const val = m[2] ?? '';
    if (!/^<redacted>$/i.test(val)) {
      leaks.push({
        id: `key-${m.index}`,
        severity: 'critical',
        category: 'API Key / Token',
        excerpt: m[0],
        fixVi: 'Xóa hoàn toàn API Key / Bearer Token hoặc thay bằng <REDACTED>.',
      });
    }
  }

  if (/BEGIN\s+(?:RSA\s+|EC\s+|OPENSSH\s+)?PRIVATE\s+KEY/i.test(combined)) {
    leaks.push({
      id: 'priv-key',
      severity: 'critical',
      category: 'Private Key',
      excerpt: '-----BEGIN PRIVATE KEY-----',
      fixVi: 'Tuyệt đối không dán Private Key vào prompt AI.',
    });
  }

  // 5. Real Public IPv4 (non-RFC 1918 & non-RFC 5737)
  const ipRegex = /\b(\d{1,3}(?:\.\d{1,3}){3})\b/g;
  const seenPublicIps = new Set<string>();
  for (const m of combined.matchAll(ipRegex)) {
    const ip = m[1];
    if (!isSafeOrNonPublicIpv4(ip) && !seenPublicIps.has(ip)) {
      seenPublicIps.add(ip);
      leaks.push({
        id: `pubip-${ip}`,
        severity: 'warn',
        category: 'IP Public thật chưa ẩn danh',
        excerpt: ip,
        fixVi: 'Đổi IP WAN công cộng sang dải tài liệu RFC 5737 (192.0.2.x, 198.51.100.x, 203.0.113.x).',
      });
    }
  }

  const criticalLeaks = leaks.filter((l) => l.severity === 'critical');
  const warnLeaks = leaks.filter((l) => l.severity === 'warn');

  const hasStrongPersona =
    persona.trim().length >= 24 &&
    /(netops|ccna|ccnp|ios|cisco|kỹ sư|mạng|network)/i.test(persona);
  const hasContext = contextData.trim().length >= 25;
  const hasStrongInstructions =
    instructions.trim().length >= 30 &&
    /(ospf|phân tích|nguyên nhân|lệnh|show|verify|kiểm chứng|rollback|khắc phục)/i.test(
      instructions
    );
  const hasStructuredFormat =
    outputFormat.trim().length >= 16 &&
    /(bảng|table|markdown|json|yaml|cột|khóa|danh sách|checklist|cli)/i.test(outputFormat);

  let rawScore = 0;
  if (hasStrongPersona) rawScore += 25;
  else if (persona.trim().length > 0) rawScore += 10;

  if (hasContext && criticalLeaks.length === 0 && warnLeaks.length === 0) rawScore += 25;
  else if (hasContext && criticalLeaks.length === 0) rawScore += 15;

  if (hasStrongInstructions) rawScore += 25;
  else if (instructions.trim().length > 0) rawScore += 10;

  if (hasStructuredFormat) rawScore += 25;
  else if (outputFormat.trim().length > 0) rawScore += 10;

  const blocked = criticalLeaks.length > 0;
  const finalScore = blocked ? 0 : rawScore;

  return {
    leaks,
    criticalLeaks,
    warnLeaks,
    blocked,
    finalScore,
    pillars: {
      persona: hasStrongPersona,
      sanitized: hasContext && criticalLeaks.length === 0 && warnLeaks.length === 0,
      instructions: hasStrongInstructions,
      outputFormat: hasStructuredFormat,
    },
  };
}

function GenAiPromptLab() {
  const uid = useId();
  const [persona, setPersona] = useState(PERSONA_PRESETS[0].value);
  const [contextData, setContextData] = useState(RAW_LEAKY_CONFIG);
  const [instructions, setInstructions] = useState(INSTRUCTION_PRESETS[0].value);
  const [outputFormat, setOutputFormat] = useState(FORMAT_PRESETS[0].value);
  const [copied, setCopied] = useState(false);

  const check = useMemo(
    () => inspectPromptSecurityAndQuality(persona, contextData, instructions, outputFormat),
    [persona, contextData, instructions, outputFormat]
  );

  const assembledPrompt = useMemo(
    () =>
      `### 1. VAI TRÒ (PERSONA)\n${persona.trim()}\n\n### 2. DỮ LIỆU CẤU HÌNH ĐÃ ẨN DANH (CONTEXT)\n\`\`\`ios\n${contextData.trim()}\n\`\`\`\n\n### 3. YÊU CẦU CỤ THỂ (INSTRUCTIONS)\n${instructions.trim()}\n\n### 4. ĐỊNH DẠNG ĐẦU RA (OUTPUT FORMAT)\n${outputFormat.trim()}`,
    [persona, contextData, instructions, outputFormat]
  );

  const handleCopy = async () => {
    if (check.blocked) return;
    try {
      await navigator.clipboard.writeText(assembledPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      className="my-7 not-prose"
      aria-label="Phòng thực hành xây dựng Prompt GenAI NetOps 4 trụ cột và kiểm tra rò rỉ bí mật"
    >
      <div className="rbp-shell">
        <div className="rbp-inner p-4 sm:p-5 space-y-4">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  CCNA 5.2 · GenAI Prompt &amp; Data Sanitization
                </span>
                {check.blocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-[var(--status-err-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--status-err)]">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    BỊ CHẶN — Phát hiện {check.criticalLeaks.length} rò rỉ bí mật!
                  </span>
                ) : check.finalScore >= 90 ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--status-ok)]">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    AN TOÀN · Đạt chuẩn CCNA 5.2
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-[var(--status-warn-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--status-warn)]">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    Cần cải thiện cấu trúc / ẩn danh IP
                  </span>
                )}
              </div>
              <h3 aria-label="Trình dựng Prompt 4 trụ cột và Bộ quét rò rỉ Secret / PII" className="text-base sm:text-[17px] font-semibold tracking-tight text-ink">
                Trình dựng Prompt 4 trụ cột &amp; Bộ quét rò rỉ Secret / PII trực tiếp
              </h3>
              <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                Ô cấu hình bên dưới đang cố tình chứa <strong>enable secret, password, SNMP RW community và IP Public thật</strong>. Hãy tự sửa hoặc bấm nút ẩn danh để mở khóa Prompt an toàn!
              </p>
            </div>

            <div className="inline-flex shrink-0 flex-col items-end rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-3 py-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Điểm Prompt
              </span>
              <span
                className={`font-mono text-lg font-bold tabular-nums ${
                  check.blocked
                    ? 'text-[var(--status-err)]'
                    : check.finalScore >= 90
                      ? 'text-[var(--status-ok)]'
                      : 'text-[var(--status-warn)]'
                }`}
              >
                {check.finalScore}/100
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left 7 cols: 4 Interactive Slots */}
            <div className="lg:col-span-7 space-y-3.5">
              {/* Slot 1: Persona */}
              <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--control-soft)] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={`${uid}-persona`} className="text-xs font-semibold text-ink">
                    1. Persona / Vai trò chuyên môn
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {PERSONA_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPersona(p.value)}
                        className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium cursor-pointer transition-colors ${
                          persona === p.value
                            ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                            : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id={`${uid}-persona`}
                  type="text"
                  value={persona}
                  onChange={(e) => setPersona(e.target.value)}
                  className="w-full rounded-[9px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-2 text-xs text-ink"
                />
              </div>

              {/* Slot 2: Data Sanitization */}
              <div
                className={`rounded-[14px] border p-3 space-y-2 ${
                  check.blocked
                    ? 'border-rose-500/45 bg-[var(--status-err-soft)]'
                    : check.warnLeaks.length > 0
                      ? 'border-amber-500/45 bg-[var(--status-warn-soft)]'
                      : 'border-emerald-500/35 bg-[var(--status-ok-soft)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={`${uid}-context`} className="text-xs font-semibold text-ink">
                    2. Data Classification &amp; Sanitization (Cấu hình IOS-XE)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setContextData(SAFE_SANITIZED_CONFIG)}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-[var(--bg)] px-2 py-1 text-[10.5px] font-semibold text-[var(--status-ok)] hover:bg-[var(--shell-bg)] cursor-pointer"
                    >
                      <Wand2 className="h-3 w-3" aria-hidden="true" />
                      Ẩn danh chuẩn (&lt;REDACTED&gt; + RFC 5737)
                    </button>
                    <button
                      type="button"
                      onClick={() => setContextData(RAW_LEAKY_CONFIG)}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--hairline)] bg-[var(--bg)] px-2 py-1 text-[10.5px] font-medium text-muted hover:text-ink cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Bản gốc có rò rỉ
                    </button>
                  </div>
                </div>
                <textarea
                  id={`${uid}-context`}
                  rows={8}
                  value={contextData}
                  onChange={(e) => setContextData(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-[9px] border border-[var(--hairline)] bg-[var(--cli-bg)] p-2.5 font-mono text-[11.5px] leading-relaxed text-[#e6edf3]"
                />
              </div>

              {/* Slot 3: Instructions */}
              <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--control-soft)] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={`${uid}-inst`} className="text-xs font-semibold text-ink">
                    3. Instructions / Yêu cầu &amp; ràng buộc cụ thể
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {INSTRUCTION_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setInstructions(p.value)}
                        className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium cursor-pointer transition-colors ${
                          instructions === p.value
                            ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                            : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  id={`${uid}-inst`}
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full rounded-[9px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-2 text-xs text-ink"
                />
              </div>

              {/* Slot 4: Output Format */}
              <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--control-soft)] p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={`${uid}-fmt`} className="text-xs font-semibold text-ink">
                    4. Output Format / Cấu trúc đầu ra
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {FORMAT_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setOutputFormat(p.value)}
                        className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium cursor-pointer transition-colors ${
                          outputFormat === p.value
                            ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                            : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id={`${uid}-fmt`}
                  type="text"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value)}
                  className="w-full rounded-[9px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-2 text-xs text-ink"
                />
              </div>
            </div>

            {/* Right 5 cols: Automated Security Scanner + Live Safe Prompt Preview */}
            <div className="lg:col-span-5 space-y-3.5">
              {/* Automated Leak & Pillar Report */}
              <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg)] p-3.5 space-y-3">
                <h4 aria-label="Kết quả quét bảo mật và 4 trụ cột" className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                  Kết quả quét bảo mật &amp; 4 trụ cột
                </h4>

                {/* 4 Pillars Checklist */}
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {(
                    [
                      { key: 'persona', label: '1. Persona rõ ràng', ok: check.pillars.persona },
                      { key: 'sanitized', label: '2. Dữ liệu sạch Secret/IP', ok: check.pillars.sanitized },
                      { key: 'instructions', label: '3. Yêu cầu & Verify', ok: check.pillars.instructions },
                      { key: 'outputFormat', label: '4. Output có cấu trúc', ok: check.pillars.outputFormat },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className={`flex items-center gap-1.5 rounded-[9px] border px-2 py-1.5 font-medium ${
                        item.ok
                          ? 'border-emerald-500/30 bg-[var(--status-ok-soft)] text-ink'
                          : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                      }`}
                    >
                      {item.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-[var(--status-err)]" aria-hidden="true" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </div>
                  ))}
                </div>

                {/* Leak findings list */}
                {check.leaks.length > 0 ? (
                  <div className="space-y-1.5" aria-live="polite">
                    {check.leaks.map((leak) => (
                      <div
                        key={leak.id}
                        className={`rounded-[10px] border p-2.5 text-[11px] space-y-1 ${
                          leak.severity === 'critical'
                            ? 'border-rose-500/40 bg-[var(--status-err-soft)]'
                            : 'border-amber-500/40 bg-[var(--status-warn-soft)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold text-ink">
                          <span>{leak.category}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase ${
                              leak.severity === 'critical'
                                ? 'bg-rose-500/10 text-[var(--status-err)]'
                                : 'bg-amber-500/20 text-[var(--status-warn)]'
                            }`}
                          >
                            {leak.severity === 'critical' ? 'Block' : 'Warn'}
                          </span>
                        </div>
                        <div className="font-mono text-[10.5px] text-ink/90 break-all">
                          {leak.excerpt}
                        </div>
                        <div className="text-muted">{leak.fixVi}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[10px] border border-emerald-500/35 bg-[var(--status-ok-soft)] p-2.5 text-xs text-ink flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                    <span>
                      Không phát hiện Secret, Password, SNMP Community hay IP công cộng thật. Prompt sẵn sàng sao chép an toàn!
                    </span>
                  </div>
                )}
              </div>

              {/* Assembled Prompt Preview */}
              <div className="rounded-[16px] p-[5px] bg-[var(--shell-bg)]">
                <div className="rounded-[12px] overflow-hidden border border-[var(--cli-border)] bg-[var(--cli-bg)] text-[#e6edf3]">
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[var(--cli-header)] border-b border-[var(--cli-border)] text-[11px] text-white/70">
                    <span className="font-mono font-medium truncate">assembled-prompt.md</span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      disabled={check.blocked}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 bg-white/[0.08] px-2.5 py-1 font-sans text-[11px] font-medium text-white/90 hover:bg-white/[0.15] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      )}
                      {check.blocked ? 'Khóa (còn rò rỉ)' : copied ? 'Đã copy' : 'Copy Prompt'}
                    </button>
                  </div>
                  <pre tabIndex={0} className="m-0 p-3 max-h-[260px] overflow-auto font-mono text-[11px] leading-relaxed text-[#e6edf3] whitespace-pre-wrap break-words">
                    <code>{assembledPrompt}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * MICRO-LAB 3 (5.5): Ansible Inventory + Playbook YAML & Idempotency Simulator
 * ========================================================================== */

const INITIAL_BROKEN_INVENTORY = `[cisco_routers]
R1 ansible_host=192.168.10.1
R2 ansible_host=192.168.10.2

[cisco_routers:vars]
ansible_connection=ansible.netcommon.network_cli
ansible_network_os=cisco.ios.ios
ansible_user=netops`;

const INITIAL_BROKEN_PLAYBOOK = `---
- name: Dong bo NTP va VLAN chuan Cisco IOS
  hosts: routers   # Lỗi 1: Tên group phải khớp [cisco_routers]
  gather_facts: false
  tasks:
    - name: Thu thap thong tin thiet bi IOS
      cisco.ios.ios_facts:
        gather_subset: min

    - name: Cau hinh NTP va VLAN theo trang thai dich
      cisco.ios.ios_ntp_global:
        config:
          servers:
            - server: 10.10.10.100
        state: invalid_state   # Lỗi 2: Đổi thành merged để đảm bảo idempotent`;

const SOLUTION_PLAYBOOK = `---
- name: Dong bo NTP va VLAN chuan Cisco IOS
  hosts: cisco_routers
  gather_facts: false
  tasks:
    - name: Thu thap thong tin thiet bi IOS
      cisco.ios.ios_facts:
        gather_subset: min

    - name: Cau hinh NTP va VLAN theo trang thai dich
      cisco.ios.ios_ntp_global:
        config:
          servers:
            - server: 10.10.10.100
        state: merged`;

interface AnsibleValidationResult {
  ok: boolean;
  errors: string[];
  hosts: string[];
  targetGroup: string;
  taskNames: string[];
  fingerprint: string;
}

function stripYamlComment(line: string): string {
  const hashIdx = line.indexOf('#');
  return (hashIdx >= 0 ? line.slice(0, hashIdx) : line).trim();
}

function validateAnsibleProject(inventoryText: string, playbookText: string): AnsibleValidationResult {
  const errors: string[] = [];

  // Parse inventory.ini groups & hosts
  const groupHosts = new Map<string, string[]>();
  let currentSection = '';
  let hasNetworkCli = false;
  let hasNetworkOs = false;

  for (const rawLine of inventoryText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    const secMatch = line.match(/^\[([^\]]+)\]$/);
    if (secMatch) {
      currentSection = secMatch[1].trim();
      if (!currentSection.endsWith(':vars') && !groupHosts.has(currentSection)) {
        groupHosts.set(currentSection, []);
      }
      continue;
    }
    if (currentSection.endsWith(':vars')) {
      if (/ansible_connection\s*=\s*(?:ansible\.netcommon\.)?network_cli\b/i.test(line)) {
        hasNetworkCli = true;
      }
      if (/ansible_network_os\s*=\s*(?:cisco\.ios\.)?ios\b/i.test(line)) {
        hasNetworkOs = true;
      }
    } else if (currentSection) {
      const hostName = line.split(/\s+/)[0];
      if (hostName) {
        const list = groupHosts.get(currentSection) ?? [];
        list.push(hostName);
        groupHosts.set(currentSection, list);
      }
    }
  }

  if (groupHosts.size === 0) {
    errors.push('inventory.ini: Thiếu nhóm thiết bị (ví dụ [cisco_routers]).');
  }
  if (!hasNetworkCli) {
    errors.push(
      'inventory.ini: Cần khai báo ansible_connection=ansible.netcommon.network_cli trong [:vars] để kết nối Cisco IOS không cần agent.'
    );
  }
  if (!hasNetworkOs) {
    errors.push('inventory.ini: Cần khai báo ansible_network_os=cisco.ios.ios trong [:vars].');
  }

  // Parse playbook.yml
  if (playbookText.includes('\t')) {
    errors.push('playbook.yml: YAML KHÔNG cho phép dùng ký tự Tab — hãy thay bằng khoảng trắng (spaces).');
  }

  const lines = playbookText.split(/\r?\n/);
  let targetGroup = '';
  let hasTasks = false;
  const taskNames: string[] = [];
  let hasCiscoModule = false;
  const validStates = new Set([
    'merged',
    'replaced',
    'overridden',
    'deleted',
    'gathered',
    'rendered',
    'parsed',
    'present',
    'absent',
  ]);

  let inTasks = false;

  for (let i = 0; i < lines.length; i++) {
    const clean = stripYamlComment(lines[i]);
    if (!clean || clean === '---') continue;

    const hostMatch = clean.match(/^hosts:\s*(.+)$/);
    if (hostMatch && !targetGroup) {
      targetGroup = hostMatch[1].trim();
    }

    if (/^tasks:\s*$/.test(clean)) {
      hasTasks = true;
      inTasks = true;
    }

    if (inTasks) {
      const taskNameMatch = clean.match(/^-\s+name:\s*(.+)$/);
      if (taskNameMatch) {
        taskNames.push(taskNameMatch[1].trim());
      }
      if (
        /^(?:cisco\.ios\.)?(?:ios_ntp_global|ios_vlans|ios_config|ios_banner|ios_interfaces|ios_l2_interfaces|ios_facts):/.test(
          clean
        )
      ) {
        hasCiscoModule = true;
      }
      const stateMatch = clean.match(/^state:\s*([^\s]+)$/);
      if (stateMatch) {
        const st = stateMatch[1].toLowerCase();
        if (!validStates.has(st)) {
          errors.push(
            `playbook.yml (dòng ${i + 1}): Giá trị state: "${stateMatch[1]}" không hợp lệ! Hãy dùng "merged" (hoặc replaced / overridden).`
          );
        }
      }
    }
  }

  if (!targetGroup) {
    errors.push('playbook.yml: Thiếu khai báo hosts: <tên_group>.');
  }

  const matchedHosts =
    targetGroup === 'all'
      ? Array.from(new Set(Array.from(groupHosts.values()).flat()))
      : (groupHosts.get(targetGroup) ?? []);

  if (targetGroup && matchedHosts.length === 0) {
    const available = Array.from(groupHosts.keys()).join(', ') || 'trống';
    errors.push(
      `playbook.yml: hosts: "${targetGroup}" không khớp nhóm nào trong inventory.ini (nhóm hiện có: ${available}).`
    );
  }

  if (!hasTasks || taskNames.length === 0) {
    errors.push('playbook.yml: Thiếu mục tasks: với ít nhất một tác vụ (- name: ...).');
  }
  if (!hasCiscoModule) {
    errors.push(
      'playbook.yml: Chưa dùng module Cisco IOS (ví dụ cisco.ios.ios_ntp_global, cisco.ios.ios_vlans, cisco.ios.ios_config).'
    );
  }

  const normalizedPlaybook = lines
    .map((l) => stripYamlComment(l))
    .filter(Boolean)
    .join('\n');
  const fingerprint = `${matchedHosts.join(',')}::${normalizedPlaybook}`;

  return {
    ok: errors.length === 0,
    errors,
    hosts: matchedHosts,
    targetGroup,
    taskNames,
    fingerprint,
  };
}

interface TerminalRunOutput {
  mode: 'syntax' | 'apply' | 'idempotency';
  status: 'ok' | 'err' | 'idempotent-pass' | 'warn';
  command: string;
  lines: string[];
  bannerVi: string;
}

function AnsibleIdempotencyLab() {
  const uid = useId();
  const [inventory, setInventory] = useState(INITIAL_BROKEN_INVENTORY);
  const [playbook, setPlaybook] = useState(INITIAL_BROKEN_PLAYBOOK);
  const [appliedFingerprint, setAppliedFingerprint] = useState<string | null>(null);
  const [runOutput, setRunOutput] = useState<TerminalRunOutput | null>(null);

  const handleSyntaxCheck = () => {
    const res = validateAnsibleProject(inventory, playbook);
    if (!res.ok) {
      setRunOutput({
        mode: 'syntax',
        status: 'err',
        command: 'ansible-playbook -i inventory.ini playbook.yml --syntax-check',
        lines: [
          'ERROR! Kiểm tra cú pháp & đối chiếu inventory thất bại:',
          ...res.errors.map((e, i) => `  [${i + 1}] ${e}`),
        ],
        bannerVi:
          'Playbook đang có lỗi cú pháp hoặc lệch tên group. Bạn có thể tự sửa trực tiếp trong 2 ô editor hoặc bấm "Sửa mẫu chuẩn".',
      });
      return;
    }

    setRunOutput({
      mode: 'syntax',
      status: 'ok',
      command: 'ansible-playbook -i inventory.ini playbook.yml --syntax-check',
      lines: [
        'playbook: playbook.yml',
        `[OK] Syntax hợp lệ · Khớp ${res.hosts.length} thiết bị trong [${res.targetGroup}]: ${res.hosts.join(', ')}`,
        `[OK] Phát hiện ${res.taskNames.length} task Cisco IOS sẵn sàng thực thi qua network_cli (Agentless SSH).`,
      ],
      bannerVi:
        'Cú pháp YAML & Inventory hoàn toàn hợp lệ! Bước tiếp theo: bấm "Chạy lần 1 (Apply)" để áp cấu hình lên R1, R2.',
    });
  };

  const handleRunApply = () => {
    const res = validateAnsibleProject(inventory, playbook);
    if (!res.ok) {
      setRunOutput({
        mode: 'apply',
        status: 'err',
        command: 'ansible-playbook -i inventory.ini playbook.yml',
        lines: [
          'ERROR! Không thể chạy playbook khi còn lỗi kiểm tra:',
          ...res.errors.map((e, i) => `  [${i + 1}] ${e}`),
        ],
        bannerVi: 'Hãy sửa lỗi syntax trước khi thực thi Apply.',
      });
      return;
    }

    const alreadyMatched = appliedFingerprint === res.fingerprint;
    const taskCount = Math.max(2, res.taskNames.length);
    const firstTask = res.taskNames[0] ?? 'Thu thap thong tin thiet bi IOS';
    const configTask = res.taskNames[1] ?? 'Cau hinh NTP va VLAN theo trang thai dich';

    const logLines: string[] = [
      `PLAY [Dong bo NTP va VLAN chuan Cisco IOS] ***********************************`,
      '',
      `TASK [${firstTask}] ****************************************`,
      ...res.hosts.map((h) => `ok: [${h}]`),
      '',
      `TASK [${configTask}] *************************`,
      ...res.hosts.map((h) => (alreadyMatched ? `ok: [${h}]` : `changed: [${h}]`)),
      '',
      'PLAY RECAP *******************************************************************',
      ...res.hosts.map(
        (h) =>
          `${h.padEnd(10, ' ')} : ok=${taskCount}    changed=${alreadyMatched ? 0 : 1}    unreachable=0    failed=0    skipped=0`
      ),
    ];

    setAppliedFingerprint(res.fingerprint);

    setRunOutput({
      mode: 'apply',
      status: alreadyMatched ? 'idempotent-pass' : 'ok',
      command: 'ansible-playbook -i inventory.ini playbook.yml',
      lines: logLines,
      bannerVi: alreadyMatched
        ? 'Trạng thái đích đã tồn tại sẵn trên thiết bị nên Ansible ghi nhận changed=0 (Idempotent).'
        : 'Chạy lần 1 thành công (ok=2 changed=1): cấu hình NTP/VLAN mới đã được đẩy lên R1 và R2. Bây giờ hãy bấm "Chạy lần 2 (Kiểm tra Idempotency)" để kiểm chứng!',
    });
  };

  const handleRunIdempotency = () => {
    const res = validateAnsibleProject(inventory, playbook);
    if (!res.ok) {
      setRunOutput({
        mode: 'idempotency',
        status: 'err',
        command: 'ansible-playbook -i inventory.ini playbook.yml  # Run 2 (Idempotency Check)',
        lines: [
          'ERROR! Không thể kiểm tra Idempotency vì YAML/Inventory còn lỗi:',
          ...res.errors.map((e, i) => `  [${i + 1}] ${e}`),
        ],
        bannerVi: 'Sửa lỗi YAML trước khi kiểm tra tính lũy đẳng (Idempotency).',
      });
      return;
    }

    if (appliedFingerprint !== res.fingerprint) {
      setRunOutput({
        mode: 'idempotency',
        status: 'warn',
        command: 'ansible-playbook -i inventory.ini playbook.yml  # Run 2 (Idempotency Check)',
        lines: [
          '[INFO] Trạng thái hiện tại của playbook chưa được áp lên thiết bị (hoặc bạn vừa sửa nội dung YAML).',
          '→ Hãy bấm "Chạy lần 1 (Apply)" trước để thiết lập cấu hình đích, sau đó chạy lại nút này để xác nhận changed=0!',
        ],
        bannerVi:
          'Cần chạy Lần 1 (Apply) cho phiên bản YAML hiện tại trước khi chạy Lần 2 để kiểm tra Idempotency.',
      });
      return;
    }

    const taskCount = Math.max(2, res.taskNames.length);
    const firstTask = res.taskNames[0] ?? 'Thu thap thong tin thiet bi IOS';
    const configTask = res.taskNames[1] ?? 'Cau hinh NTP va VLAN theo trang thai dich';

    setRunOutput({
      mode: 'idempotency',
      status: 'idempotent-pass',
      command: 'ansible-playbook -i inventory.ini playbook.yml  # Run 2 (Idempotency Check)',
      lines: [
        `PLAY [Dong bo NTP va VLAN chuan Cisco IOS] ***********************************`,
        '',
        `TASK [${firstTask}] ****************************************`,
        ...res.hosts.map((h) => `ok: [${h}]`),
        '',
        `TASK [${configTask}] *************************`,
        ...res.hosts.map((h) => `ok: [${h}]`),
        '',
        'PLAY RECAP *******************************************************************',
        ...res.hosts.map(
          (h) =>
            `${h.padEnd(10, ' ')} : ok=${taskCount}    changed=0    unreachable=0    failed=0    skipped=0`
        ),
      ],
      bannerVi:
        'Idempotent PASS (ok=2 changed=0)! Theo CCNA v2.0 (5.5), module khai báo (state: merged) so sánh cấu hình đang chạy với trạng thái mong muốn: vì đã khớp 100%, Ansible KHÔNG đẩy lại lệnh dư thừa (changed=0) — đảm bảo an toàn khi chạy lặp lại hàng ngày qua CI/CD.',
    });
  };

  const handleLoadSolution = () => {
    setInventory(INITIAL_BROKEN_INVENTORY);
    setPlaybook(SOLUTION_PLAYBOOK);
    setAppliedFingerprint(null);
    setRunOutput(null);
  };

  const handleReset = () => {
    setInventory(INITIAL_BROKEN_INVENTORY);
    setPlaybook(INITIAL_BROKEN_PLAYBOOK);
    setAppliedFingerprint(null);
    setRunOutput(null);
  };

  return (
    <section
      className="my-7 not-prose"
      aria-label="Phòng thực hành Ansible Inventory, Playbook YAML và kiểm chứng Idempotency"
    >
      <div className="rbp-shell">
        <div className="rbp-inner p-4 sm:p-5 space-y-4">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                  <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                  CCNA 5.5 · Ansible Agentless &amp; Idempotency
                </span>
                {runOutput?.status === 'idempotent-pass' && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-[var(--status-ok-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--status-ok)]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ok=2 changed=0 · Idempotent PASS!
                  </span>
                )}
              </div>
              <h3 aria-label="Trình mô phỏng Ansible Inventory và Playbook YAML" className="text-base sm:text-[17px] font-semibold tracking-tight text-ink">
                Trình mô phỏng Ansible Inventory + Playbook YAML &amp; Kiểm chứng Idempotency
              </h3>
              <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                Sửa 2 lỗi trong <code className="font-mono">playbook.yml</code>, chạy <code className="font-mono">--syntax-check</code>, thực thi <strong>Lần 1 (Apply)</strong> rồi <strong>Lần 2</strong> để chứng minh tính lũy đẳng (<code className="font-mono">changed=0</code>).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleLoadSolution}
                className="rbp-btn-secondary h-8 rounded-[10px] px-2.5 text-xs"
              >
                <Wand2 className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
                Sửa mẫu chuẩn
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rbp-btn-secondary h-8 rounded-[10px] px-2.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Đặt lại
              </button>
            </div>
          </div>

          {/* Split Editor: inventory.ini & playbook.yml */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`${uid}-inv`}
                  className="font-mono text-xs font-semibold text-ink"
                >
                  inventory.ini
                </label>
                <span className="text-[10.5px] text-muted">INI · Group &amp; network_cli vars</span>
              </div>
              <textarea
                id={`${uid}-inv`}
                rows={11}
                value={inventory}
                onChange={(e) => setInventory(e.target.value)}
                spellCheck={false}
                className="w-full rounded-[12px] border border-[var(--hairline)] bg-[var(--cli-bg)] p-3 font-mono text-[11.5px] leading-relaxed text-[#e6edf3]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`${uid}-play`}
                  className="font-mono text-xs font-semibold text-ink"
                >
                  playbook.yml
                </label>
                <span className="text-[10.5px] text-muted">YAML · cisco.ios collection</span>
              </div>
              <textarea
                id={`${uid}-play`}
                rows={11}
                value={playbook}
                onChange={(e) => setPlaybook(e.target.value)}
                spellCheck={false}
                className="w-full rounded-[12px] border border-[var(--hairline)] bg-[var(--cli-bg)] p-3 font-mono text-[11.5px] leading-relaxed text-[#e6edf3]"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyntaxCheck}
              className="rbp-btn-secondary h-9 rounded-[10px] px-3 text-xs font-mono"
            >
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
              ansible-playbook --syntax-check
            </button>

            <button
              type="button"
              onClick={handleRunApply}
              className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Chạy lần 1 (Apply)
            </button>

            <button
              type="button"
              onClick={handleRunIdempotency}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-emerald-500/40 bg-[var(--status-ok-soft)] px-3.5 text-xs font-semibold text-[var(--status-ok)] transition-colors hover:border-emerald-500/65 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Chạy lần 2 (Kiểm tra Idempotency)
            </button>
          </div>

          {/* Simulated Ansible Control Node Output */}
          {runOutput && (
            <div className="space-y-3" aria-live="polite">
              <div className="rounded-[16px] p-[5px] bg-[var(--shell-bg)]">
                <div className="rounded-[12px] overflow-hidden border border-[var(--cli-border)] bg-[var(--cli-bg)] text-[#e6edf3]">
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[var(--cli-header)] border-b border-[var(--cli-border)] text-[11px] text-white/70">
                    <span className="font-mono truncate">$ {runOutput.command}</span>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-semibold uppercase ${
                        runOutput.status === 'err'
                          ? 'text-rose-400'
                          : runOutput.status === 'warn'
                            ? 'text-amber-300'
                            : 'text-emerald-400'
                      }`}
                    >
                      {runOutput.status === 'err'
                        ? 'FAILED'
                        : runOutput.status === 'idempotent-pass'
                          ? 'IDEMPOTENT PASS'
                          : runOutput.status === 'warn'
                            ? 'NOTICE'
                            : 'OK'}
                    </span>
                  </div>
                  <pre tabIndex={0} className="m-0 p-3.5 overflow-x-auto font-mono text-[11.5px] leading-relaxed whitespace-pre">
                    {runOutput.lines.map((line, idx) => {
                      const cls =
                        line.startsWith('ERROR!') || line.trim().startsWith('[1]') || line.trim().startsWith('[2]') || line.trim().startsWith('[3]')
                          ? 'text-rose-400'
                          : line.startsWith('changed:')
                            ? 'text-amber-300'
                            : line.startsWith('ok:') || line.startsWith('[OK]')
                              ? 'text-emerald-400'
                              : line.includes('changed=0')
                                ? 'text-emerald-300 font-semibold'
                                : line.includes('changed=1')
                                  ? 'text-amber-200 font-semibold'
                                  : 'text-[#e6edf3]';
                      return (
                        <span key={idx} className={`block ${cls}`}>
                          {line || ' '}
                        </span>
                      );
                    })}
                  </pre>
                </div>
              </div>

              <div
                className={`flex items-start gap-2.5 rounded-[12px] border p-3 text-xs sm:text-[13px] leading-relaxed text-ink ${
                  runOutput.status === 'idempotent-pass'
                    ? 'border-emerald-500/35 bg-[var(--status-ok-soft)]'
                    : runOutput.status === 'err'
                      ? 'border-rose-500/35 bg-[var(--status-err-soft)]'
                      : runOutput.status === 'warn'
                        ? 'border-amber-500/35 bg-[var(--status-warn-soft)]'
                        : 'border-blue-500/30 bg-[var(--accent-blue-soft)]'
                }`}
              >
                {runOutput.status === 'err' ? (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-err)]" aria-hidden="true" />
                ) : runOutput.status === 'warn' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warn)]" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                )}
                <span>{runOutput.bannerVi}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * PUBLIC ROUTER COMPONENT
 * ========================================================================== */

export function Domain5MicroLab({ lessonSlug }: Domain5MicroLabProps) {
  switch (lessonSlug) {
    case '5-1-vai-tro-agentic-ai-trong-netops':
      return <AgenticNetOpsLab />;
    case '5-2-thiet-ke-prompt-generative-ai-netops':
      return <GenAiPromptLab />;
    case '5-5-tu-dong-hoa-mang-voi-ansible':
      return <AnsibleIdempotencyLab />;
    default:
      return null;
  }
}

export default Domain5MicroLab;
