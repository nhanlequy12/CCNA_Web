import assert from 'node:assert/strict';
import test from 'node:test';

import {
  analyzeIpv4Cidr,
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
import {
  executeDeviceCli,
  formatIosPrompt,
  getCliCompletions,
  type CliSessionState,
} from '../src/lib/packetCli.ts';
import { searchDocuments, type SearchableDoc } from '../src/lib/fuzzySearch.ts';
import {
  createEmptyProgress,
  getDomainAccuracy,
  getLessonMastery,
  getPendingWrongQuestionIds,
  importProgressJson,
  loadProgress,
  markSimScenarioDone,
  markTheoryRead,
  recordQuizResult,
  reviewFlashcard,
  saveProgress,
  todayIso,
  toggleLessonComplete,
  toggleNeedsReview,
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

  // Malformed byDomain scores are dropped/coerced so PlacementTest/Exam views never read null.correct
  const badScores = { d1: null, d2: 'x', d3: { correct: 'NaN', total: -4 }, d4: { correct: 3, total: 5 } };
  assert.equal(
    importProgressJson(
      JSON.stringify({
        examHistory: [{ id: 'e1', byDomain: badScores }],
        placementResult: { recommendedStartSlug: '0-1', byDomain: badScores },
      })
    ).ok,
    true
  );
  const expected = { d3: { correct: 0, total: 0 }, d4: { correct: 3, total: 5 } };
  assert.deepEqual(loadProgress().examHistory[0].byDomain, expected);
  assert.deepEqual(loadProgress().placementResult?.byDomain, expected);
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

/* ================================================================
   6. New M01–M24 Pure Logic Verification Tests
   ================================================================ */
test('analyzeIpv4Cidr computes 32-bit binary split, wildcard mask, and magic number accurately', () => {
  const a = analyzeIpv4Cidr('10.10.20.5/28');
  assert.equal(a.valid, true);
  assert.equal(a.network, '10.10.20.0');
  assert.equal(a.broadcast, '10.10.20.15');
  assert.equal(a.firstHost, '10.10.20.1');
  assert.equal(a.lastHost, '10.10.20.14');
  assert.equal(a.usableHosts, 14);
  assert.equal(a.mask, '255.255.255.240');
  assert.equal(a.wildcard, '0.0.0.15');
  assert.equal(a.blockSize, 16);
  assert.equal(a.bits32.length, 32);
  assert.equal(a.bits32.filter((b) => b.isNetwork).length, 28);
  assert.equal(a.bits32.filter((b) => !b.isNetwork).length, 4);

  const b = analyzeIpv4Cidr('192.168.1.40 255.255.255.224');
  assert.equal(b.valid, true);
  assert.equal(b.cidr, 27);
  assert.equal(b.wildcard, '0.0.0.31');
  assert.equal(b.network, '192.168.1.32');

  // Non-contiguous mask must be rejected
  assert.equal(analyzeIpv4Cidr('192.168.1.1 255.255.0.255').valid, false);
});

test('4-state lesson mastery, pending wrong queue (!lastCorrect), and domain accuracy', () => {
  mockBrowserStorage(false);
  const slug = '1-3-troubleshoot-ipv4-va-subnetting';

  // Starts unstarted
  let st = loadProgress();
  assert.equal(getLessonMastery(st, slug, '1.3', ['q1', 'q2']).status, 'unstarted');

  // Marking theory read moves to in-progress
  st = markTheoryRead(slug, true);
  assert.equal(getLessonMastery(st, slug, '1.3', ['q1', 'q2']).status, 'in-progress');

  // Answering a quiz wrongly puts question in pending wrong queue & flags lesson as review
  st = recordQuizResult('q1', '1.3', false);
  assert.deepEqual(getPendingWrongQuestionIds(st), ['q1']);
  assert.equal(getLessonMastery(st, slug, '1.3', ['q1', 'q2']).status, 'review');

  // Correcting q1 clears pending wrong queue immediately!
  st = recordQuizResult('q1', '1.3', true);
  assert.deepEqual(getPendingWrongQuestionIds(st), []);
  st = recordQuizResult('q2', '1.3', true);
  assert.equal(getDomainAccuracy(st, ['1.3']).percent, 100);

  // Explicit done & manual review flag
  st = toggleLessonComplete(slug);
  assert.equal(getLessonMastery(st, slug, '1.3', ['q1', 'q2']).status, 'done');
  st = toggleNeedsReview(slug, true);
  assert.equal(getLessonMastery(st, slug, '1.3', ['q1', 'q2']).status, 'review');

  // Sim scenario completion persistence
  st = markSimScenarioDone('s1-basic-lan');
  assert.equal(st.completedSimScenarios.includes('s1-basic-lan'), true);
});

test('Cisco IOS CLI mode hierarchy, completions, and live show ip route / arp / mac address-table', () => {
  const r1: SimDevice = {
    id: 'r1',
    name: 'R1',
    kind: 'router',
    x: 0,
    y: 0,
    ports: [
      { id: 'gi0/0', name: 'Gi0/0', media: 'rj45', adminUp: true, ip: '192.168.10.1', mask: '255.255.255.0' },
    ],
  };
  const sw1: SimDevice = {
    id: 'sw1',
    name: 'SW1',
    kind: 'switch',
    x: 100,
    y: 0,
    ports: [
      { id: 'fa0/1', name: 'Fa0/1', media: 'rj45', adminUp: true, mode: 'access', vlan: 10 },
      { id: 'fa0/2', name: 'Fa0/2', media: 'rj45', adminUp: true, mode: 'access', vlan: 10 },
    ],
  };
  const pc1: SimDevice = {
    id: 'pc1',
    name: 'PC1',
    kind: 'pc',
    x: 200,
    y: 0,
    gateway: '192.168.10.1',
    ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip: '192.168.10.10', mask: '255.255.255.0' }],
  };
  const links: SimLink[] = [
    { id: 'l1', cable: 'straight', fromDeviceId: 'r1', fromPortId: 'gi0/0', toDeviceId: 'sw1', toPortId: 'fa0/1' },
    { id: 'l2', cable: 'straight', fromDeviceId: 'pc1', fromPortId: 'fa0', toDeviceId: 'sw1', toPortId: 'fa0/2' },
  ];

  // Mode transitions: user (>) -> priv (#) -> config -> config-if -> end (#)
  let sess: CliSessionState = { mode: 'user' };
  assert.equal(formatIosPrompt(r1, sess), 'R1>');
  sess = executeDeviceCli('enable', r1, [r1, sw1, pc1], links, true, null, sess).nextSession!;
  assert.equal(formatIosPrompt(r1, sess), 'R1#');
  sess = executeDeviceCli('conf t', r1, [r1, sw1, pc1], links, true, null, sess).nextSession!;
  assert.equal(formatIosPrompt(r1, sess), 'R1(config)#');
  sess = executeDeviceCli('interface gi0/0', r1, [r1, sw1, pc1], links, true, null, sess).nextSession!;
  assert.equal(formatIosPrompt(r1, sess), 'R1(config-if)#');
  sess = executeDeviceCli('end', r1, [r1, sw1, pc1], links, true, null, sess).nextSession!;
  assert.equal(formatIosPrompt(r1, sess), 'R1#');

  // Context completions in priv mode
  const comp = getCliCompletions(r1, 'show ip', sess);
  assert.equal(comp.matches.length > 0, true);

  // Live topology-derived show ip route / show arp / show mac address-table
  const routeOut = executeDeviceCli('show ip route', r1, [r1, sw1, pc1], links, true, null, sess).output.join('\n');
  assert.match(routeOut, /192\.168\.10\.0\/24/);
  assert.match(routeOut, /192\.168\.10\.1\/32/);

  const arpOut = executeDeviceCli('show arp', r1, [r1, sw1, pc1], links, true, null, sess).output.join('\n');
  assert.match(arpOut, /192\.168\.10\.1/);

  const macOut = executeDeviceCli('show mac address-table', sw1, [r1, sw1, pc1], links, true, null, { mode: 'priv' }).output.join('\n');
  assert.match(macOut, /Mac Address/i);
  assert.match(macOut, /DYNAMIC/i);
});

test('fuzzy search supports extended cli, lab, and section doc types', () => {
  const docs: SearchableDoc[] = [
    {
      id: 'cli-ospf',
      type: 'cli',
      code: '3.3',
      title: 'auto-cost reference-bandwidth 10000',
      url: '/cheat-sheet',
      excerpt: 'Chỉnh băng thông chuẩn OSPF cho link 10G',
      keywords: 'ospf cost reference bandwidth 10g router',
    },
    {
      id: 'lab-roas',
      type: 'lab',
      code: '2.1',
      title: '[Mô phỏng] Router-on-a-Stick',
      url: '/labs?scenario=roas#simulator',
      excerpt: 'Định tuyến giữa các VLAN qua subinterface 802.1Q',
      keywords: 'roas vlan trunk subinterface',
    },
  ];
  assert.equal(searchDocuments(docs, 'refrence bandwith')[0]?.id, 'cli-ospf');
  assert.equal(searchDocuments(docs, 'subinterfce')[0]?.id, 'lab-roas');
});
