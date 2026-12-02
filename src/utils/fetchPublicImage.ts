import axios from 'axios';
import { lookup as dnsLookup } from 'dns';
import http from 'http';
import https from 'https';
import { BlockList, isIP } from 'net';

/**
 * Downloads an image from a caller-supplied URL without letting the caller reach internal services (SSRF):
 * loopback, private ranges, link-local (cloud metadata 169.254.169.254), CGNAT, multicast and IPv4-mapped IPv6
 * are rejected, both for IP literals and for hostnames once resolved. Hostnames are checked on every connection
 * (custom DNS lookup), so DNS rebinding cannot bypass it, and redirects are re-validated hop by hop.
 */

const MAX_REDIRECTS = 3;

const blocked = new BlockList();
for (const [net, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
] as const) {
  blocked.addSubnet(net, prefix, 'ipv4');
}
for (const [net, prefix] of [
  ['::', 128],
  ['::1', 128],
  ['64:ff9b::', 96],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
] as const) {
  blocked.addSubnet(net, prefix, 'ipv6');
}

export function isBlockedAddress(address: string): boolean {
  const family = isIP(address);
  if (!family) {
    return true;
  }
  if (family === 6) {
    // IPv4-mapped IPv6 (::ffff:a.b.c.d or ::ffff:7f00:1) is judged by its IPv4 address. A ::ffff:0:0/96 rule in
    // the BlockList cannot be used: Node also applies it to plain IPv4 addresses and would block everything.
    const mapped = address.toLowerCase().match(/^(?:0{0,4}:){0,5}:?ffff:(.+)$/);
    if (mapped) {
      const tail = mapped[1];
      if (isIP(tail) === 4) {
        return isBlockedAddress(tail);
      }
      const hex = tail.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
      if (!hex) {
        return true;
      }
      const [hi, lo] = [parseInt(hex[1], 16), parseInt(hex[2], 16)];
      return isBlockedAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
  }
  return blocked.check(address, family === 4 ? 'ipv4' : 'ipv6');
}

function assertPublicHost(hostname: string) {
  const host = hostname.replace(/^\[|\]$/g, '');
  // Hostnames are checked after DNS resolution (safeLookup); IP literals never go through DNS.
  if (isIP(host) && isBlockedAddress(host)) {
    throw new Error(`Image host ${host} is not allowed`);
  }
}

function safeLookup(hostname: string, options: any, callback: (...args: any[]) => void) {
  dnsLookup(hostname, { ...options, all: true }, (error, addresses: any) => {
    if (error) {
      return callback(error);
    }
    const list: { address: string; family: number }[] = Array.isArray(addresses) ? addresses : [addresses];
    if (!list.length || list.some(({ address }) => isBlockedAddress(address))) {
      return callback(new Error(`Image host ${hostname} resolves to a non-public address`));
    }
    return options?.all ? callback(null, list) : callback(null, list[0].address, list[0].family);
  });
}

const httpAgent = new http.Agent({ lookup: safeLookup as any });
const httpsAgent = new https.Agent({ lookup: safeLookup as any });

export interface FetchPublicImageOptions {
  maxBytes?: number;
  timeoutMs?: number;
}

export async function fetchPublicImage(
  url: string,
  { maxBytes = 5 * 1024 * 1024, timeoutMs = 15000 }: FetchPublicImageOptions = {},
): Promise<Buffer> {
  let current = parseImageUrl(url);

  // Redirects are followed by hand so every hop goes through the same checks.
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await axios.get<ArrayBuffer>(current.toString(), {
      responseType: 'arraybuffer',
      timeout: timeoutMs,
      maxContentLength: maxBytes,
      maxRedirects: 0,
      // Environment proxies would make the lookup check apply to the proxy instead of the target.
      proxy: false,
      httpAgent,
      httpsAgent,
      validateStatus: (status) => status >= 200 && status < 400,
    });

    if (response.status < 300) {
      return Buffer.from(response.data);
    }

    const location = response.headers?.location;
    if (!location) {
      throw new Error(`Image URL redirected without a location: ${current}`);
    }
    current = parseImageUrl(new URL(String(location), current).toString());
  }

  throw new Error(`Image URL redirected more than ${MAX_REDIRECTS} times: ${url}`);
}

function parseImageUrl(url: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`Invalid image URL: ${url}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Image URL must use http or https: ${url}`);
  }
  assertPublicHost(parsed.hostname);
  return parsed;
}
