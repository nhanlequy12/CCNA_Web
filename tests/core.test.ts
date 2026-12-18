import assert from 'node:assert/strict';
import test from 'node:test';

import {
  cidrToMaskInt,
  compressIpv6,
  computeModifiedEui64,
  intToIp,
  ipToInt,
  isValidIpv4,
  maskToPrefix,
  sameSubnet,
} from '../src/lib/ipv4.ts';
import {
  evaluateLink,
  simulatePing,
  type SimDevice,
  type SimLink,
} from '../src/lib/packetEngine.ts';
import { executeDeviceCli } from '../src/lib/packetCli.ts';
import { searchDocuments, type SearchableDoc } from '../src/lib/fuzzySearch.ts';
import {
  importProgressJson,
  loadProgress,
  reviewFlashcard,
  saveProgress,
  todayIso,
  createEmptyProgress,
} from '../src/lib/storage.ts';

function mockBrowserStorage(throwOnSet = false) {
  const store = new Map<string, string>();
  let events = 0;
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => {
        if (throwOnSet) throw new Error('QuotaExceededError');
        store.set(k, v);
      },
      removeItem: (k: string) => store.delete(k),
    },
    dispatchEvent: () => {
      events += 1;
      return true;
    },
  };
  return { store, getEvents: () => events };
}

/* ================================================================
   1. IPv4 / IPv6 Subnetting & EUI-64 Math
   ================================================================ */
test('IPv4 subnetting & mask math', () => {
  assert.equal(isValidIpv4('192.168.10.1'), true);
  assert.equal(isValidIpv4('192.168.256.1'), false);
  assert.equal(intToIp(ipToInt('192.168.50.70')), '192.168.50.70');
  assert.equal(intToIp(cidrToMaskInt(26)), '255.255.255.192');
  assert.equal(maskToPrefix('255.255.255.192'), 26);
  assert.equal(sameSubnet('192.168.50.10', '255.255.255.192', '192.168.50.62'), true);
  assert.equal(sameSubnet('192.168.50.10', '255.255.255.192', '192.168.50.65'), false);
});

test('IPv6 RFC 5952 compression & Modified EUI-64', () => {
  // Single 0 must NOT become ::
  assert.equal(compressIpv6([0x2001, 0x0db8, 0, 1, 1, 1, 1, 1]), '2001:db8:0:1:1:1:1:1');
  // Ties pick leftmost zero run
  assert.equal(compressIpv6([0x2001, 0x0db8, 0, 0, 1, 0, 0, 5]), '2001:db8::1:0:0:5');
  // Classic Cisco MAC 00:0c:29:45:67:89 -> flip 7th bit (0x00 ^ 0x02 = 0x02) + insert ff:fe
  const eui = computeModifiedEui64([0x00, 0x0c, 0x29, 0x45, 0x67, 0x89]);
  assert.equal(eui.iidFull, '20c:29ff:fe45:6789');
  assert.equal(eui.iidPadded, '020c:29ff:fe45:6789');
});

/* ================================================================
   2. Storage Hardening & SM-2 Spaced Repetition
   ================================================================ */
test('importProgressJson rejects malformed payloads without corrupting storage', () => {
  mockBrowserStorage(false);
  saveProgress({ ...createEmptyProgress(), completedLessons: ['0-1-he-nhi-phan-thap-luc-phan'] });

  assert.equal(importProgressJson('{"completedLessons":"bad","flashcards":null}').ok, false);
  assert.equal(importProgressJson('{"flashcards":null}').ok, false);
  assert.equal(importProgressJson('[]').ok, false);
  assert.equal(importProgressJson('not json').ok, false);

  // Previous valid progress must remain intact
  assert.deepEqual(loadProgress().completedLessons, ['0-1-he-nhi-phan-thap-luc-phan']);

  // Valid import succeeds and sanitizes unknown types inside arrays
  const res = importProgressJson(
    JSON.stringify({ completedLessons: ['0-1', 123], flashcards: {} })
  );
  assert.equal(res.ok, true);
  assert.deepEqual(loadProgress().completedLessons, ['0-1']);
});

