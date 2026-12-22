import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, HardDrive, Laptop, Monitor, Terminal } from 'lucide-react';

type OsKey = 'windows' | 'macos' | 'linux';

interface ToolDownloadCard {
  id: string;
  anchor: string;
  name: string;
  tier: 'Bắt buộc' | 'Khuyên dùng' | 'Tùy chọn';
  badge: string;
  desc: string;
  primaryUrl: string;
  primaryLabel: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  specs: string;
  byOs: Record<
    OsKey,
    {
      fileHint: string;
      cmd?: string;
      note: string;
    }
  >;
}

const TOOLS: ToolDownloadCard[] = [
  {
    id: 'packet-tracer',
    anchor: '#packet-tracer',
    name: 'Cisco Packet Tracer',
    tier: 'Bắt buộc',
    badge: 'Miễn phí · Lab chính',
    desc: 'Phần mềm mô phỏng mạng chính thức của Cisco (Simulation Mode, Router/Switch/WLC/PC). Chạy mượt trên mọi laptop.',
    primaryUrl: 'https://www.netacad.com/resources/lab-downloads',
    primaryLabel: 'Mở trang tải NetAcad',
    secondaryUrl: 'https://www.netacad.com/cisco-packet-tracer',
    secondaryLabel: 'Tạo tài khoản miễn phí',
    specs: 'RAM ≥ 4 GB · Trống ~1.5 GB · 64-bit',
    byOs: {
      windows: {
        fileHint: 'Windows Desktop Version (64-bit .exe)',
        note: 'Tải trên netacad.com sau khi đăng nhập tài khoản NetAcad / Skills For All miễn phí, chạy .exe Next → Finish.',
      },
      macos: {
        fileHint: 'macOS Desktop Version (.dmg / .pkg)',
        note: 'Hỗ trợ macOS 12+ (cả Intel & Apple Silicon). Mở gói cài kéo vào Applications và đăng nhập NetAcad.',
      },
      linux: {
        fileHint: 'Ubuntu Desktop Version (64-bit .deb)',
        cmd: 'sudo apt-get update && sudo apt-get install -y ./CiscoPacketTracer_*_Ubuntu_64bit.deb',
        note: 'Dùng apt-get install ./file.deb thay vì dpkg -i để tự động kéo đủ thư viện phụ thuộc.',
      },
    },
  },
  {
    id: 'cml-free',
    anchor: '#cml-gns3',
    name: 'Cisco Modeling Labs (CML Free)',
    tier: 'Khuyên dùng',
    badge: 'Miễn phí 5 node · IOS thật',
    desc: 'Chạy hệ điều hành Cisco IOSv / IOSvL2 / IOL thật hợp pháp từ Cisco, hỗ trợ đủ lệnh nâng cao của CCNA v2.0.',
    primaryUrl: 'https://software.cisco.com/download/home',
    primaryLabel: 'Tải trên Cisco Software',
    secondaryUrl: 'https://id.cisco.com/',
    secondaryLabel: 'Tạo Cisco ID',
    specs: 'RAM ≥ 16 GB · CPU bật VT-x/AMD-V · ~20 GB ổ cứng',
    byOs: {
      windows: {
        fileHint: '2 file bắt buộc: cml2_free_*.ova + refplat-*.iso.zip',
        note: 'Import .ova vào VMware Workstation Pro (miễn phí cá nhân) hoặc VirtualBox, giải nén refplat.zip rồi gắn .iso vào ổ CD ảo.',
      },
      macos: {
        fileHint: '2 file bắt buộc: cml2_free_*.ova + refplat-*.iso.zip',
        note: 'Cần Mac Intel chạy VMware Fusion (miễn phí cá nhân); Mac Apple Silicon nên dùng CML trên máy chủ/PC x86 hoặc DevNet Sandbox.',
      },
      linux: {
        fileHint: '2 file bắt buộc: cml2_free_*.ova + refplat-*.iso.zip',
        note: 'Import .ova vào VMware Workstation / KVM-QEMU, gắn file refplat .iso vào CD-ROM ảo và truy cập Web UI qua HTTPS.',
      },
    },
  },
  {
    id: 'wireshark',
    anchor: '#wireshark',
    name: 'Wireshark + Npcap',
    tier: 'Bắt buộc',
    badge: 'Mã nguồn mở · Mục tiêu 2.4',
    desc: 'Bắt và giải mã gói tin trực tiếp trên card mạng: ARP, DHCP DORA, DNS, TCP 3-way handshake, OSPF Hello.',
    primaryUrl: 'https://www.wireshark.org/download.html',
    primaryLabel: 'Tải Wireshark chính thức',
    secondaryUrl: 'https://npcap.com/',
    secondaryLabel: 'Driver Npcap (Win)',
    specs: 'RAM ≥ 2 GB · Miễn phí 100%',
    byOs: {
      windows: {
        fileHint: 'Windows x64 Installer (.exe) + tích chọn cài Npcap',
        cmd: 'winget install --id WiresharkFoundation.Wireshark -e',
        note: 'Có thể tải .exe trực tiếp hoặc chạy lệnh winget trên PowerShell; nhớ giữ tích cài Npcap.',
      },
      macos: {
        fileHint: 'macOS Arm64 / Intel (.dmg) + Install ChmodBPF.pkg',
        cmd: 'brew install --cask wireshark',
        note: 'Sau khi kéo vào Applications, chạy thêm Install ChmodBPF.pkg để bắt gói không cần root.',
      },
      linux: {
        fileHint: 'Gói wireshark từ kho apt chính thức',
        cmd: 'sudo apt update && sudo apt install -y wireshark && sudo usermod -aG wireshark $USER',
        note: 'Chọn Yes khi hỏi quyền non-superusers, sau đó đăng xuất và đăng nhập lại.',
      },
    },
  },
  {
    id: 'putty',
    anchor: '#putty-teraterm',
    name: 'PuTTY & Tera Term',
    tier: 'Bắt buộc',
    badge: 'Console 9600-8-N-1 · SSH',
    desc: 'Mở phiên Console vật lý cắm cáp xanh vào Router/Switch thật hoặc quản trị từ xa qua SSH.',
    primaryUrl: 'https://www.chiark.greenend.org.uk/~sgtatham/putty/latest.html',
    primaryLabel: 'Tải PuTTY chính thức',
    secondaryUrl: 'https://teratermproject.github.io/index-en.html',
    secondaryLabel: 'Tải Tera Term',
    specs: 'Siêu nhẹ (~4 MB) · Miễn phí',
    byOs: {
      windows: {
        fileHint: 'putty-64bit-<ver>-installer.msi (64-bit x86)',
        cmd: 'winget install --id PuTTY.PuTTY -e',
        note: 'Ngoài PuTTY, Windows 10/11 đã có sẵn OpenSSH (chạy thẳng ssh user@ip trong PowerShell).',
      },
      macos: {
        fileHint: 'Dùng sẵn Terminal (ssh + screen /dev/tty.usbserial 9600)',
        cmd: 'brew install putty',
        note: 'macOS có sẵn lệnh ssh và screen để mở cổng Console USB-Serial ngay không cần app ngoài.',
      },
      linux: {
        fileHint: 'putty hoặc minicom / screen',
        cmd: 'sudo apt update && sudo apt install -y putty minicom',
        note: 'Thêm user vào nhóm dialout (sudo usermod -aG dialout $USER) để đọc cổng /dev/ttyUSB0.',
      },
    },
  },
  {
    id: 'ansible',
    anchor: '#ansible',
    name: 'Ansible + cisco.ios',
    tier: 'Bắt buộc',
    badge: 'Mục tiêu 5.5 · NetOps',
    desc: 'Tự động hóa cấu hình và sao lưu hàng loạt thiết bị Cisco IOS/IOS XE qua SSH bằng playbook YAML.',
    primaryUrl: 'https://docs.ansible.com/projects/ansible/latest/network/getting_started/index.html',
    primaryLabel: 'Tài liệu Ansible chính thức',
    specs: 'Python 3.10+ · Chạy trên WSL2 / macOS / Linux',
    byOs: {
      windows: {
        fileHint: 'Cài WSL2 (Ubuntu) trước, rồi cài Ansible bên trong Ubuntu',
        cmd: 'wsl --install -d Ubuntu',
        note: 'Ansible Control Node không chạy trực tiếp trên Windows gốc — cài WSL2 rồi thực hiện bước 2 ở mục 5 bên dưới.',
      },
      macos: {
        fileHint: 'Cài qua Homebrew + pip venv + cisco.ios collection',
        cmd: 'brew install ansible && ansible-galaxy collection install cisco.ios',
        note: 'Khuyên cài thêm paramiko trong môi trường Python nếu kết nối IOS cũ.',
      },
      linux: {
        fileHint: 'Python venv + ansible-core + cisco.ios',
        cmd: 'pip install ansible-core paramiko && ansible-galaxy collection install cisco.ios',
        note: 'Chạy thẳng trong terminal Ubuntu/Debian, xem đầy đủ lệnh tạo venv ở mục 5 bên dưới.',
      },
    },
  },
  {
    id: 'gns3',
    anchor: '#cml-gns3',
    name: 'GNS3 Simulator',
    tier: 'Tùy chọn',
    badge: 'Mã nguồn mở · Đa hãng',
    desc: 'Giả lập topology lớn kết hợp Cisco, Linux Docker, Firewall — không giới hạn số lượng node.',
    primaryUrl: 'https://www.gns3.com/software/download',
    primaryLabel: 'Tải GNS3 chính thức',
    secondaryUrl: 'https://docs.gns3.com/docs/',
    secondaryLabel: 'Tài liệu cài GNS3 VM',
    specs: 'RAM ≥ 16 GB · Không kèm sẵn IOS image',
    byOs: {
      windows: {
        fileHint: 'GNS3-all-in-one-regular.exe + GNS3 VM (.ova)',
        note: 'Cài bộ all-in-one (tích chọn GNS3 VM nếu chạy IOSv/QEMU). Cần tự có image Cisco IOS hợp lệ.',
      },
      macos: {
        fileHint: 'GNS3-<ver>.dmg + GNS3 VM',
        note: 'Tải bản .dmg từ gns3.com và ghép với GNS3 VM chạy trên VMware Fusion.',
      },
      linux: {
        fileHint: 'Cài trực tiếp qua PPA chính thức của GNS3 trên Ubuntu',
        cmd: 'sudo add-apt-repository ppa:gns3/ppa && sudo apt update && sudo apt install -y gns3-gui gns3-server',
        note: 'Chạy KVM native trên Linux nhanh và đỡ tốn RAM hơn so với chạy lồng VM trên Windows.',
      },
    },
  },
];

