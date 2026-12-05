import type { SafetyHelpline, ScamPlaybookItem } from '../types/scam';

export const EMERGENCY_HELPLINES: SafetyHelpline[] = [
  {
    id: 'helpline-1930',
    name: 'National Cybercrime Helpline',
    contact: '1930',
    href: 'tel:1930',
    purpose: 'Immediate financial freeze during the golden hour after a scam transfer or UPI leak.',
    whenToUse: 'Call right away if you shared an OTP, scanned a payment QR, or transferred money.',
  },
  {
    id: 'portal-cybercrime',
    name: 'National Cyber Crime Reporting Portal',
    contact: 'cybercrime.gov.in',
    href: 'https://cybercrime.gov.in',
    purpose: 'Official Government of India portal for cyber fraud, impersonation, and digital arrest complaints.',
    whenToUse: 'File a detailed report with screenshots, caller numbers, and transaction IDs.',
  },
  {
    id: 'portal-chakshu',
    name: 'Sanchar Saathi — Chakshu',
    contact: 'sancharsaathi.gov.in',
    href: 'https://sancharsaathi.gov.in/sfc/',
    purpose: 'Department of Telecommunications portal to report suspected fraud calls, SMS, and WhatsApp hooks.',
    whenToUse: 'Report hook attempts even if you did not lose money, helping block scammer numbers.',
  },
  {
    id: 'bank-card-back',
    name: 'Your Bank Fraud Desk',
    contact: 'Back of card / Official app',
    purpose: 'Freeze debit/credit cards, disable UPI, or pause netbanking directly through verified channels.',
    whenToUse: 'Never search customer-care numbers on Google; call only the number on your physical card.',
  },
];

export const HOOK_PLAYBOOKS: ScamPlaybookItem[] = [
  {
    id: 'playbook-digital-arrest',
    title: 'Digital Arrest & Fake Police / CBI / Customs',
    hookChannel: 'Phone Call -> WhatsApp / Skype Video',
    tacticSummary:
      'Claims your Aadhaar, SIM, or parcel is tied to money laundering or narcotics, then orders you to stay on camera and tell no one.',
    commonOpeningLine:
      '"An FIR has been registered against your Aadhaar. Do not hang up or inform your family while your statement is recorded."',
    realityCheck:
      'Indian law enforcement never conducts "digital arrests", never interrogates citizens over Skype/WhatsApp, and never asks for bail or RBI verification transfers.',
  },
  {
    id: 'playbook-kyc-freeze',
    title: 'Urgent Bank KYC / PAN / Account Freeze',
    hookChannel: 'SMS / WhatsApp with lookalike link',
    tacticSummary:
      'Threatens same-day account suspension or card blocking unless you open an external link and submit PAN, password, or OTP.',
    commonOpeningLine:
      '"Your YONO / NetBanking will be blocked today. Complete KYC within 2 hours at this link."',
    realityCheck:
      'Banks notify KYC updates inside official apps and branches — never through .xyz, .top, or shortened URLs asking for instant OTP entry.',
  },
  {
    id: 'playbook-trai-utility',
    title: 'TRAI SIM Disconnection & Utility Cutoff',
    hookChannel: 'Automated IVR Call / SMS / Email',
    tacticSummary:
      'Threatens mobile number deactivation in 2 hours or power disconnection tonight to force an impulsive callback or remote-support install.',
    commonOpeningLine:
      '"Your mobile numbers will be disconnected in 2 hours by TRAI. Press 9 to speak to an officer."',
    realityCheck:
      'TRAI does not disconnect individual SIMs via automated threats or collect appeals on third-party compliance websites.',
  },
  {
    id: 'playbook-parcel-job',
    title: 'Fake Courier Redelivery & Task / Refund Lure',
    hookChannel: 'SMS / Telegram / WhatsApp',
    tacticSummary:
      'Uses curiosity or small upfront gain — failed parcel delivery requiring ₹5 verification, tax refund link, or daily Telegram review tasks.',
    commonOpeningLine:
      '"Your India Post parcel is on hold due to incomplete address. Pay ₹10 redelivery fee to confirm."',
    realityCheck:
      'Paying even ₹1–₹10 on a spoofed page captures your card/UPI mandate or installs malicious APKs that read banking OTPs.',
  },
];

export const GOLDEN_PRESSURE_CHECKS: string[] = [
  'Are they demanding secrecy ("do not tell family or friends") or forbidding you from hanging up?',
  'Are they threatening immediate arrest, SIM cutoff, or account freeze unless you act in minutes or hours?',
  'Did an "official" officer contact you via WhatsApp, Telegram, Skype, or a personal mobile number?',
  'Are they asking for an OTP, screen-sharing app (AnyDesk / QuickSupport), APK download, or "safe account" transfer?',
];
