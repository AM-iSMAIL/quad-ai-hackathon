import type {
  ActionStep,
  AnalysisResult,
  ChannelType,
  DetectedTactic,
  EvidenceSpan,
  RiskLevel,
  TacticCategory,
  UrlFinding,
} from '../types/scam';

interface RulePattern {
  regex: RegExp;
  label: string;
  explanation: string;
  weight: number;
  guardAgainstPrefix?: RegExp;
}

interface TacticDefinition {
  category: TacticCategory;
  title: string;
  psychologicalMechanism: string;
  maxWeight: number;
  patterns: RulePattern[];
}

const RISKY_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'icu',
  'vip',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'online',
  'site',
  'live',
  'buzz',
  'club',
  'win',
  'support',
  'help',
  'loan',
  'work',
  'cc',
]);

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'is.gd',
  'shorturl.at',
  'ow.ly',
  'rebrand.ly',
  'tiny.cc',
  'goo.gl',
]);

const BRAND_OFFICIAL_DOMAINS: Array<{
  keyword: string;
  brandName: string;
  officialDomains: string[];
}> = [
  { keyword: 'sbi', brandName: 'State Bank of India (SBI)', officialDomains: ['sbi.co.in', 'onlinesbi.sbi', 'sbi.bank.in'] },
  { keyword: 'hdfc', brandName: 'HDFC Bank', officialDomains: ['hdfcbank.com'] },
  { keyword: 'icici', brandName: 'ICICI Bank', officialDomains: ['icicibank.com'] },
  { keyword: 'axis', brandName: 'Axis Bank', officialDomains: ['axisbank.com'] },
  { keyword: 'kotak', brandName: 'Kotak Mahindra Bank', officialDomains: ['kotak.com'] },
  { keyword: 'pnb', brandName: 'Punjab National Bank', officialDomains: ['pnbindia.in'] },
  { keyword: 'trai', brandName: 'TRAI', officialDomains: ['trai.gov.in'] },
  { keyword: 'rbi', brandName: 'Reserve Bank of India', officialDomains: ['rbi.org.in'] },
  { keyword: 'uidai', brandName: 'UIDAI / Aadhaar', officialDomains: ['uidai.gov.in'] },
  { keyword: 'aadhaar', brandName: 'UIDAI / Aadhaar', officialDomains: ['uidai.gov.in'] },
  { keyword: 'epfo', brandName: 'EPFO', officialDomains: ['epfindia.gov.in'] },
  { keyword: 'incometax', brandName: 'Income Tax India', officialDomains: ['incometax.gov.in', 'incometaxindia.gov.in'] },
  { keyword: 'indiapost', brandName: 'India Post', officialDomains: ['indiapost.gov.in'] },
  { keyword: 'paytm', brandName: 'Paytm', officialDomains: ['paytm.com'] },
  { keyword: 'phonepe', brandName: 'PhonePe', officialDomains: ['phonepe.com'] },
  { keyword: 'fedex', brandName: 'FedEx', officialDomains: ['fedex.com'] },
  { keyword: 'bluedart', brandName: 'Blue Dart', officialDomains: ['bluedart.com'] },
  { keyword: 'dhl', brandName: 'DHL', officialDomains: ['dhl.com'] },
];

const RISKY_URL_TOKENS = [
  'kyc',
  'verify',
  'verification',
  'update',
  'pan',
  'aadhaar',
  'unblock',
  'suspend',
  'appeal',
  'refund',
  'claim',
  'reward',
  'upi',
  'apk',
  'redelivery',
  'challan',
  'login',
  'yono',
];

