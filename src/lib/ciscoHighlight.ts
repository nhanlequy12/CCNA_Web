function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const IOS_PROMPT_REGEX = /^([A-Za-z0-9._-]+(?:\([a-zA-Z0-9-]+\))?[#>])\s*(.*)$/;

const IOS_PRIMARY_COMMANDS = new Set([
  'enable',
  'disable',
  'configure',
  'terminal',
  'exit',
  'end',
  'show',
  'interface',
  'ip',
  'ipv6',
  'no',
  'shutdown',
  'hostname',
  'banner',
  'service',
  'line',
  'password',
  'secret',
  'username',
  'login',
  'transport',
  'copy',
  'write',
  'reload',
  'speed',
  'duplex',
  'description',
  'mdix',
  'ping',
  'traceroute',
  'debug',
  'undebug',
  'clear',
  'do',
  'switchport',
  'vlan',
  'default-router',
  'network',
  'dns-server',
  'lease',
  'domain-name',
  'excluded-address',
  'spanning-tree',
  'channel-group',
  'power',
  'cdp',
  'lldp',
  'router',
  'router-id',
  'passive-interface',
  'standby',
  'vrrp',
  'aaa',
  'tacacs',
  'radius',
  'address',
  'key',
  'server',
  'crypto',
  'access-list',
  'access-class',
  'permit',
  'deny',
  'storm-control',
  'verify',
  'boot',
  'dir',
  'logging',
  'snmp-server',
  'netconf-yang',
  'restconf',
  'device-role',
  'test',
  'name',
]);

export function detectCiscoMode(code: string): string {
  if (/\(config-ext-nacl\)#/.test(code)) return 'Extended ACL Config';
  if (/\(config-std-nacl\)#/.test(code)) return 'Standard ACL Config';
  if (/\(config-router\)#/.test(code)) return 'Router Config';
  if (/\(config-server-tacacs\)#|\(config-radius-server\)#/.test(code)) return 'AAA Server Config';
  if (/\(config-sg-[^)]+\)#/.test(code)) return 'AAA Group Config';
  if (/\(config-nd-raguard\)#/.test(code)) return 'RA Guard Policy';
  if (/\(config-if[^)]*\)#/.test(code)) return 'Interface Config';
  if (/\(dhcp-config\)#/.test(code)) return 'DHCP Pool Config';
  if (/\(config-line\)#/.test(code)) return 'Line Config';
  if (/\(config\)#/.test(code)) return 'Global Config';
  if (/^[A-Za-z0-9._-]+#/m.test(code)) return 'Privileged EXEC';
  if (/^[A-Za-z0-9._-]+>/m.test(code)) return 'User EXEC';
  return 'Cisco IOS CLI';
}

export function extractCopyableCommands(code: string): string {
  const lines = code.trimEnd().split('\n');
  const commandLines = lines
    .map((line) => {
      const m = line.match(IOS_PROMPT_REGEX);
      if (m) return m[2];
      return line;
    })
    .filter((l) => l.trim().length > 0 && !l.trim().startsWith('!'));

  // If the block looks like pure show output (no prompts at all), return full text
  const hasPrompts = lines.some((l) => IOS_PROMPT_REGEX.test(l));
  if (!hasPrompts) return code.trimEnd();
  return commandLines.join('\n');
}

function highlightCommandSegment(cmdText: string): string {
  // Highlight IPs, CIDR, MACs, and keywords safely
  const escaped = escapeHtml(cmdText);
  const parts = escaped.split(/(\s+)/);
  return parts
    .map((token, idx) => {
      if (/^\s+$/.test(token)) return token;
      if (idx === 0 || (idx === 2 && parts[0].toLowerCase() === 'no')) {
        if (IOS_PRIMARY_COMMANDS.has(token.toLowerCase())) {
          return `<span class="ios-cmd">${token}</span>`;
        }
      }
      if (/^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?$/.test(token)) {
        return `<span class="ios-ip">${token}</span>`;
      }
      if (/^[0-9a-fA-F:]{3,}(?:\/\d{1,3})?$/.test(token) && token.includes(':')) {
        return `<span class="ios-ip">${token}</span>`;
      }
      if (/^(?:[0-9a-fA-F]{4}\.){2}[0-9a-fA-F]{4}$/.test(token)) {
        return `<span class="ios-ip">${token}</span>`;
      }
      if (
        /^(?:gigabitethernet|fastethernet|ethernet|serial|loopback|vlan|gi|fa|g|f)\d+(?:\/\d+)*$/i.test(
          token
        )
      ) {
        return `<span class="ios-kw">${token}</span>`;
      }
      return token;
    })
    .join('');
}

function highlightOutputLine(line: string): string {
  let html = escapeHtml(line);
  // Highlight error/problem tokens in show output
  html = html.replace(
    /\b(administratively down|err-disabled|down|notconnect|mismatch|CRC|late collision|collisions|input errors|output drops|runts|giants|CONFLICT|EXPIRED)\b/gi,
    '<span class="ios-err">$1</span>'
  );
  html = html.replace(
    /\b(is up|line protocol is up|Full-duplex|full-duplex|connected|ACTIVE|Bound|OK)\b/g,
    '<span class="ios-ok">$1</span>'
  );
  html = html.replace(
    /\b(Half-duplex|half-duplex|a-half|auto|10Mb\/s|100Mb\/s|1000Mb\/s)\b/g,
    '<span class="ios-warn">$1</span>'
  );
  // IPv4 addresses
  html = html.replace(
    /\b((?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?)\b/g,
    '<span class="ios-ip">$1</span>'
  );
  return html;
}

export function highlightCiscoIos(rawCode: string): string {
  const lines = rawCode.replace(/\r\n/g, '\n').trimEnd().split('\n');
  return lines
    .map((line) => {
      if (line.trim().startsWith('!')) {
        return `<span class="ios-comment">${escapeHtml(line)}</span>`;
      }
      const promptMatch = line.match(IOS_PROMPT_REGEX);
      if (promptMatch) {
        const [, prompt, rest] = promptMatch;
        return `<span class="ios-prompt">${escapeHtml(prompt)}</span> ${highlightCommandSegment(rest)}`;
      }
      return highlightOutputLine(line);
    })
    .join('\n');
}