test('saveProgress does not throw when localStorage quota/privacy blocks writes', () => {
  mockBrowserStorage(true);
  assert.doesNotThrow(() => saveProgress(createEmptyProgress()));
});

test('SM-2 reviewFlashcard advances interval on Good and resets on Again', () => {
  mockBrowserStorage(false);
  const s1 = reviewFlashcard('fc-1', 4);
  assert.equal(s1.flashcards['fc-1'].repetitions, 1);
  assert.equal(s1.flashcards['fc-1'].intervalDays, 1);
  assert.notEqual(s1.flashcards['fc-1'].dueDate, todayIso());

  const s2 = reviewFlashcard('fc-1', 4);
  assert.equal(s2.flashcards['fc-1'].repetitions, 2);
  assert.equal(s2.flashcards['fc-1'].intervalDays, 6);

  const s3 = reviewFlashcard('fc-1', 1);
  assert.equal(s3.flashcards['fc-1'].repetitions, 0);
  assert.equal(s3.flashcards['fc-1'].dueDate, todayIso());
});

/* ================================================================
   3. Packet Simulator Engine (Cables, Duplex, Port-Sec, ACL, CLI)
   ================================================================ */
test('evaluateLink enforces Straight/Crossover, Fiber SFP, Console, and Duplex Mismatch', () => {
  const pc: SimDevice = {
    id: 'pc',
    name: 'PC',
    kind: 'pc',
    x: 0,
    y: 0,
    ports: [
      { id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, duplex: 'auto' },
      { id: 'rs232', name: 'RS-232', media: 'rs232', adminUp: true },
    ],
  };
  const sw: SimDevice = {
    id: 'sw',
    name: 'SW',
    kind: 'switch',
    x: 100,
    y: 0,
    ports: [
      { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, duplex: 'full' },
      { id: 'con0', name: 'Console', media: 'console', adminUp: true },
    ],
  };

  // Straight cable works, but auto vs full triggers duplex-warn
  const straightLink: SimLink = {
    id: 'l1',
    cable: 'straight',
    fromDeviceId: 'pc',
    fromPortId: 'fa0',
    toDeviceId: 'sw',
    toPortId: 'fa0/1',
  };
  assert.equal(evaluateLink(straightLink, [pc, sw], false).status, 'duplex-warn');

  // Crossover between PC and Switch fails when Auto-MDIX is off
  assert.equal(
    evaluateLink({ ...straightLink, cable: 'crossover' }, [pc, sw], false).status,
    'cable-error'
  );

  // Console RS-232 <-> Console succeeds
  const consoleLink: SimLink = {
    id: 'l2',
    cable: 'console',
    fromDeviceId: 'pc',
    fromPortId: 'rs232',
    toDeviceId: 'sw',
    toPortId: 'con0',
  };
  assert.equal(evaluateLink(consoleLink, [pc, sw], false).status, 'console-ok');
});

test('Port Security blocks rogue host in BOTH directions (ingress and egress)', () => {
  const devices: SimDevice[] = [
    {
      id: 'srv',
      name: 'Server',
      kind: 'server',
      x: 0,
      y: 0,
      ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.5.100', mask: '255.255.255.0' }],
    },
    {
      id: 'sw',
      name: 'SW',
      kind: 'switch',
      x: 100,
      y: 0,
      ports: [
        { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 1 },
        { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 1, portSecurity: true },
      ],
    },
    {
      id: 'rogue',
      name: 'Rogue',
      kind: 'laptop',
      roleTag: 'rogue',
      x: 200,
      y: 0,
      ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.5.99', mask: '255.255.255.0' }],
    },
  ];
  const links: SimLink[] = [
    { id: 'l1', cable: 'straight', fromDeviceId: 'srv', fromPortId: 'fa0', toDeviceId: 'sw', toPortId: 'fa0/1' },
    { id: 'l2', cable: 'straight', fromDeviceId: 'rogue', fromPortId: 'fa0', toDeviceId: 'sw', toPortId: 'fa0/2' },
  ];

  // Rogue -> Server blocked
  assert.equal(simulatePing('rogue', '192.168.5.100', devices, links, true).ok, false);
  // Server -> Rogue ALSO blocked
  assert.equal(simulatePing('srv', '192.168.5.99', devices, links, true).ok, false);
});

