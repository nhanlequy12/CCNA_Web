import assert from 'node:assert/strict';
import test from 'node:test';

import { analyzeIpv4Cidr } from '../src/lib/ipv4.ts';
import { executeDeviceCli } from '../src/lib/packetCli.ts';
import { createDefaultPorts, simulatePing, type SimDevice, type SimLink, type SimPort } from '../src/lib/packetEngine.ts';

const pc = (id: string, ip: string, mask: string, gateway = ''): SimDevice => ({
  id, name: id.toUpperCase(), kind: 'pc', x: 0, y: 0, gateway,
  ports: [{ id: 'fa0', name: 'Fa0', media: 'rj45', adminUp: true, ip, mask }],
});
const router = (id: string, ports: Partial<SimPort>[]): SimDevice => ({
  id, name: id.toUpperCase(), kind: 'router', x: 0, y: 0,
  ports: ports.map((p) => ({ id: p.id!, name: p.id!.replace('gi', 'Gi'), media: 'rj45', adminUp: true, ...p })),
});
const sw = (id: string, patch: Record<string, Partial<SimPort>> = {}): SimDevice => ({
  id, name: id.toUpperCase(), kind: 'switch', x: 0, y: 0,
  ports: createDefaultPorts('switch').map((p) => ({ ...p, ...patch[p.id] })),
});
const link = (id: string, a: string, ap: string, b: string, bp: string): SimLink => ({
  id, cable: 'straight', fromDeviceId: a, fromPortId: ap, toDeviceId: b, toPortId: bp,
});

// PC1 — R1 (192.168.1.1 | 10.0.0.1/30) — R2 (10.0.0.2/30 | 192.168.2.1) — PC2
const twoRouters = {
  devices: [
    pc('pc1', '192.168.1.10', '255.255.255.0', '192.168.1.1'),
    router('r1', [{ id: 'gi0/0', ip: '192.168.1.1', mask: '255.255.255.0' }, { id: 'gi0/1', ip: '10.0.0.1', mask: '255.255.255.252' }]),
    router('r2', [{ id: 'gi0/0', ip: '192.168.2.1', mask: '255.255.255.0' }, { id: 'gi0/1', ip: '10.0.0.2', mask: '255.255.255.252' }]),
    pc('pc2', '192.168.2.10', '255.255.255.0', '192.168.2.1'),
  ],
  links: [link('l1', 'pc1', 'fa0', 'r1', 'gi0/0'), link('l2', 'r1', 'gi0/1', 'r2', 'gi0/1'), link('l3', 'r2', 'gi0/0', 'pc2', 'fa0')],
};
const ping = (from: string, ip: string, t = twoRouters) => simulatePing(from, ip, t.devices, t.links, true).ok;

test('#1 a router pings without a default gateway (connected, remote, own interface)', () => {
  assert.equal(ping('r1', '10.0.0.2'), true);
  assert.equal(ping('r1', '192.168.2.10'), true);
  assert.equal(ping('r1', '10.0.0.1'), true);
  const out = executeDeviceCli('ping 10.0.0.2', twoRouters.devices[1], twoRouters.devices, twoRouters.links, true, null, { mode: 'priv' });
  assert.ok(out.output.includes('!!!!!'));
});

test("#2 pings to a router's far interfaces and to your own IP succeed", () => {
  assert.equal(ping('pc1', '10.0.0.1'), true);
  assert.equal(ping('pc1', '192.168.2.1'), true);
  assert.equal(ping('pc1', '192.168.1.10'), true);
});

test('#10 IOS abbreviations, extra spaces and interface name prefixes are accepted', () => {
  const r1: SimDevice = { id: 'r1', name: 'R1', kind: 'router', x: 0, y: 0, ports: createDefaultPorts('router') };
  const run = (cmd: string, mode: 'priv' | 'config' | 'config-if') =>
    executeDeviceCli(cmd, r1, [r1], [], true, null, { mode, activePortId: mode === 'config-if' ? 'gi0/0' : undefined });
  for (const cmd of ['sh running-config', 'sh ip int br', 'wr mem', 'copy run start', 'do wr mem']) {
    assert.doesNotMatch(run(cmd, 'priv').output.join('\n'), /Invalid input/, cmd);
  }
  assert.equal(run('conf term', 'priv').nextSession?.mode, 'config');
  assert.equal(run('int gig0/1', 'config').nextSession?.activePortId, 'gi0/1');
  assert.equal(run('int g 0/2', 'config').nextSession?.activePortId, 'gi0/2');
  assert.equal(run('no  shutdown', 'config-if').nextDevices?.[0].ports[0].adminUp, true);
  const withIp = [{ ...r1, ports: r1.ports.map((p) => (p.id === 'gi0/0' ? { ...p, ip: '10.1.1.1' } : p)) }];
  const cleared = executeDeviceCli('no ip address', withIp[0], withIp, [], true, null, { mode: 'config-if', activePortId: 'gi0/0' });
  assert.equal(cleared.nextDevices?.[0].ports[0].ip, '');
});