const TACTIC_DEFINITIONS: TacticDefinition[] = [
  {
    category: 'urgency',
    title: 'Manufactured Urgency & Countdown Pressure',
    psychologicalMechanism:
      'Forces an immediate reaction so you act on fear before pausing to verify or ask someone you trust.',
    maxWeight: 26,
    patterns: [
      {
        regex: /\bwithin\s+\d+\s*(?:hours?|hrs?|minutes?|mins?|days?)\b/gi,
        label: 'Artificial countdown',
        explanation: 'Tight countdown deadlines manufacture panic to bypass normal verification.',
        weight: 16,
      },
      {
        regex: /\bin\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)\b/gi,
        label: 'Short cutoff window',
        explanation: 'Pressures action inside an artificial short timer.',
        weight: 14,
      },
      {
        regex:
          /\b(?:immediately|urgent(?:ly)?|today only|last (?:warning|chance|notice|reminder)|final notice|act now|expires? (?:today|tonight|soon)|before midnight)\b/gi,
        label: 'Urgency trigger',
        explanation: 'High-pressure wording engineered to rush your judgment.',
        weight: 12,
      },
      {
        regex:
          /\b(?:account|sim|number|card|mobile numbers?|yono|netbanking)\s+(?:will be|has been|is being|gets?)\s+(?:blocked|suspended|frozen|deactivated|closed|terminated|disconnected)\b/gi,
        label: 'Service cutoff threat',
        explanation: 'Threatens sudden account or SIM loss to force compliance.',
        weight: 18,
      },
      {
        regex: /\bto (?:avoid|prevent)\s+(?:permanent\s+)?(?:freeze|suspension|termination|blocking|legal action|arrest|penalty)\b/gi,
        label: 'Coercive consequence',
        explanation: 'Frames compliance as the only way to stop an immediate penalty.',
        weight: 14,
      },
    ],
  },
  {
    category: 'authority',
    title: 'Authority & Legal Intimidation',
    psychologicalMechanism:
      'Borrows fear of police, regulators, or banks so you obey orders out of shock rather than checking legitimacy.',
    maxWeight: 32,
    patterns: [
      {
        regex:
          /\b(?:cbi|enforcement directorate|narcotics|ncb|cyber\s*crime(?:\s*cell)?|crime branch|police|inspector|sub-inspector|trai|telecom compliance|customs|reserve bank|rbi|income tax|supreme court)\b/gi,
        label: 'Official agency impersonation',
        explanation: 'Invokes law enforcement or national regulators that do not message or interrogate citizens informally.',
        weight: 18,
      },
      {
        regex:
          /\b(?:digital arrest|arrest warrant|non-bailable|money laundering|fir\s*(?:#|no\.?|number)?\s*\d*|illegal items?|seized by customs|suspicious activity|legal action)\b/gi,
        label: 'Legal threat fabrication',
        explanation: 'Uses fabricated criminal or compliance terms to induce compliance panic.',
        weight: 22,
      },
      {
        regex: /\baadhaar\s+(?:is\s+)?linked\b|\bfiled (?:on|against) your aadhaar\b/gi,
        label: 'ID-crime linkage script',
        explanation: 'Classic "Aadhaar linked to illegal parcel/crime" hook used in digital arrest scams.',
        weight: 22,
      },
      {
        regex: /\b(?:incomplete\s+pan\/kyc|incomplete\s+kyc|kyc\s+(?:pending|expired|update))\b/gi,
        label: 'Fake KYC compliance claim',
        explanation: 'Claims your KYC is invalid to lure you into phishing links or credential theft.',
        weight: 16,
      },
    ],
  },
  {
    category: 'isolation',
    title: 'Isolation & Secrecy Conditioning',
    psychologicalMechanism:
      'Separates you from family or second opinions — because one calm conversation breaks the scam immediately.',
    maxWeight: 30,
    patterns: [
      {
        regex:
          /\b(?:do not|don't)\s+(?:disconnect|hang up|cut the call|inform anyone|tell anyone|tell (?:mom|dad|family|friends)|call (?:my old number|back)|speak to (?:anyone|family|friends))\b/gi,
        label: 'Secrecy / callback blocking',
        explanation: 'Genuine authorities and family members never forbid you from hanging up, calling back, or verifying with others.',
        weight: 26,
      },
      {
        regex:
          /\b(?:stay on (?:the )?(?:call|line|whatsapp|video(?:\s*call)?|skype)|move to a (?:quiet|private) room|keep (?:this )?(?:confidential|secret)|camera on|my phone (?:just )?(?:broke|lost|stolen)|battery is dying)\b/gi,
        label: 'Isolation / blocked verification cue',
        explanation: 'Prevents normal callback verification so you act alone under pressure.',
        weight: 24,
      },
      {
        regex: /\b(?:digital verification|digital arrest statement|video statement|open skype|whatsapp video(?:\s*call)?)\b/gi,
        label: 'Video interrogation trap',
        explanation: 'Attempts to move you onto Skype or WhatsApp video for fake official interrogation.',
        weight: 22,
      },
    ],
  },
  {
    category: 'financial_bait',
    title: 'Financial Bait & Phantom Penalties',
    psychologicalMechanism:
      'Exploits curiosity, promised profits, or urgent payment traps to make you send money before verifying.',
    maxWeight: 48,
    patterns: [
      {
        regex:
          /\b(?:cashback|lottery|lucky draw|unclaimed (?:prize|reward|amount|fund)|tax refund|pre-approved loan|guaranteed\s*\d*%?\s*(?:return|profit|weekly|monthly)|double your money|zero risk|pre-ipo|vip stock group|sebi registered experts?)\b/gi,
        label: 'Unrealistic profit / windfall bait',
        explanation: 'Promises impossible guaranteed returns, pre-IPO tips, or unearned rewards to pull money in.',
        weight: 28,
      },
      {
        regex:
          /\b(?:part-time.*job|work from home|earn\s*(?:rs\.?|₹|inr)?\s*[\d,]+.*daily|rating hotels|liking youtube videos|daily (?:income|earning)|telegram (?:task|hr|manager|channel)|registration deposit)\b/gi,
        label: 'Fake job / task deposit hook',
        explanation: 'Lures job seekers with easy daily earnings and demands upfront deposits or Telegram tasks.',
        weight: 26,
      },
      {
        regex:
          /\b(?:redelivery fee|customs duty|pending challan|electricity (?:bill|power)\s+(?:pending|disconnect)|send\s+(?:rs\.?|₹|inr)?\s*[\d,]+\s*(?:urgently|right now|immediately)|via upi to|transfer\s+(?:rs\.?|₹|inr)?\s*[\d,]+\s*(?:minimum|now|today)?)\b/gi,
        label: 'Urgent transfer / fee hook',
        explanation: 'Pressures an immediate UPI transfer, fee, or deposit before you can check.',
        weight: 26,
      },
    ],
  },
  {
    category: 'credential_trap',
    title: 'Credential, Remote-Access & Transfer Setup',
    psychologicalMechanism:
      'Prepares the victim to hand over OTPs, screen control, malicious apps, or "safe account" transfers.',
    maxWeight: 28,
    patterns: [
      {
        regex: /\b(?:enter|share|provide|send|verify)\s+(?:your\s+)?(?:otp|cvv|upi pin|atm pin|mpin|pin|bank details|card details)\b/gi,
        label: 'Credential request',
        explanation: 'Requests sensitive authentication codes or banking credentials.',
        weight: 24,
        guardAgainstPrefix: /(?:never|do not|don't)\s+$/i,
      },
      {
        regex: /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*shar(?:e|ing)|\.apk\b|download\s+(?:this\s+)?app)\b/gi,
        label: 'Remote access / APK trap',
        explanation: 'Remote-access apps and APK files let attackers see OTPs and control your phone.',
        weight: 28,
      },
      {
        regex:
          /\b(?:keep (?:your )?bank details ready|safe account|rbi (?:safe account )?verification|verification (?:transfer|deposit)|scan (?:this )?qr|(?:refundable\s+)?(?:registration|security|activation)\s+(?:deposit|fee)|upfront\s+fee)\b/gi,
        label: 'Fake verification / advance-fee transfer',
        explanation: 'Legitimate employers, RBI, and police never demand an advance deposit or verification transfer.',
        weight: 26,
      },
    ],
  },
];

export function extractUrls(text: string, channel: ChannelType): string[] {
  const results = new Set<string>();
  const explicitUrlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;
  let match: RegExpExecArray | null;

  while ((match = explicitUrlRegex.exec(text)) !== null) {
    const cleaned = match[0].replace(/[.,;:!?)]+$/, '');
    if (cleaned.length > 0) {
      results.add(cleaned);
    }
  }

  // Also detect bare domain/path strings if URL channel or no explicit scheme was pasted
  const bareDomainRegex =
    /(?:^|[\s(])((?:[a-z0-9-]+\.)+(?:xyz|top|click|icu|vip|tk|ml|ga|cf|gq|online|site|live|buzz|club|win|support|help|com|in|co\.in|org\.in|gov\.in|net|org|ly|co|me)(?:\/[^\s<>"{}|\\^`[\])]*)?)/gi;

  while ((match = bareDomainRegex.exec(text)) !== null) {
    const candidate = match[1]?.replace(/[.,;:!?)]+$/, '') ?? '';
    if (!candidate) continue;
    const alreadyCaptured = Array.from(results).some((u) => u.includes(candidate));
    if (!alreadyCaptured) {
      if (channel === 'url' || candidate.includes('/') || !candidate.endsWith('.in')) {
        results.add(candidate);
      } else if (/\.(xyz|top|click|icu|vip|tk|online|site|ly)$/i.test(candidate)) {
        results.add(candidate);
      }
    }
  }

  if (channel === 'url' && results.size === 0) {
    const trimmed = text.trim().split(/\s+/)[0] ?? '';
    if (trimmed.includes('.')) {
      results.add(trimmed.replace(/[.,;:!?)]+$/, ''));
    }
  }

  return Array.from(results);
}

function matchesOfficialDomain(hostname: string, officialDomains: string[]): boolean {
  return officialDomains.some(
    (official) => hostname === official || hostname.endsWith(`.${official}`),
  );
}

export function inspectUrl(rawUrl: string): UrlFinding {
  const hasScheme = /^https?:\/\//i.test(rawUrl);
  const normalized = hasScheme ? rawUrl : `https://${rawUrl}`;
  const flags: string[] = [];
  let hostname = rawUrl;
  let protocol = hasScheme ? rawUrl.split(':')[0]?.toLowerCase() ?? 'https' : 'unspecified';

  try {
    const parsed = new URL(normalized);
    hostname = parsed.hostname.toLowerCase();
    if (hasScheme) {
      protocol = parsed.protocol.replace(':', '').toLowerCase();
    }

    if (parsed.username || rawUrl.includes('@')) {
      flags.push('Contains "@" authority trick that masks the true destination host.');
    }

    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) {
      flags.push('Uses a raw IP address instead of a verified organization domain.');
    }

    if (hostname.includes('xn--')) {
      flags.push('Contains Punycode ("xn--") which can disguise lookalike characters.');
    }

    if (URL_SHORTENERS.has(hostname)) {
      flags.push('URL shortener hides the real destination website.');
    }

    const tld = hostname.split('.').pop() ?? '';
    if (RISKY_TLDS.has(tld)) {
      flags.push(`High-abuse top-level domain (.${tld}) uncommon for Indian banks or government portals.`);
    }

    for (const entry of BRAND_OFFICIAL_DOMAINS) {
      if (hostname.includes(entry.keyword) && !matchesOfficialDomain(hostname, entry.officialDomains)) {
        flags.push(
          `Impersonates "${entry.brandName}" outside its official domain (${entry.officialDomains.join(', ')}).`,
        );
      }
    }

    const hyphenCount = (hostname.match(/-/g) ?? []).length;
    if (hyphenCount >= 2) {
      flags.push('Multiple hyphens in domain name — common in rapidly spun-up phishing sites.');
    }

    const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
    const matchedPathTokens = RISKY_URL_TOKENS.filter(
      (token) => pathAndQuery.includes(token) || hostname.includes(token),
    );
    if (matchedPathTokens.length > 0) {
      flags.push(`Contains high-risk action keywords (${matchedPathTokens.slice(0, 4).join(', ')}).`);
    }

    if (protocol === 'http') {
      flags.push('Uses unencrypted HTTP instead of HTTPS.');
    }
  } catch {
    flags.push('Malformed or obfuscated URL structure.');
  }

  const riskLevel: UrlFinding['riskLevel'] =
    flags.length >= 2 ? 'high' : flags.length === 1 ? 'medium' : 'low';

  return {
    raw: rawUrl,
    hostname,
    protocol,
    riskLevel,
    flags,
  };
}

export function extractAndInspectUrls(text: string, channel: ChannelType): UrlFinding[] {
  return extractUrls(text, channel).map(inspectUrl);
}

export function mergeNonOverlappingSpans(spans: EvidenceSpan[]): EvidenceSpan[] {
  const sorted = [...spans].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return b.end - b.start - (a.end - a.start);
  });

  const accepted: EvidenceSpan[] = [];
  for (const span of sorted) {
    const overlaps = accepted.some(
      (existing) => span.start < existing.end && span.end > existing.start,
    );
    if (!overlaps) {
      accepted.push(span);
    }
  }
  return accepted;
}

