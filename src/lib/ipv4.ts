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