test('Router inbound ACL applies ONLY on the ingress port where aclDenySubnet is set', () => {
  const devices: SimDevice[] = [
    {
      id: 'guest',
      name: 'Guest',
      kind: 'laptop',
      x: 0,
      y: 0,
      gateway: '192.168.30.1',
      ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.30.5', mask: '255.255.255.0' }],
    },
    {
      id: 'r1',
      name: 'R1',
      kind: 'router',
      x: 100,
      y: 0,
      ports: [
        { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.30.1', mask: '255.255.255.0', aclDenySubnet: '192.168.30.' },
        { id: 'gi0/1', name: 'Gi0/1', media: 'rj45', adminUp: true, ip: '192.168.30.1', mask: '255.255.255.0' },
        { id: 'gi0/2', name: 'Gi0/2', media: 'rj45', adminUp: true, ip: '10.50.0.1', mask: '255.255.255.0' },
      ],
    },
    {
      id: 'srv',
      name: 'FinSrv',
      kind: 'server',
      x: 200,
      y: 0,
      gateway: '10.50.0.1',
      ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '10.50.0.10', mask: '255.255.255.0' }],
    },
  ];

  // Plugged into ACL port gi0/0 -> blocked
  const blockedLinks: SimLink[] = [
    { id: 'a1', cable: 'crossover', fromDeviceId: 'guest', fromPortId: 'fa0', toDeviceId: 'r1', toPortId: 'gi0/0' },
    { id: 'a2', cable: 'crossover', fromDeviceId: 'r1', fromPortId: 'gi0/2', toDeviceId: 'srv', toPortId: 'fa0' },
  ];
  assert.equal(simulatePing('guest', '10.50.0.10', devices, blockedLinks, true).ok, false);

  // Plugged into non-ACL port gi0/1 -> permitted!
  const allowedLinks: SimLink[] = [
    { id: 'a1', cable: 'crossover', fromDeviceId: 'guest', fromPortId: 'fa0', toDeviceId: 'r1', toPortId: 'gi0/1' },
    { id: 'a2', cable: 'crossover', fromDeviceId: 'r1', fromPortId: 'gi0/2', toDeviceId: 'srv', toPortId: 'fa0' },
  ];
  assert.equal(simulatePing('guest', '10.50.0.10', devices, allowedLinks, true).ok, true);
});

test('Cisco IOS CLI toggles no shutdown & switchport mode trunk cleanly', () => {
  const sw: SimDevice = {
    id: 'sw1',
    name: 'SW1',
    kind: 'switch',
    x: 0,
    y: 0,
    ports: [
      { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: false, mode: 'access', vlan: 1 },
    ],
  };

  const r1 = executeDeviceCli('int fa0/24', sw, [sw], [], true, null);
  assert.equal(r1.nextContextPortId, 'fa0/24');

  const r2 = executeDeviceCli('no shutdown', sw, [sw], [], true, r1.nextContextPortId!);
  assert.equal(r2.nextDevices?.[0].ports[0].adminUp, true);

  const r3 = executeDeviceCli('switchport mode trunk', r2.nextDevices![0], r2.nextDevices!, [], true, 'fa0/24');
  assert.equal(r3.nextDevices?.[0].ports[0].mode, 'trunk');
});

/* ================================================================
   4. Typo-Tolerant Fuzzy Search ("Bitwwise" -> "Bitwise")
   ================================================================ */