function deriveArchetype(
  tactics: DetectedTactic[],
  urlFindings: UrlFinding[],
  text: string,
  channel: ChannelType,
): string {
  const lower = text.toLowerCase();
  const categories = new Set(tactics.map((t) => t.category));

  if (
    /phone.*broke|don't call my old number|road accident|clinic|nurse's number|don't tell (mom|dad|family)/i.test(
      lower,
    )
  ) {
    return 'Family Emergency Impersonation';
  }
  if (
    categories.has('isolation') ||
    /digital arrest|cbi|crime branch|customs|arrest warrant|money laundering/i.test(lower)
  ) {
    return 'Digital Arrest / Law-Enforcement Impersonation';
  }
  if (/trai|sim|telecom|mobile numbers?.*disconnect/i.test(lower)) {
    return 'TRAI / SIM Disconnection Hook';
  }
  if (/kyc|yono|pan\/kyc|netbanking|bank account.*(block|suspend|freeze)/i.test(lower)) {
    return 'Bank KYC / Account Freeze Phishing';
  }
  if (/vip stock|pre-ipo|double your money|guaranteed.*profit|trading account/i.test(lower)) {
    return 'Investment / Trading Fraud Hook';
  }
  if (/part-time.*job|work from home|telegram.*hr|rating hotels|liking youtube|registration deposit/i.test(lower)) {
    return 'Fake Job / Prepaid Task Scam';
  }
  if (/parcel|courier|indiapost|fedex|dhl|redelivery/i.test(lower)) {
    return 'Delivery / Customs Parcel Hook';
  }
  if (categories.has('credential_trap')) {
    return 'Remote-Access / OTP Extraction Setup';
  }
  if (categories.has('financial_bait')) {
    return 'Financial Bait / Task & Reward Lure';
  }
  if (urlFindings.some((u) => u.riskLevel !== 'low')) {
    return channel === 'url' ? 'Suspicious / Lookalike URL Hook' : 'Deceptive Link Hook';
  }
  if (tactics.length > 0) {
    return 'Social-Engineering Hook';
  }
  return 'No Active Scam Hook Detected';
}

