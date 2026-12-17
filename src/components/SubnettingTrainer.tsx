import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { loadProgress, recordSubnetAnswer, type SubnetStats } from '@/lib/storage';

type TrainerMode =
  | 'ipv4-subnet'
  | 'ipv4-mask'
  | 'ipv4-hosts'
  | 'ipv4-class'
  | 'ipv6-compress'
  | 'ipv6-eui64'
  | 'ipv6-type';

interface Problem {
  mode: TrainerMode;
  badge: string;
  prompt: string;
  placeholder: string;
  answer: string;
  acceptedAnswers: string[];
  steps: string[];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function ipToInt(octets: number[]): number {
  return (
    ((octets[0] << 24) >>> 0) +
    ((octets[1] << 16) >>> 0) +
    ((octets[2] << 8) >>> 0) +
    (octets[3] >>> 0)
  );
}

function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

function cidrToMaskInt(cidr: number): number {
  return cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
}

function compressIpv6(groups: number[]): string {
  const hex = groups.map((g) => g.toString(16));
  // RFC 5952: find longest run of consecutive 0s with length > 1
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0; i < 8; i++) {
    if (groups[i] === 0) {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }
  if (bestLen < 2) return hex.join(':');
  const left = hex.slice(0, bestStart).join(':');
  const right = hex.slice(bestStart + bestLen).join(':');
  return `${left}::${right}`;
}

function generateProblem(mode: TrainerMode): Problem {
  if (mode === 'ipv4-subnet') {
    const cidr = randInt(17, 30);
    const baseChoice = randInt(0, 2);
    const octets =
      baseChoice === 0
        ? [10, randInt(0, 255), randInt(0, 255), randInt(1, 254)]
        : baseChoice === 1
          ? [172, randInt(16, 31), randInt(0, 255), randInt(1, 254)]
          : [192, 168, randInt(0, 255), randInt(1, 254)];

    const rawIpInt = ipToInt(octets);
    const maskInt = cidrToMaskInt(cidr);
    const netInt = (rawIpInt & maskInt) >>> 0;
    const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
    const usableCount = Math.max(1, (bcastInt - netInt - 1) >>> 0);
    const hostOffset = randInt(1, Math.min(254, usableCount));
    const ipInt = (netInt + hostOffset) >>> 0;
    const hostOctets = [
      (ipInt >>> 24) & 255,
      (ipInt >>> 16) & 255,
      (ipInt >>> 8) & 255,
      ipInt & 255,
    ];
    const firstHost = intToIp((netInt + 1) >>> 0);
    const lastHost = intToIp((bcastInt - 1) >>> 0);

    const askType = randInt(0, 3);
    const ipStr = hostOctets.join('.');
    const maskStr = intToIp(maskInt);
    const interestingOctetIdx = Math.floor((cidr - 1) / 8);
    const maskOctet = (maskInt >>> (24 - interestingOctetIdx * 8)) & 255;
    const blockSize = 256 - maskOctet;

    const commonSteps = [
      `Bước 1: /${cidr} tương ứng Subnet Mask là ${maskStr}.`,
      `Bước 2: Octet thú vị (interesting octet) là octet thứ ${interestingOctetIdx + 1} (giá trị mask = ${maskOctet}) → Bước nhảy (block size) = 256 - ${maskOctet} = ${blockSize}.`,
      `Bước 3: Bội số của ${blockSize} gần nhất ≤ ${hostOctets[interestingOctetIdx]} là ${Math.floor(hostOctets[interestingOctetIdx] / blockSize) * blockSize}.`,
      `→ Network ID: ${intToIp(netInt)}/${cidr} | Broadcast: ${intToIp(bcastInt)} | Dải Host khả dụng: ${firstHost} – ${lastHost}.`,
    ];

    if (askType === 0) {
      const ans = intToIp(netInt);
      return {
        mode,
        badge: 'IPv4 · Network ID',
        prompt: `Tìm địa chỉ mạng (Network ID) của host ${ipStr}/${cidr}:`,
        placeholder: 'Ví dụ: 192.168.10.64',
        answer: ans,
        acceptedAnswers: [ans, `${ans}/${cidr}`],
        steps: commonSteps,
      };
    }
    if (askType === 1) {
      const ans = intToIp(bcastInt);
      return {
        mode,
        badge: 'IPv4 · Broadcast',
        prompt: `Tìm địa chỉ Broadcast của mạng chứa host ${ipStr}/${cidr}:`,
        placeholder: 'Ví dụ: 192.168.10.127',
        answer: ans,
        acceptedAnswers: [ans],
        steps: commonSteps,
      };
    }
    if (askType === 2) {
      return {
        mode,
        badge: 'IPv4 · First Usable Host',
        prompt: `Tìm địa chỉ host khả dụng đầu tiên (First Usable IP) của mạng chứa ${ipStr}/${cidr}:`,
        placeholder: 'Ví dụ: 192.168.10.65',
        answer: firstHost,
        acceptedAnswers: [firstHost],
        steps: commonSteps,
      };
    }
    return {
      mode,
      badge: 'IPv4 · Last Usable Host',
      prompt: `Tìm địa chỉ host khả dụng cuối cùng (Last Usable IP) của mạng chứa ${ipStr}/${cidr}:`,
      placeholder: 'Ví dụ: 192.168.10.126',
      answer: lastHost,
      acceptedAnswers: [lastHost],
      steps: commonSteps,
    };
  }

  if (mode === 'ipv4-mask') {
    const cidr = randInt(8, 30);
    const maskStr = intToIp(cidrToMaskInt(cidr));
    const toMask = randInt(0, 1) === 0;
    if (toMask) {
      return {
        mode,
        badge: 'IPv4 · CIDR → Mask',
        prompt: `Đổi tiền tố /${cidr} sang dạng thập phân có dấu chấm (Dotted-Decimal Subnet Mask):`,
        placeholder: 'Ví dụ: 255.255.255.192',
        answer: maskStr,
        acceptedAnswers: [maskStr],
        steps: [
          `/${cidr} nghĩa là có ${cidr} bit 1 liên tiếp từ trái sang phải.`,
          `Chia theo từng octet 8 bit: ${Math.floor(cidr / 8)} octet đầy đủ (255) và phần dư ${cidr % 8} bit 1.`,
          `Kết quả: ${maskStr}.`,
        ],
      };
    }
    return {
      mode,
      badge: 'IPv4 · Mask → CIDR',
      prompt: `Đổi Subnet Mask ${maskStr} sang ký hiệu CIDR (ví dụ /26):`,
      placeholder: 'Ví dụ: /26',
      answer: `/${cidr}`,
      acceptedAnswers: [`/${cidr}`, `${cidr}`],
      steps: [
        `Đếm số bit 1 trong từng octet của ${maskStr}.`,
        `Tổng số bit 1 là ${cidr} → ký hiệu CIDR là /${cidr}.`,
      ],
    };
  }

  if (mode === 'ipv4-hosts') {
    const cidr = randInt(20, 30);
    const hostBits = 32 - cidr;
    const usable = Math.pow(2, hostBits) - 2;
    return {
      mode,
      badge: 'IPv4 · Số Host khả dụng',
      prompt: `Một subnet có tiền tố /${cidr} (${intToIp(cidrToMaskInt(cidr))}) cấp được tối đa bao nhiêu địa chỉ host khả dụng?`,
      placeholder: 'Nhập một số nguyên (ví dụ: 62)',
      answer: String(usable),
      acceptedAnswers: [String(usable)],
      steps: [
        `Số bit host h = 32 - ${cidr} = ${hostBits} bit.`,
        `Số địa chỉ host khả dụng = 2^${hostBits} - 2 = ${Math.pow(2, hostBits)} - 2 = ${usable} (trừ Network ID và Broadcast).`,
      ],
    };
  }

  if (mode === 'ipv4-class') {
    const cases: { ip: string; type: string; accepted: string[]; reason: string }[] = [
      {
        ip: `10.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`,
        type: 'Private',
        accepted: ['private', 'rfc 1918', 'rfc1918'],
        reason: 'Thuộc dải 10.0.0.0/8 (RFC 1918 Private IPv4).',
      },
      {
        ip: `172.${randInt(16, 31)}.${randInt(0, 255)}.${randInt(1, 254)}`,
        type: 'Private',
        accepted: ['private', 'rfc 1918', 'rfc1918'],
        reason: 'Thuộc dải 172.16.0.0/12 (172.16.0.0 – 172.31.255.255, RFC 1918).',
      },
      {
        ip: `172.${randInt(32, 40)}.${randInt(0, 255)}.${randInt(1, 254)}`,
        type: 'Public',
        accepted: ['public'],
        reason: 'Nằm NGOÀI dải 172.16.0.0 – 172.31.255.255 nên đây là địa chỉ Public (bẫy kinh điển trong đề CCNA!).',
      },
      {
        ip: `192.168.${randInt(0, 255)}.${randInt(1, 254)}`,
        type: 'Private',
        accepted: ['private', 'rfc 1918', 'rfc1918'],
        reason: 'Thuộc dải 192.168.0.0/16 (RFC 1918 Private IPv4).',
      },
      {
        ip: `169.254.${randInt(1, 254)}.${randInt(1, 254)}`,
        type: 'APIPA',
        accepted: ['apipa', 'link-local', 'link local'],
        reason: 'Thuộc dải 169.254.0.0/16 (RFC 3927 APIPA / Link-Local) — máy trạm tự gán khi không gặp DHCP Server.',
      },
      {
        ip: `127.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`,
        type: 'Loopback',
        accepted: ['loopback'],
        reason: 'Toàn bộ dải 127.0.0.0/8 dành riêng cho Loopback kiểm thử nội bộ host (RFC 1122).',
      },
    ];
    const picked = cases[randInt(0, cases.length - 1)];
    return {
      mode,
      badge: 'IPv4 · Phân loại địa chỉ',
      prompt: `Địa chỉ ${picked.ip} thuộc loại nào? (Nhập một trong các từ: Public, Private, APIPA, Loopback)`,
      placeholder: 'Private / Public / APIPA / Loopback',
      answer: picked.type,
      acceptedAnswers: picked.accepted,
      steps: [picked.reason],
    };
  }

  if (mode === 'ipv6-compress') {
    const groups = [
      0x2001,
      0x0db8,
      randInt(0, 1) === 0 ? 0 : randInt(1, 0x00ff),
      0,
      0,
      randInt(0, 1) === 0 ? 0 : randInt(1, 0x00ff),
      randInt(0, 1) === 0 ? 0 : randInt(1, 0x00ff),
      randInt(1, 0x0fff),
    ];
    const full = groups.map((g) => g.toString(16).padStart(4, '0')).join(':');
    const compressed = compressIpv6(groups);
    return {
      mode,
      badge: 'IPv6 · Rút gọn chuẩn RFC 5952',
      prompt: `Rút gọn địa chỉ IPv6 sau theo chuẩn ngắn gọn nhất (RFC 5952): ${full}`,
      placeholder: 'Ví dụ: 2001:db8::1',
      answer: compressed,
      acceptedAnswers: [compressed],
      steps: [
        `Bước 1 (Bỏ số 0 đứng đầu mỗi nhóm 16-bit): ${groups.map((g) => g.toString(16)).join(':')}.`,
        `Bước 2 (Thay chuỗi dài nhất gồm ≥ 2 nhóm toàn 0 bằng '::', chỉ dùng 1 lần duy nhất): ${compressed}.`,
        `Lưu ý RFC 5952: chữ hex viết thường và không rút gọn một nhóm '0' đơn lẻ thành '::'.`,
      ],
    };
  }

  if (mode === 'ipv6-eui64') {
    const macBytes = [
      randInt(0, 255) & 0xfe, // Ensure valid Unicast MAC (I/G bit = 0)
      randInt(0, 255),
      randInt(0, 255),
      randInt(0, 255),
      randInt(0, 255),
      randInt(0, 255),
    ];
    const macStr = macBytes.map((b) => b.toString(16).padStart(2, '0')).join(':');
    const flippedFirst = macBytes[0] ^ 0x02;
    const g5 = (flippedFirst << 8) | macBytes[1];
    const g6 = (macBytes[2] << 8) | 0xff;
    const g7 = (0xfe << 8) | macBytes[3];
    const g8 = (macBytes[4] << 8) | macBytes[5];
    const iidFull = [g5, g6, g7, g8].map((g) => g.toString(16)).join(':');
    const iidPadded = [g5, g6, g7, g8].map((g) => g.toString(16).padStart(4, '0')).join(':');

    return {
      mode,
      badge: 'IPv6 · Modified EUI-64',
      prompt: `Tính phần Interface ID (64 bit cuối) theo chuẩn Modified EUI-64 từ địa chỉ MAC ${macStr} (chỉ nhập 4 nhóm hex cuối, cách nhau dấu ':'):`,
      placeholder: 'Ví dụ: 20c:29ff:fe45:6789',
      answer: iidFull,
      acceptedAnswers: [iidFull, iidPadded],
      steps: [
        `Bước 1 (Tách MAC thành 2 nửa và chèn FF:FE vào giữa): ${macBytes[0].toString(16).padStart(2, '0')}${macBytes[1].toString(16).padStart(2, '0')}:${macBytes[2].toString(16).padStart(2, '0')}ff:fe${macBytes[3].toString(16).padStart(2, '0')}:${macBytes[4].toString(16).padStart(2, '0')}${macBytes[5].toString(16).padStart(2, '0')}.`,
        `Bước 2 (Đảo bit thứ 7 — U/L bit — của byte đầu 0x${macBytes[0].toString(16).padStart(2, '0')}): ${macBytes[0].toString(2).padStart(8, '0')} XOR 00000010 = ${flippedFirst.toString(2).padStart(8, '0')} (0x${flippedFirst.toString(16).padStart(2, '0')}).`,
        `Bước 3 (Rút gọn số 0 đầu mỗi nhóm): ${iidFull}.`,
      ],
    };
  }

  // ipv6-type
  const ipv6Cases = [
    {
      addr: `2001:db8:${randInt(10, 99)}::1/64`,
      ans: 'GUA',
      accepted: ['gua', 'global unicast', 'global unicast address'],
      reason: 'Bắt đầu bằng 2000::/3 (ký tự hex đầu là 2 hoặc 3) → Global Unicast Address (GUA).',
    },
    {
      addr: `fd${randInt(10, 99)}:1234:abcd::10/64`,
      ans: 'ULA',
      accepted: ['ula', 'unique local', 'unique local address'],
      reason: 'Thuộc tiền tố fc00::/7 (thực tế sinh ngẫu nhiên trong fd00::/8) → Unique Local Address (ULA, RFC 4193).',
    },
    {
      addr: `fe80::${randInt(1, 999)}/64`,
      ans: 'Link-Local',
      accepted: ['link-local', 'link local', 'lla'],
      reason: 'Thuộc tiền tố fe80::/10 → Link-Local Unicast, bắt buộc có trên mọi giao diện IPv6 nhưng router không chuyển tiếp ra ngoài link.',
    },
    {
      addr: 'ff02::1',
      ans: 'Multicast',
      accepted: ['multicast'],
      reason: 'Bắt đầu bằng ff00::/8 → Multicast (ff02::1 là All-Nodes Link-Local Multicast).',
    },
    {
      addr: '::1/128',
      ans: 'Loopback',
      accepted: ['loopback'],
      reason: '::1/128 là địa chỉ IPv6 Loopback (tương đương 127.0.0.1 ở IPv4).',
    },
  ];
  const p = ipv6Cases[randInt(0, ipv6Cases.length - 1)];
  return {
    mode,
    badge: 'IPv6 · Phân loại địa chỉ',
    prompt: `Địa chỉ IPv6 ${p.addr} thuộc loại nào? (Nhập: GUA, ULA, Link-Local, Multicast hoặc Loopback)`,
    placeholder: 'GUA / ULA / Link-Local / Multicast / Loopback',
    answer: p.ans,
    acceptedAnswers: p.accepted,
    steps: [p.reason],
  };
}

const MODE_LABELS: { id: TrainerMode; label: string; group: 'IPv4' | 'IPv6' }[] = [
  { id: 'ipv4-subnet', label: 'Network / Broadcast / Host', group: 'IPv4' },
  { id: 'ipv4-mask', label: 'CIDR ↔ Subnet Mask', group: 'IPv4' },
  { id: 'ipv4-hosts', label: 'Tính số Host khả dụng', group: 'IPv4' },
  { id: 'ipv4-class', label: 'Public / Private / APIPA', group: 'IPv4' },
  { id: 'ipv6-compress', label: 'Rút gọn IPv6 (RFC 5952)', group: 'IPv6' },
  { id: 'ipv6-eui64', label: 'Tính Modified EUI-64', group: 'IPv6' },
  { id: 'ipv6-type', label: 'Nhận diện loại IPv6', group: 'IPv6' },
];

const INITIAL_PROBLEM: Problem = {
  mode: 'ipv4-subnet',
  badge: 'IPv4 · Network ID',
  prompt: 'Tìm địa chỉ mạng (Network ID) của host 192.168.10.75/26:',
  placeholder: 'Ví dụ: 192.168.10.64',
  answer: '192.168.10.64',
  acceptedAnswers: ['192.168.10.64', '192.168.10.64/26'],
  steps: [
    'Bước 1: /26 tương ứng Subnet Mask là 255.255.255.192.',
    'Bước 2: Octet thú vị (interesting octet) là octet thứ 4 (giá trị mask = 192) → Bước nhảy (block size) = 256 - 192 = 64.',
    'Bước 3: Bội số của 64 gần nhất ≤ 75 là 64.',
    '→ Network ID: 192.168.10.64/26 | Broadcast: 192.168.10.127 | Dải Host khả dụng: 192.168.10.65 – 192.168.10.126.',
  ],
};

export default function SubnettingTrainer() {
  const [mode, setMode] = useState<TrainerMode>('ipv4-subnet');
  const [problem, setProblem] = useState<Problem>(INITIAL_PROBLEM);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState<{ correct: boolean } | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [stats, setStats] = useState<SubnetStats>({
    totalAnswered: 0,
    totalCorrect: 0,
    currentStreak: 0,
    bestStreak: 0,
  });

  useEffect(() => {
    setStats(loadProgress().subnetStats);
  }, []);

  const nextQuestion = (nextMode: TrainerMode = mode) => {
    setProblem(generateProblem(nextMode));
    setInput('');
    setChecked(null);
    setShowSteps(false);
  };

  const handleModeChange = (m: TrainerMode) => {
    setMode(m);
    nextQuestion(m);
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || checked) return;
    const normalized = input.trim().toLowerCase();
    const isCorrect = problem.acceptedAnswers.some((a) => a.toLowerCase() === normalized);
    setChecked({ correct: isCorrect });
    setShowSteps(true);
    const updated = recordSubnetAnswer(isCorrect);
    setStats(updated.subnetStats);
  };