const OS_TABS: { id: OsKey; label: string; icon: typeof Monitor }[] = [
  { id: 'windows', label: 'Windows 10 / 11', icon: Monitor },
  { id: 'macos', label: 'macOS', icon: Laptop },
  { id: 'linux', label: 'Ubuntu / Linux', icon: Terminal },
];

export default function ToolDownloadHub() {
  const [os, setOs] = useState<OsKey>('windows');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCmd = async (id: string, cmd: string, e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      const rect = e.currentTarget.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent('ccna-fx-pulse', {
          detail: {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            label: 'COPIED · CMD',
            kind: 'ok',
          },
        })
      );
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="rbp-shell-lg" aria-label="Trung tâm tải công cụ CCNA chính hãng">
      <div className="rbp-inner-lg p-5 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
              <Download className="h-3 w-3" /> Link tải chính hãng 100%
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-ink">
              Trung tâm tải nhanh bộ công cụ Cisco &amp; Lab mạng
            </h2>
            <p className="text-xs sm:text-sm text-muted">
              Chọn hệ điều hành bạn đang dùng để xem đúng file cần tải, lệnh cài 1 dòng và link trang chủ chính thức (tuyệt đối không tải bản crack ngoài luồng).
            </p>
          </div>

          {/* OS Switcher */}
          <div
            role="tablist"
            aria-label="Chọn hệ điều hành"
            className="inline-flex shrink-0 flex-wrap items-center gap-1 rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1"
          >
            {OS_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = os === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setOs(tab.id)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-[9px] px-3 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--fg)] text-[var(--bg)] shadow-xs'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Tool Download Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {TOOLS.map((tool) => {
            const osInfo = tool.byOs[os];
            const tierTone =
              tool.tier === 'Bắt buộc'
                ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                : tool.tier === 'Khuyên dùng'
                  ? 'border-blue-500/35 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                  : 'border-[var(--hairline)] bg-[var(--control-soft)] text-muted';

            return (
              <div
                key={tool.id}
                className="flex flex-col justify-between gap-4 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 sm:p-5 transition-colors hover:border-[var(--hairline-strong)]"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <a
                        href={tool.anchor}
                        className="text-base font-semibold tracking-[-0.02em] text-ink hover:text-[var(--accent-blue)] transition-colors"
                      >
                        {tool.name}
                      </a>
                      <div className="mt-0.5 text-[11px] font-mono text-muted">{tool.badge}</div>
                    </div>
                    <span className={`rounded-[6px] border px-2 py-0.5 text-[10.5px] font-semibold ${tierTone}`}>
                      {tool.tier}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-muted">{tool.desc}</p>

                  {/* Selected OS file / command box */}
                  <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] p-3 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-ink">
                      <HardDrive className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" />
                      <span className="font-semibold truncate">{osInfo.fileHint}</span>
                    </div>

                    {osInfo.cmd && (
                      <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--cli-border)] bg-[var(--cli-bg)] px-2.5 py-1.5">
                        <code tabIndex={0} className="overflow-x-auto whitespace-pre font-mono text-[10.5px] text-[#6ee7b7]">
                          {osInfo.cmd}
                        </code>
                        <button
                          type="button"
                          onClick={(e) => copyCmd(tool.id, osInfo.cmd!, e)}
                          aria-label={`Copy lệnh cài ${tool.name}`}
                          className="inline-flex h-6 shrink-0 items-center gap-1 rounded bg-white/10 px-2 font-sans text-[10px] font-medium text-white/85 hover:bg-white/20 cursor-pointer"
                        >
                          {copiedId === tool.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-300" />
                              <span>Đã copy</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <p className="text-[11.5px] leading-relaxed text-muted">{osInfo.note}</p>
                    <div className="text-[10.5px] font-mono text-muted">{tool.specs}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={tool.primaryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{tool.primaryLabel}</span>
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  </a>

                  {tool.secondaryUrl && tool.secondaryLabel && (
                    <a
                      href={tool.secondaryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rbp-btn-secondary h-9 rounded-[10px] px-3 text-xs"
                    >
                      <span>{tool.secondaryLabel}</span>
                      <ExternalLink className="h-3 w-3 text-muted" />
                    </a>
                  )}

                  <a
                    href={tool.anchor}
                    className="ml-auto text-[11px] font-medium text-[var(--accent-blue)] hover:underline"
                  >
                    Xem từng bước ↓
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