function buildNextSteps(
  riskLevel: RiskLevel,
  channel: ChannelType,
  tactics: DetectedTactic[],
  urlFindings: UrlFinding[],
): ActionStep[] {
  const categories = new Set(tactics.map((t) => t.category));

  if (riskLevel === 'low') {
    return [
      {
        id: 'step-low-verify',
        title: 'Still confirm via an independent official channel',
        detail:
          'Automated checks found few manipulation cues, but always open your official bank/service app directly rather than using unexpected callbacks.',
        priority: 'verify',
      },
      {
        id: 'step-low-guard',
        title: 'Never share OTPs, PINs, or remote screen access',
        detail:
          'If anyone contacts you next asking for an OTP, AnyDesk/QuickSupport install, or verification transfer, stop immediately.',
        priority: 'immediate',
      },
    ];
  }

  const steps: ActionStep[] = [];

  if (channel === 'call' || categories.has('isolation') || categories.has('authority')) {
    steps.push({
      id: 'step-hangup',
      title: 'Disconnect now and break the isolation',
      detail:
        'Hang up or end the video call immediately. Real police, CBI, TRAI, or RBI officers never forbid you from talking to family or keeping your camera off.',
      priority: 'immediate',
    });
  }

  if (urlFindings.length > 0 || channel === 'url') {
    steps.push({
      id: 'step-nolink',
      title: 'Do not open the link or enter any details',
      detail:
        'Close the message without tapping the URL. If you want to check your bank, courier, or telecom status, type the official domain manually or use the verified mobile app.',
      priority: 'immediate',
    });
  }

  if (categories.has('credential_trap')) {
    steps.push({
      id: 'step-nocreds',
      title: 'Block screen-sharing apps and protect OTPs',
      detail:
        'Do not install AnyDesk, TeamViewer, QuickSupport, or any APK file. Never transfer ₹1–₹10 or move savings into a "verification/safe" account.',
      priority: 'immediate',
    });
  }

  steps.push({
    id: 'step-verify-family',
    title: 'Pause for 2 minutes and tell someone you trust',
    detail:
      'Show this message or call summary to a family member or colleague before taking any action — urgency is the scammer’s primary weapon.',
    priority: 'verify',
  });

  steps.push({
    id: 'step-report-india',
    title: 'Report or freeze immediately if anything was shared',
    detail:
      'If you already shared an OTP, card detail, or sent money, call India’s Cybercrime Helpline at 1930 right away and file on cybercrime.gov.in. Report hook messages on Sanchar Saathi (Chakshu).',
    priority: 'report',
  });

  return steps;
}

