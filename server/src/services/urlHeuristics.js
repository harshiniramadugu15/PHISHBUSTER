/**
 * Safe static URL heuristic analyzer.
 * SECURITY GUARANTEE: This module ONLY parses strings in memory.
 * It NEVER fetches, resolves DNS, pings, or opens any submitted URL (prevents SSRF).
 */

const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'click', 'zip', 'mov', 'tk', 'ml', 'ga', 'cf', 'gq',
  'buzz', 'work', 'support', 'security', 'secure', 'vip', 'shop', 'club',
  'loan', 'kim', 'rest', 'cyou', 'cfd', 'sbs', 'live', 'online', 'site', 'icu',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly',
  'shorturl.at', 'goo.gl', 'ow.ly', 'buff.ly', 'tiny.cc', 'rebrand.ly',
]);

const PHISHING_KEYWORDS = [
  'login', 'signin', 'sign-in', 'verify', 'verification', 'update', 'password',
  'reset', 'otp', 'kyc', 'unlock', 'suspended', 'blocked', 'refund', 'claim',
  'reward', 'prize', 'wallet', 'bonus', 'urgent', 'secure', 'confirm', 'billing',
  'invoice', 'account', 'bank',
];

const BRAND_TARGETS = [
  { brand: 'paypal', official: ['paypal.com'] },
  { brand: 'google', official: ['google.com', 'accounts.google.com', 'goo.gl'] },
  { brand: 'apple', official: ['apple.com', 'icloud.com'] },
  { brand: 'microsoft', official: ['microsoft.com', 'live.com', 'office.com', 'outlook.com'] },
  { brand: 'amazon', official: ['amazon.com', 'amazon.in', 'amazon.co.uk', 'amzn.to'] },
  { brand: 'netflix', official: ['netflix.com'] },
  { brand: 'meta', official: ['facebook.com', 'instagram.com', 'whatsapp.com', 'meta.com'] },
  { brand: 'whatsapp', official: ['whatsapp.com', 'wa.me'] },
  { brand: 'sbi', official: ['onlinesbi.sbi', 'sbi.co.in'] },
  { brand: 'hdfc', official: ['hdfcbank.com'] },
  { brand: 'icici', official: ['icicibank.com'] },
  { brand: 'paytm', official: ['paytm.com'] },
  { brand: 'phonepe', official: ['phonepe.com'] },
];

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const IPV6_REGEX = /^\[?[0-9a-fA-F:]+\]?$/;

function isOfficialDomain(hostname, officialList) {
  return officialList.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
  );
}

/**
 * Analyzes a URL string statically and returns structured heuristic findings.
 */