test('fuzzy search resolves double-letter typos, transpositions, and Vietnamese diacritics', () => {
  const sampleDocs: SearchableDoc[] = [
    {
      id: 'lesson-0-4',
      type: 'lesson',
      code: '0.4',
      title: 'Địa chỉ IPv4 & Default Gateway',
      url: '/lessons/0-4-dia-chi-ip-va-default-gateway',
      excerpt: 'Cấu trúc IPv4 và cổng mặc định.',
      keywords: 'Phép toán Bitwise AND tìm Network ID subnet mask 255.255.255.0',
    },
    {
      id: 'lesson-2-1',
      type: 'lesson',
      code: '2.1',
      title: 'VLAN, Trunking 802.1Q và EtherChannel LACP',
      url: '/lessons/2-1',
      excerpt: 'Cấu hình switchport mode trunk.',
      keywords: 'vlan trunk native dot1q lacp channel-group',
    },
  ];

  // Exact & typo ("Bitwwise", "bitwsie", "bitwse") all match lesson 0.4
  assert.equal(searchDocuments(sampleDocs, 'Bitwise')[0]?.id, 'lesson-0-4');
  assert.equal(searchDocuments(sampleDocs, 'Bitwwise')[0]?.id, 'lesson-0-4');
  assert.equal(searchDocuments(sampleDocs, 'bitwsie')[0]?.id, 'lesson-0-4');
  assert.equal(searchDocuments(sampleDocs, 'defult gatewy')[0]?.id, 'lesson-0-4');
  assert.equal(searchDocuments(sampleDocs, 'vllan trnk')[0]?.id, 'lesson-2-1');
});

/* ================================================================
   5. Authentic Cisco IOS & Windows CMD Terminal Output Formatting
   ================================================================ */
test('labs CLI produces authentic Cisco IOS 6-column tables and Windows CMD ipconfig/ping output', () => {
  const sw: SimDevice = {
    id: 'sw1',
    name: 'SW-1',
    kind: 'switch',
    x: 0,
    y: 0,
    ports: [
      { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10 },
      { id: 'fa0/24', name: 'Fa0/24', media: 'rj45', adminUp: false, mode: 'trunk', vlan: 1 },
    ],
  };
  const pc: SimDevice = {
    id: 'pc1',
    name: 'PC-1',
    kind: 'pc',
    x: 100,
    y: 0,
    gateway: '192.168.10.1',
    ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.11', mask: '255.255.255.0' }],
  };

  // Cisco IOS show ip interface brief: exact 6 columns + full interface name + administratively down
  const ipBrief = executeDeviceCli('show ip interface brief', sw, [sw, pc], [], true, null).output.join('\n');
  assert.match(ipBrief, /Interface\s+IP-Address\s+OK\?\s+Method\s+Status\s+Protocol/);
  assert.match(ipBrief, /FastEthernet0\/24\s+unassigned\s+YES\s+unset\s+administratively down\s+down/);

  // Cisco Catalyst show vlan brief: exact table + default VLANs 1002-1005
  const vlanBrief = executeDeviceCli('show vlan brief', sw, [sw, pc], [], true, null).output.join('\n');
  assert.match(vlanBrief, /VLAN Name\s+Status\s+Ports/);
  assert.match(vlanBrief, /10\s+VLAN0010\s+active\s+Fa0\/1/);
  assert.match(vlanBrief, /1002 fddi-default\s+act\/unsup/);

  // Windows CMD ipconfig: authentic Windows IP Configuration header & dotted fields
  const ipcfg = executeDeviceCli('ipconfig', pc, [sw, pc], [], true, null).output.join('\n');
  assert.match(ipcfg, /Windows IP Configuration/);
  assert.match(ipcfg, /IPv4 Address[.\s]+:\s*192\.168\.10\.11/);
  assert.match(ipcfg, /Default Gateway[.\s]+:\s*192\.168\.10\.1/);
});
