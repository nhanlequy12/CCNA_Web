export function isValidIpv4(ip?: string): boolean {
  if (!ip) return false;
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

export function ipToInt(ip: string | number[]): number {
  const parts = typeof ip === 'string' ? ip.trim().split('.').map(Number) : ip;
  return (
    ((parts[0] << 24) >>> 0) +
    ((parts[1] << 16) >>> 0) +
    ((parts[2] << 8) >>> 0) +
    (parts[3] >>> 0)
  ) >>> 0;
}

export function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

export function cidrToMaskInt(cidr: number): number {
  return cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
}

export function sameSubnet(ipA: string, maskA: string, ipB: string): boolean {
  if (!isValidIpv4(ipA) || !isValidIpv4(maskA) || !isValidIpv4(ipB)) return false;
  const m = ipToInt(maskA);
  return (ipToInt(ipA) & m) === (ipToInt(ipB) & m);
}

export function maskToPrefix(mask?: string): number {
  if (!isValidIpv4(mask)) return 24;
  const m = ipToInt(mask!);
  let bits = 0;
  for (let i = 31; i >= 0; i--) {
    if ((m >>> i) & 1) bits++;
    else break;
  }
  return bits;
}

/**
 * RFC 5952 canonical IPv6 compression:
 * longest run of consecutive 0 groups with length >= 2 (leftmost on ties).
 */
export function compressIpv6(groups: number[]): string {
  const hex = groups.map((g) => g.toString(16));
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

export function computeModifiedEui64(macBytes: number[]): {
  iidFull: string;
  iidPadded: string;
  flippedFirst: number;
} {
  const flippedFirst = macBytes[0] ^ 0x02;
  const g5 = (flippedFirst << 8) | macBytes[1];
  const g6 = (macBytes[2] << 8) | 0xff;
  const g7 = (0xfe << 8) | macBytes[3];
  const g8 = (macBytes[4] << 8) | macBytes[5];
  const groups = [g5, g6, g7, g8];
  return {
    flippedFirst,
    iidFull: groups.map((g) => g.toString(16)).join(':'),
    iidPadded: groups.map((g) => g.toString(16).padStart(4, '0')).join(':'),
  };
}

export interface Ipv4BitCell {
  index: number;
  octet: number;
  bit: '0' | '1';
  isNetwork: boolean;
}

export interface Ipv4CidrAnalysis {
  valid: boolean;
  error?: string;
  ip: string;
  cidr: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  blockSize: number;
  interestingOctet: number; // 1..4
  ipType: string;
  binaryOctets: string[];
  maskBinaryOctets: string[];
  bits32: Ipv4BitCell[];
}

export function classifyIpv4Address(ip: string): string {
  const [a, b] = ip.split('.').map(Number);
  if (a === 0) return 'This network (RFC 1122 – 0.0.0.0/8)';
  if (ip.trim() === '255.255.255.255') return 'Limited Broadcast (RFC 919 – 255.255.255.255/32)';
  if (a === 10) return 'Private (RFC 1918 – 10.0.0.0/8)';
  if (a === 172 && b >= 16 && b <= 31) return 'Private (RFC 1918 – 172.16.0.0/12)';
  if (a === 192 && b === 168) return 'Private (RFC 1918 – 192.168.0.0/16)';
  if (a === 127) return 'Loopback (RFC 1122 – 127.0.0.0/8)';
  if (a === 169 && b === 254) return 'Link-Local / APIPA (RFC 3927 – 169.254.0.0/16)';
  if (a >= 224 && a <= 239) return 'Multicast (Class D – 224.0.0.0/4)';
  if (a >= 240) return 'Reserved / Experimental (Class E)';
  if (a === 100 && b >= 64 && b <= 127) return 'CGNAT Shared Space (RFC 6598 – 100.64.0.0/10)';
  return 'Public Routable IPv4';
}

export function isContiguousMask(mask: string): boolean {
  if (!isValidIpv4(mask)) return false;
  const m = ipToInt(mask);
  const inv = (~m) >>> 0;
  return ((inv + 1) & inv) === 0;
}

/**
 * Parses either "192.168.10.25/26" or "192.168.10.25 255.255.255.192"
 * into full 32-bit binary network/host breakdown + wildcard mask.
 */
export function analyzeIpv4Cidr(rawInput: string): Ipv4CidrAnalysis {
  const empty: Ipv4CidrAnalysis = {
    valid: false,
    error: 'Nhập dạng IP/CIDR (vd: 10.10.20.5/28) hoặc IP Mask (vd: 192.168.1.40 255.255.255.224).',
    ip: '',
    cidr: 24,
    mask: '',
    wildcard: '',
    network: '',
    broadcast: '',
    firstHost: '',
    lastHost: '',
    totalAddresses: 0,
    usableHosts: 0,
    blockSize: 0,
    interestingOctet: 4,
    ipType: '',
    binaryOctets: [],
    maskBinaryOctets: [],
    bits32: [],
  };

  const trimmed = rawInput.trim();
  if (!trimmed) return empty;

  let ip = '';
  let cidr = -1;

  if (trimmed.includes('/')) {
    const parts = trimmed.split('/').map((s) => s.trim());
    const [ipPart, prefixPart] = parts;
    if (parts.length !== 2 || !isValidIpv4(ipPart) || !/^\d+$/.test(prefixPart ?? '')) {
      return { ...empty, error: 'Định dạng IPv4 hoặc prefix /0–/32 không hợp lệ.' };
    }
    const p = Number(prefixPart);
    if (p < 0 || p > 32) {
      return { ...empty, error: 'Prefix CIDR phải nằm trong khoảng /0 đến /32.' };
    }
    ip = ipPart;
    cidr = p;
  } else {
    const tokens = trimmed.split(/\s+/);
    if (tokens.length !== 2 || !isValidIpv4(tokens[0]) || !isContiguousMask(tokens[1])) {
      return {
        ...empty,
        error: 'Nhập IP/CIDR (vd: 172.16.10.5/26) hoặc IP + Subnet Mask liên tục hợp lệ.',
      };
    }
    ip = tokens[0];
    cidr = maskToPrefix(tokens[1]);
  }

  const ipInt = ipToInt(ip);
  const maskInt = cidrToMaskInt(cidr);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - cidr);
  const usableHosts = cidr === 32 ? 1 : cidr === 31 ? 2 : Math.max(0, totalAddresses - 2);
  const firstHostInt = cidr >= 31 ? networkInt : (networkInt + 1) >>> 0;
  const lastHostInt = cidr >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

  const maskParts = intToIp(maskInt).split('.').map(Number);
  const interestingIdx = maskParts.findIndex((o) => o !== 255);
  const interestingOctet = interestingIdx === -1 ? 4 : interestingIdx + 1;
  const blockSize = interestingIdx === -1 ? 1 : 256 - maskParts[interestingIdx];

  const ipParts = ip.split('.').map(Number);
  const binaryOctets = ipParts.map((n) => n.toString(2).padStart(8, '0'));
  const maskBinaryOctets = maskParts.map((n) => n.toString(2).padStart(8, '0'));
  const bitStr = binaryOctets.join('');
  const bits32: Ipv4BitCell[] = bitStr.split('').map((ch, i) => ({
    index: i,
    octet: Math.floor(i / 8) + 1,
    bit: ch === '1' ? '1' : '0',
    isNetwork: i < cidr,
  }));

  return {
    valid: true,
    ip,
    cidr,
    mask: intToIp(maskInt),
    wildcard: intToIp(wildcardInt),
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    firstHost: intToIp(firstHostInt),
    lastHost: intToIp(lastHostInt),
    totalAddresses,
    usableHosts,
    blockSize,
    interestingOctet,
    ipType: classifyIpv4Address(ip),
    binaryOctets,
    maskBinaryOctets,
    bits32,
  };
}