export function analyzeUrlHeuristics(rawInput) {
  const trimmed = rawInput.trim();
  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasExplicitScheme ? trimmed : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      original_url: trimmed,
      normalized_url: trimmed,
      hostname: '',
      protocol: '',
      pathname: '',
      tld: '',
      heuristic_score: 0,
      preliminary_risk: 'INCONCLUSIVE',
      flags: [
        {
          id: 'malformed_url',
          title: 'Malformed or unrecognized URL format',
          severity: 'medium',
          detail: 'The input could not be parsed as a standard web address.',
          points: 0,
        },
      ],
      safe_notes: [],
    };
  }

  const protocol = parsed.protocol.toLowerCase();
  const hostname = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname || '/';
  const fullLower = `${hostname}${pathname}${parsed.search}`.toLowerCase();
  const labels = hostname.split('.').filter(Boolean);
  const tld = labels.length > 1 ? labels[labels.length - 1] : '';

  const flags = [];
  const safeNotes = [];
  let score = 0;

  const addFlag = (id, title, severity, detail, points) => {
    flags.push({ id, title, severity, detail, points });
    score += points;
  };

  // 1. Non-HTTP(S) scheme check
  if (protocol !== 'http:' && protocol !== 'https:') {
    addFlag(
      'unusual_scheme',
      'Unusual link protocol',
      'high',
      `Uses "${protocol}" instead of standard HTTPS/HTTP, which may trigger apps or local scripts.`,
      35
    );
  }

  // 2. Unencrypted HTTP
  if (hasExplicitScheme && protocol === 'http:') {
    addFlag(
      'insecure_http',
      'Unencrypted connection (HTTP)',
      'medium',
      'Uses http:// instead of https://. Never enter passwords, OTPs, or payment details on HTTP pages.',
      18
    );
  } else if (hasExplicitScheme && protocol === 'https:') {
    safeNotes.push('Uses HTTPS (note: scammers also use HTTPS, so this alone does not prove safety).');
  }

  // 3. Embedded @ symbol trick (userinfo obfuscation)
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    addFlag(
      'at_symbol_trick',
      'Contains "@" symbol obfuscation',
      'high',
      'Browsers treat text before "@" as a username and redirect to the real domain after "@".',
      35
    );
  }

  // 4. Raw IP address host
  if (IPV4_REGEX.test(hostname) || (hostname.includes(':') && IPV6_REGEX.test(hostname))) {
    addFlag(
      'ip_address_host',
      'Uses raw IP address instead of a domain name',
      'high',
      'Legitimate banks, brands, and workplaces almost never ask users to log in via a raw IP address.',
      35
    );
  }

  // 5. Punycode / IDN homograph check
  if (hostname.includes('xn--')) {
    addFlag(
      'punycode_domain',
      'Internationalized lookalike (Punycode) domain',
      'high',
      'Contains "xn--" encoding, sometimes used to disguise fake characters that imitate trusted brands.',
      30
    );
  }

  // 6. URL Shortener
  if (URL_SHORTENERS.has(hostname)) {
    addFlag(
      'url_shortener',
      'Shortened link hides real destination',
      'medium',
      `Uses "${hostname}", which masks where the link truly leads.`,
      20
    );
  }

  // 7. Suspicious / commonly abused TLD
  if (tld && SUSPICIOUS_TLDS.has(tld)) {
    addFlag(
      'suspicious_tld',
      `High-risk domain ending (.${tld})`,
      'medium',
      `The ".${tld}" extension is frequently abused in phishing campaigns and temporary scam sites.`,
      22
    );
  }

  // 8. Excessive subdomains
  if (labels.length >= 4 && !IPV4_REGEX.test(hostname)) {
    addFlag(
      'excessive_subdomains',
      'Unusually deep subdomain chain',
      'medium',
      `Contains ${labels.length} domain parts (${hostname}). Attackers stack words like "secure.bank.verify.example.com" to mislead readers.`,
      18
    );
  }

  // 9. Excess hyphens in hostname
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    addFlag(
      'excessive_hyphens',
      'Multiple hyphens in domain name',
      'low',
      `Domain contains ${hyphenCount} hyphens, a common trait of quickly registered phishing domains.`,
      12
    );
  }

  // 10. Non-standard port
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    addFlag(
      'non_standard_port',
      `Non-standard port (:${parsed.port})`,
      'medium',
      'Most legitimate public websites use standard ports 80 or 443.',
      15
    );
  }

  // 11. Brand impersonation check
  for (const target of BRAND_TARGETS) {
    if (
      fullLower.includes(target.brand) &&
      !isOfficialDomain(hostname, target.official)
    ) {
      const inHostname = hostname.includes(target.brand);
      addFlag(
        `brand_impersonation_${target.brand}`,
        `Possible ${target.brand.toUpperCase()} lookalike`,
        inHostname ? 'high' : 'medium',
        `Mentions "${target.brand}" ${inHostname ? 'in the domain name' : 'in the link path'}, yet the domain is "${hostname}" rather than an official domain.`,
        inHostname ? 32 : 16
      );
      break;
    }
  }

  // 12. Phishing / credential keywords
  const matchedKeywords = PHISHING_KEYWORDS.filter((kw) => fullLower.includes(kw));
  if (matchedKeywords.length >= 2) {
    addFlag(
      'phishing_keywords',
      'Urgent account/login keywords in URL',
      'medium',
      `Contains multiple sensitive keywords: ${matchedKeywords.slice(0, 5).join(', ')}.`,
      16
    );
  } else if (matchedKeywords.length === 1) {
    addFlag(
      'sensitive_keyword',
      'Sensitive action keyword in URL',
      'low',
      `Contains "${matchedKeywords[0]}" — double-check the domain before signing in.`,
      6
    );
  }

  // 13. Very long URL
  if (trimmed.length > 140) {
    addFlag(
      'long_url',
      'Unusually long URL',
      'low',
      `Length is ${trimmed.length} characters. Long links can obscure the true destination on mobile screens.`,
      10
    );
  }

  // 14. Double slash redirect in path
  if (pathname.includes('//')) {
    addFlag(
      'path_redirect',
      'Hidden redirect pattern in path',
      'medium',
      'Contains "//" inside the URL path, which can indicate an open redirect chain.',
      15
    );
  }

  // 15. Executable / archive download hint
  if (/\.(apk|exe|scr|bat|cmd|msi|zip|rar)(\?|$)/i.test(pathname)) {
    addFlag(
      'risky_download',
      'Direct file or app download link',
      'high',
      'Points directly to an installer or archive file, which can carry malware if unexpected.',
      28
    );
  }

  // 16. Excessive percent encoding
  const encodedMatches = trimmed.match(/%[0-9A-Fa-f]{2}/g) || [];
  if (encodedMatches.length >= 6) {
    addFlag(
      'excessive_encoding',
      'Heavy URL character encoding',
      'medium',
      `Contains ${encodedMatches.length} encoded characters, sometimes used to evade basic spam filters.`,
      14
    );
  }

  const boundedScore = Math.min(100, Math.max(0, score));
  let preliminaryRisk = 'LOW';
  if (boundedScore >= 55) preliminaryRisk = 'HIGH';
  else if (boundedScore >= 25) preliminaryRisk = 'MEDIUM';

  if (flags.length === 0) {
    safeNotes.push('No common static red-flag patterns (IP host, @ trick, suspicious TLD, or lookalike keywords) were detected.');
  }

  return {
    valid: true,
    original_url: trimmed,
    normalized_url: parsed.href,
    hostname,
    protocol: protocol.replace(':', ''),
    pathname,
    tld,
    heuristic_score: boundedScore,
    preliminary_risk: preliminaryRisk,
    flags,
    safe_notes: safeNotes,
  };
}