  const accuracy =
    stats.totalAnswered === 0
      ? 0
      : Math.round((stats.totalCorrect / stats.totalAnswered) * 100);

  return (
    <div className="space-y-6">
      {/* Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Tổng câu đã luyện', val: String(stats.totalAnswered), cls: 'text-ink' },
          { label: 'Độ chính xác', val: `${accuracy}%`, cls: 'text-[var(--status-ok)]' },
          { label: 'Chuỗi đúng hiện tại', val: String(stats.currentStreak), cls: 'text-[var(--accent-blue)]' },
          { label: 'Kỷ lục chuỗi đúng', val: String(stats.bestStreak), cls: 'text-ink' },
        ].map((s) => (
          <div key={s.label} className="rbp-shell">
            <div className="rbp-inner p-4">
              <div className="text-xs text-muted">{s.label}</div>
              <div className={`mt-1.5 font-mono text-[28px] font-medium leading-none tracking-[-0.04em] tabular-nums ${s.cls}`}>
                {s.val}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mode Selector */}
      <div className="rbp-shell">
        <div className="rbp-inner p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold text-muted uppercase tracking-wider w-12">IPv4</span>
            {MODE_LABELS.filter((m) => m.group === 'IPv4').map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`rounded-[9px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === m.id
                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                    : 'border border-[var(--hairline)] bg-[var(--control-soft)] text-muted hover:text-ink'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold text-muted uppercase tracking-wider w-12">IPv6</span>
            {MODE_LABELS.filter((m) => m.group === 'IPv6').map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`rounded-[9px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mode === m.id
                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                    : 'border border-[var(--hairline)] bg-[var(--control-soft)] text-muted hover:text-ink'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Problem Box */}
      <div className="rbp-shell-lg">
        <div className="rbp-inner-lg p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--accent-blue)]">
              {problem.badge}
            </span>
            <button
              type="button"
              onClick={() => nextQuestion()}
              className="rbp-btn-secondary h-8 rounded-[9px] px-3 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Đổi đề ngẫu nhiên
            </button>
          </div>

          <p className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-ink leading-snug">
            {problem.prompt}
          </p>

          <form onSubmit={handleCheck} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={problem.placeholder}
              disabled={Boolean(checked)}
              autoComplete="off"
              spellCheck={false}
              className="flex-1 rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--shell-bg)] px-4 py-2.5 font-mono text-base text-ink placeholder:text-muted"
            />
            {!checked ? (
              <button
                type="submit"
                className="rbp-btn-primary h-11 rounded-[12px] px-5 text-sm"
              >
                Kiểm tra đáp án
              </button>
            ) : (
              <button
                type="button"
                onClick={() => nextQuestion()}
                className="rbp-btn-primary h-11 rounded-[12px] px-5 text-sm"
              >
                Câu tiếp theo →
              </button>
            )}
          </form>

          {!checked && (
            <button
              type="button"
              onClick={() => setShowSteps((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {showSteps ? 'Ẩn lời giải từng bước' : 'Xem cách giải từng bước'}
            </button>
          )}

          {checked && (
            <div
              className={`flex items-start gap-2.5 rounded-[12px] border p-4 text-sm ${
                checked.correct
                  ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-ink'
                  : 'border-rose-500/35 bg-[var(--status-err-soft)] text-ink'
              }`}
            >
              {checked.correct ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-ok)] mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-[var(--status-err)] mt-0.5" />
              )}
              <p className="font-medium">
                {checked.correct ? 'Chính xác!' : 'Chưa đúng. Đáp án chuẩn là: '}
                {!checked.correct && (
                  <code className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 font-mono text-ink">
                    {problem.answer}
                  </code>
                )}
              </p>
            </div>
          )}

          {showSteps && (
            <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-2 text-sm">
              <p className="font-medium text-ink">Lời giải từng bước:</p>
              <ul className="space-y-1.5">
                {problem.steps.map((s, i) => (
                  <li key={i} className="font-mono text-xs sm:text-sm text-muted">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Quick Cheat-Sheet */}
      <div className="rbp-shell">
        <div className="rbp-inner p-5 sm:p-6">
          <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
            Bảng tra cứu nhanh Subnetting IPv4 (/24 – /30)
          </h2>
          <div className="mt-4 overflow-x-auto rounded-[12px] border border-[var(--hairline)]">
            <table className="w-full border-collapse text-left font-mono text-xs sm:text-sm tabular-nums">
              <thead>
                <tr className="border-b border-[var(--hairline)] bg-[var(--shell-bg)] text-muted">
                  <th className="px-3.5 py-2.5">CIDR</th>
                  <th className="px-3.5 py-2.5">Subnet Mask</th>
                  <th className="px-3.5 py-2.5">Bước nhảy (Block)</th>
                  <th className="px-3.5 py-2.5">Tổng IP</th>
                  <th className="px-3.5 py-2.5">Host khả dụng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {[
                  ['/24', '255.255.255.0', '1 (octet 3)', '256', '254'],
                  ['/25', '255.255.255.128', '128', '128', '126'],
                  ['/26', '255.255.255.192', '64', '64', '62'],
                  ['/27', '255.255.255.224', '32', '32', '30'],
                  ['/28', '255.255.255.240', '16', '16', '14'],
                  ['/29', '255.255.255.248', '8', '8', '6'],
                  ['/30', '255.255.255.252', '4', '4', '2'],
                ].map((row) => (
                  <tr key={row[0]} className="hover:bg-[var(--control-soft)]">
                    <td className="px-3.5 py-2 font-semibold text-[var(--accent-blue)]">{row[0]}</td>
                    <td className="px-3.5 py-2 text-ink">{row[1]}</td>
                    <td className="px-3.5 py-2 text-muted">{row[2]}</td>
                    <td className="px-3.5 py-2 text-muted">{row[3]}</td>
                    <td className="px-3.5 py-2 font-semibold text-[var(--status-ok)]">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