function buildVerificationQuestion(
  tactics: DetectedTactic[],
  urlFindings: UrlFinding[],
  text: string,
): string {
  const lower = text.toLowerCase();
  if (/phone.*broke|don't call my old number|road accident|clinic|nurse's number|don't tell (mom|dad|family)/i.test(lower)) {
    return 'Have I hung up and called my family member on their original saved number — or checked with another relative — before sending any money?';
  }
  const categories = new Set(tactics.map((t) => t.category));
  if (categories.has('isolation') || categories.has('authority')) {
    return 'If this is truly official, why are they demanding immediate video compliance or telling me not to call my family or local police station?';
  }
  if (urlFindings.some((u) => u.riskLevel !== 'low')) {
    return 'Does the website address end in the exact official domain (such as .gov.in or my bank’s verified domain) when I check it inside my official app?';
  }
  if (categories.has('financial_bait')) {
    return 'Why would a genuine job, investment, refund, or courier require an upfront deposit or guaranteed profit transfer?';
  }
  return 'What happens if I wait 15 minutes and verify this directly through the official app or the phone number printed on my card?';
}

export function analyzeHookInput(
  rawInput: string,
  channel: ChannelType,
): AnalysisResult {
  const inputText = rawInput.trim();
  const spans: EvidenceSpan[] = [];
  const tactics: DetectedTactic[] = [];

  for (const def of TACTIC_DEFINITIONS) {
    const matchedPhrases = new Set<string>();
    let rawWeight = 0;

    for (const pattern of def.patterns) {
      const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
      let match: RegExpExecArray | null;

      while ((match = regex.exec(inputText)) !== null) {
        const matchedText = match[0];
        const start = match.index;
        const end = start + matchedText.length;

        if (pattern.guardAgainstPrefix) {
          const preceding = inputText.slice(Math.max(0, start - 24), start);
          if (pattern.guardAgainstPrefix.test(preceding)) {
            continue;
          }
        }

        matchedPhrases.add(matchedText);
        rawWeight += pattern.weight;
        spans.push({
          start,
          end,
          text: matchedText,
          category: def.category,
          label: pattern.label,
          explanation: pattern.explanation,
        });
      }
    }

    if (matchedPhrases.size > 0) {
      const cappedWeight = Math.min(def.maxWeight, rawWeight);
      const severity: DetectedTactic['severity'] =
        cappedWeight >= 20 ? 'high' : cappedWeight >= 12 ? 'medium' : 'low';

      tactics.push({
        category: def.category,
        title: def.title,
        severity,
        weight: cappedWeight,
        matches: Array.from(matchedPhrases),
        psychologicalMechanism: def.psychologicalMechanism,
      });
    }
  }

  // URL Forensics
  const extractedUrls = extractUrls(inputText, channel);
  const urlFindings = extractedUrls.map(inspectUrl);
  const riskyUrlFindings = urlFindings.filter((u) => u.riskLevel !== 'low');

  if (riskyUrlFindings.length > 0) {
    let urlWeight = 0;
    for (const finding of riskyUrlFindings) {
      urlWeight += finding.riskLevel === 'high' ? 36 : 20;
      const idx = inputText.indexOf(finding.raw);
      if (idx !== -1) {
        spans.push({
          start: idx,
          end: idx + finding.raw.length,
          text: finding.raw,
          category: 'link_deception',
          label: finding.riskLevel === 'high' ? 'High-risk URL' : 'Suspicious URL',
          explanation: finding.flags[0] ?? 'Suspicious link structure.',
        });
      }
    }

    // Even a standalone malicious URL with brand impersonation + risky TLD should strongly surface
    const maxFlagCount = Math.max(...riskyUrlFindings.map((u) => u.flags.length));
    if (channel === 'url' && maxFlagCount >= 3) {
      urlWeight = Math.max(urlWeight, 74);
    }

    const cappedUrlWeight = Math.min(78, urlWeight);
    tactics.push({
      category: 'link_deception',
      title: 'Suspicious Link & Domain Spoofing',
      severity: cappedUrlWeight >= 28 ? 'high' : 'medium',
      weight: cappedUrlWeight,
      matches: riskyUrlFindings.map((u) => u.hostname),
      psychologicalMechanism:
        'Lookalike domains and URL shorteners imitate trusted institutions to steal credentials or trigger malicious downloads.',
    });
  }

  // Channel-context boost when high-pressure official claims appear on WhatsApp / SMS
  let crossLeverBonus = 0;
  if (tactics.length >= 2) {
    crossLeverBonus += (tactics.length - 1) * 7;
  }
  if (
    (channel === 'whatsapp' || channel === 'sms') &&
    tactics.some((t) => t.category === 'authority')
  ) {
    crossLeverBonus += 8;
  }

  // Defensive safe cue damping (e.g., genuine bank alert reminding never to share OTP)
  const hasExplicitAntiScamReminder =
    /\b(?:never|do not|don't)\s+share\s+(?:otp|pin|cvv)\b/i.test(inputText) &&
    riskyUrlFindings.length === 0 &&
    !tactics.some((t) => t.category === 'isolation');

  const rawTotal =
    tactics.reduce((sum, item) => sum + item.weight, 0) +
    crossLeverBonus -
    (hasExplicitAntiScamReminder ? 10 : 0);

  const riskScore = Math.max(4, Math.min(99, rawTotal));

  const riskLevel: RiskLevel =
    riskScore >= 70
      ? 'critical'
      : riskScore >= 50
        ? 'high'
        : riskScore >= 35
          ? 'medium'
          : 'low';

  const scamArchetype = deriveArchetype(tactics, urlFindings, inputText, channel);

  const verdictHeadline =
    riskLevel === 'critical'
      ? 'High Scam Risk — Active Hook Detected'
      : riskLevel === 'high' || riskLevel === 'medium'
        ? 'Suspicious Signals — Pause & Verify Independently'
        : 'Low Observed Hook Signals';

  const calmSummary =
    riskLevel === 'critical'
      ? 'Stop and disengage. This message uses classic hook-stage manipulation designed to rush or scare you before you can verify.'
      : riskLevel === 'high' || riskLevel === 'medium'
        ? 'Several manipulation or link warning signs appeared. Do not reply, click, or share details until you verify independently.'
        : 'No strong hook-stage urgency, isolation, or phishing link patterns stood out here — though you should still avoid sharing OTPs or clicking unverified links.';

  const redFlags = [
    ...tactics.map((t) => `${t.title}: ${t.matches.slice(0, 3).join(', ')}`),
    ...riskyUrlFindings.flatMap((u) => u.flags.slice(0, 2)),
  ];

  const verificationQuestion = buildVerificationQuestion(tactics, urlFindings, inputText);
  const isFamilyEmergency =
    /phone.*broke|don't call my old number|road accident|clinic|nurse's number|don't tell (mom|dad|family)/i.test(
      inputText,
    );
  const verificationSteps = [
    verificationQuestion,
    isFamilyEmergency
      ? 'Call your loved one directly on their saved phone number and speak to another family member before transferring money.'
      : 'Confirm status directly inside the official app or by calling the number on the back of your card.',
  ];

  return {
    id: `scan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    analyzedAt: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    channel,
    inputText,
    riskScore,
    riskLevel,
    scamArchetype,
    verdictHeadline,
    calmSummary,
    tactics: [...tactics].sort((a, b) => b.weight - a.weight),
    evidenceSpans: mergeNonOverlappingSpans(spans),
    unmatchedEvidence: [],
    redFlags,
    urlFindings,
    nextSteps: buildNextSteps(riskLevel, channel, tactics, urlFindings),
    verificationSteps,
    verificationQuestion,
    providerMode: 'local-fallback',
  };
}
