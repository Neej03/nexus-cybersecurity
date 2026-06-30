export interface NetworkPacket {
  id: string;
  time: string;
  source: string;
  destination: string;
  protocol: 'TCP' | 'UDP' | 'HTTP' | 'HTTPS' | 'ICMP';
  port: number;
  size: number;
  status: 'Allowed' | 'Flagged' | 'Blocked';
  info: string;
  hex: string;
  ascii: string;
}

const ips = [
  '192.168.1.104', '192.168.1.1', '10.0.0.15', '8.8.8.8', '1.1.1.1',
  '185.220.101.4', '142.250.190.46', '52.114.77.33', '104.244.42.1', '198.51.100.42'
];

const protocols: NetworkPacket['protocol'][] = ['TCP', 'UDP', 'HTTP', 'HTTPS', 'ICMP'];

const infos: Record<NetworkPacket['protocol'], string[]> = {
  TCP: ['SYN Connection Request', 'ACK Connection Response', 'FIN Termination Handshake', 'RST Connection Reset'],
  UDP: ['DNS Query: api.nexus.cyber', 'DNS Query Response: 104.244.42.1', 'NTP Time Sync Request', 'Syslog Event Export'],
  HTTP: ['GET /index.html HTTP/1.1', 'POST /api/v1/auth HTTP/1.1', 'GET /static/bundle.js HTTP/1.1', 'GET /favicon.ico HTTP/1.1'],
  HTTPS: ['TLS v1.3 Client Hello', 'TLS v1.3 Server Hello', 'Application Data Exchange', 'Certificate Exchange & Key Agree'],
  ICMP: ['Ping Request (Echo)', 'Ping Reply (Echo Response)', 'Destination Unreachable (Port)', 'TTL Expired in Transit']
};

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateHexAndAscii(protocol: string, info: string): { hex: string; ascii: string } {
  let hex = '';
  let ascii = '';
  const text = `NEXUS-SHIELD::[${protocol}]::[${info.toUpperCase()}]::SECURE_COMM_ESTABLISHED`;
  
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);
    hex += charCode.toString(16).toUpperCase().padStart(2, '0') + ' ';
    ascii += charCode >= 32 && charCode <= 126 ? text[i] : '.';
  }
  
  // Format hex into neat columns
  const hexLines: string[] = [];
  const asciiLines: string[] = [];
  const words = hex.trim().split(' ');
  
  for (let i = 0; i < words.length; i += 8) {
    hexLines.push(words.slice(i, i + 8).join(' '));
    asciiLines.push(ascii.slice(i, i + 8));
  }
  
  const formattedHex = hexLines.map((line, idx) => `0x${(idx * 8).toString(16).toUpperCase().padStart(4, '0')}:  ${line.padEnd(24, ' ')}  |${asciiLines[idx]}|`).join('\n');
  
  return {
    hex: formattedHex,
    ascii: ascii
  };
}

export function generatePacket(): NetworkPacket {
  const protocol = getRandomElement(protocols);
  const info = getRandomElement(infos[protocol]);
  const source = getRandomElement(ips);
  let destination = getRandomElement(ips);
  
  while (destination === source) {
    destination = getRandomElement(ips);
  }
  
  let port = 0;
  if (protocol === 'HTTP') port = 80;
  else if (protocol === 'HTTPS') port = 443;
  else if (protocol === 'ICMP') port = 0;
  else if (protocol === 'TCP') port = getRandomElement([22, 8080, 3000, 21]);
  else if (protocol === 'UDP') port = getRandomElement([53, 123, 161, 514]);

  const size = Math.floor(Math.random() * 1440) + 60; // 60 to 1500 bytes

  // Random status with higher chance of Allowed
  const rand = Math.random();
  let status: NetworkPacket['status'] = 'Allowed';
  if (rand > 0.95) {
    status = 'Blocked';
  } else if (rand > 0.88) {
    status = 'Flagged';
  }

  // Adjust info/source if blocked or flagged
  let packetInfo = info;
  let packetSource = source;
  if (status === 'Blocked') {
    packetSource = '185.220.101.4'; // Example Tor exit node / blocklist
    packetInfo = `MALICIOUS ATTEMPT: Brute-force on port ${port || 22}`;
  } else if (status === 'Flagged') {
    packetSource = '198.51.100.42';
    packetInfo = `SUSPICIOUS: Port scan activity detected`;
  }

  const { hex, ascii } = generateHexAndAscii(protocol, packetInfo);

  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${String(now.getMilliseconds()).padStart(3, '0').slice(0, 2)}`;

  return {
    id: Math.random().toString(36).substring(2, 9).toUpperCase(),
    time,
    source: packetSource,
    destination,
    protocol,
    port,
    size,
    status,
    info: packetInfo,
    hex,
    ascii
  };
}