test('#11/#12 ip address and switchport access vlan reject invalid values', () => {
  const r1: SimDevice = { id: 'r1', name: 'R1', kind: 'router', x: 0, y: 0, ports: createDefaultPorts('router') };
  const ipCmd = (cmd: string) => executeDeviceCli(cmd, r1, [r1], [], true, null, { mode: 'config-if', activePortId: 'gi0/0' });
  assert.match(ipCmd('ip address 192.168.1.0 255.255.255.0').output[0], /Bad mask \/24 for address 192\.168\.1\.0/);
  assert.match(ipCmd('ip address 192.168.1.1 255.0.255.0').output[0], /Bad mask 0xFF00FF00/);
  assert.match(ipCmd('ip address 192.168.1.1 0.0.0.0').output[0], /Bad mask 0x0 /);
  assert.equal(ipCmd('ip address 10.0.0.1 255.255.255.254').nextDevices?.[0].ports[0].ip, '10.0.0.1');

  const s = sw('sw');
  const swCmd = (cmd: string, port: string) => executeDeviceCli(cmd, s, [s], [], true, null, { mode: 'config-if', activePortId: port });
  assert.equal(swCmd('ip address 192.168.1.5 255.255.255.0', 'fa0/1').nextDevices, undefined);
  assert.equal(swCmd('switchport access vlan 5000', 'fa0/1').nextDevices, undefined);
  assert.equal(swCmd('switchport access vlan 0', 'fa0/1').nextDevices, undefined);
  assert.equal(swCmd('switchport access vlan 10', 'gi0/1').nextDevices?.[0].ports.find((p) => p.id === 'gi0/1')?.mode, 'trunk');
});

test('#13 show standby brief prints real peers with the same election as the ping engine', () => {
  const hsrp = (id: string, n: number, pri: number) =>
    router(id, [{ id: 'gi0/0', ip: `192.168.10.${n}`, mask: '255.255.255.0', hsrpVip: '192.168.10.254', hsrpPriority: pri }]);
  const devices = [sw('sw'), hsrp('r1', 1, 100), hsrp('r2', 2, 100), pc('pc', '192.168.10.10', '255.255.255.0', '192.168.10.254')];
  const links = [link('a', 'sw', 'fa0/1', 'r1', 'gi0/0'), link('b', 'sw', 'fa0/2', 'r2', 'gi0/0'), link('c', 'sw', 'fa0/3', 'pc', 'fa0')];
  const brief = (d: SimDevice) => executeDeviceCli('show standby brief', d, devices, links, true, null, { mode: 'priv' }).output.at(-1);
  // Equal priority → higher IP (R2) is Active
  assert.match(brief(devices[2])!, /Active\s+local\s+192\.168\.10\.1\s+192\.168\.10\.254/);
  assert.match(brief(devices[1])!, /Standby\s+192\.168\.10\.2\s+local\s+192\.168\.10\.254/);
  assert.equal(simulatePing('pc', '192.168.10.254', devices, links, true).hops.includes('r2'), true);
});

test('#14 a trunk toward a router without subinterfaces only carries native VLAN 1', () => {
  const devices = [
    sw('sw', { 'fa0/1': { mode: 'trunk' }, 'fa0/2': { vlan: 10 } }),
    router('r1', [{ id: 'gi0/0', ip: '192.168.10.1', mask: '255.255.255.0' }]),
    pc('pc1', '192.168.10.10', '255.255.255.0', '192.168.10.1'),
  ];
  const links = [link('a', 'sw', 'fa0/1', 'r1', 'gi0/0'), link('b', 'sw', 'fa0/2', 'pc1', 'fa0')];
  assert.equal(simulatePing('pc1', '192.168.10.1', devices, links, true).ok, false);
  assert.equal(simulatePing('r1', '192.168.10.10', devices, links, true).ok, false);
  const arp = executeDeviceCli('show arp', devices[1], devices, links, true, null, { mode: 'priv' }).output.join('\n');
  assert.doesNotMatch(arp, /192\.168\.10\.10/);
});

test('#15 a subnet-mask mismatch fails in both directions when the replier has no route back', () => {
  const devices = [sw('sw'), pc('a', '192.168.1.10', '255.255.255.0'), pc('b', '192.168.1.130', '255.255.255.128')];
  const links = [link('1', 'sw', 'fa0/1', 'a', 'fa0'), link('2', 'sw', 'fa0/2', 'b', 'fa0')];
  assert.equal(simulatePing('a', '192.168.1.130', devices, links, true).ok, false);
  assert.equal(simulatePing('b', '192.168.1.10', devices, links, true).ok, false);
});

test('#20 IPv4 analyzer rejects double prefixes and labels 0.0.0.0 / 255.255.255.255', () => {
  assert.equal(analyzeIpv4Cidr('10.0.0.1/24/8').valid, false);
  assert.match(analyzeIpv4Cidr('0.0.0.0/0').ipType, /This network/);
  assert.match(analyzeIpv4Cidr('255.255.255.255/32').ipType, /Limited Broadcast/);
});
