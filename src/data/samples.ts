import type { ChannelType, SampleScenario } from '../types/scam';

export const CHANNEL_META: Record<
  ChannelType,
  {
    label: string;
    shortLabel: string;
    placeholder: string;
    helperTip: string;
  }
> = {
  sms: {
    label: 'SMS Message',
    shortLabel: 'SMS',
    placeholder:
      'Paste the SMS text exactly as received — including sender code, urgency deadline, or link...',
    helperTip:
      'Banks and government agencies never send third-party links to block or unblock KYC accounts.',
  },
  whatsapp: {
    label: 'WhatsApp Message',
    shortLabel: 'WhatsApp',
    placeholder:
      'Paste the WhatsApp message, forwarded notice, or chat opener from an unknown number...',
    helperTip:
      'Police, CBI, Customs, and RBI never conduct investigations or serve warrants on WhatsApp.',
  },
  email: {
    label: 'Email',
    shortLabel: 'Email',
    placeholder:
      'Paste the email subject, sender details, and body text you received...',
    helperTip:
      'Check whether the link domain genuinely matches the organization named in the signature.',
  },
  call: {
    label: 'Call Transcript',
    shortLabel: 'Call',
    placeholder:
      'Paste what the caller said (or summarize their opening lines, threats, or demands)...',
    helperTip:
      'Any caller ordering you to stay on the line, move to a quiet room, or not tell family is running a hook.',
  },
  url: {
    label: 'Suspicious URL',
    shortLabel: 'URL',
    placeholder:
      'Paste the website link or domain (for example: https://sbi-kyc-verify-in.xyz/update)...',
    helperTip:
      'Inspect links here before opening them — scammers rely on one-letter typos and non-official domain endings.',
  },
};

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'whatsapp-digital-arrest',
    title: 'Digital Arrest Scam (Cyber Cell)',
    channel: 'whatsapp',
    categoryTag: 'Digital Arrest',
    content:
      'This is Inspector Rajesh Sharma, Mumbai Cyber Crime Cell. Your Aadhaar is linked to a FedEx parcel containing illegal items seized by Customs. Stay on WhatsApp video call for digital verification and do not inform anyone or an arrest warrant will be issued in 1 hour.',
    contextNote: 'Uses fake police authority and secrecy to trap victims before consulting family.',
  },
  {
    id: 'sms-kyc-freeze',
    title: 'Fake Bank KYC Suspension SMS',
    channel: 'sms',
    categoryTag: 'Fake Bank KYC',
    content:
      'Dear Customer, Your SBI YONO account will be suspended today due to incomplete PAN/KYC. Update immediately at http://sbi-kyc-verify-in.xyz/update within 2 hours to avoid permanent freeze.',
    contextNote: 'Combines artificial 2-hour panic with an impersonated lookalike .xyz link.',
  },
  {
    id: 'url-indiapost-redelivery',
    title: 'Courier Scam (India Post Link)',
    channel: 'url',
    categoryTag: 'Courier Scam',
    content: 'https://indiapost-parcel-redelivery.top/track?id=IN8842&verify=upi',
    contextNote: 'Abuses India Post branding on a high-risk .top domain asking for UPI verification.',
  },
  {
    id: 'whatsapp-job-task',
    title: 'Fake Job & Telegram Task Offer',
    channel: 'whatsapp',
    categoryTag: 'Fake Job Offer',
    content:
      'Part-time work from home job offer: Earn Rs 3,500 to Rs 7,000 daily by rating hotels and liking YouTube videos. No experience needed. Message our Telegram HR manager today and pay a refundable Rs 500 registration deposit to activate your tasks.',
    contextNote: 'Lures job seekers with unrealistic daily pay before requesting upfront deposits.',
  },
  {
    id: 'whatsapp-investment-vip',
    title: 'VIP Stock & Pre-IPO Investment Fraud',
    channel: 'whatsapp',
    categoryTag: 'Investment Fraud',
    content:
      'EXCLUSIVE VIP STOCK GROUP: Guaranteed 25% weekly profit and pre-IPO allotment tips from SEBI registered experts. Double your money in 15 days with zero risk. Limited seats today only — transfer Rs 10,000 minimum to activate your trading account.',
    contextNote: 'Promises impossible guaranteed returns and time scarcity to pull funds into fake apps.',
  },
  {
    id: 'call-family-emergency',
    title: 'Family Emergency Impersonation',
    channel: 'call',
    categoryTag: 'Family Impersonation',
    content:
      'Caller (sounding like your son): Papa my phone just broke in a road accident and I am at a clinic. My battery is dying so don\'t call my old number. Please send Rs 18,500 urgently via UPI to the nurse\'s number right now and don\'t tell Mom yet or she will panic.',
    contextNote: 'Mimics a loved one in crisis while blocking callback verification.',
  },
  {
    id: 'email-trai-disconnect',
    title: 'TRAI SIM Disconnection Notice',
    channel: 'email',
    categoryTag: 'Authority Phishing',
    content:
      'URGENT NOTICE — TRAI Telecom Compliance: All mobile numbers registered under your ID will be disconnected in 2 hours due to suspicious activity. Visit https://trai-compliance-portal.online/appeal and enter OTP to prevent termination.',
    contextNote: 'Fake regulator cutoff threat paired with a non-.gov.in portal harvesting OTPs.',
  },
  {
    id: 'call-cbi-isolation',
    title: 'Fake CBI / RBI Safe Account Call',
    channel: 'call',
    categoryTag: 'Voice Coercion',
    content:
      'Caller: I am calling from Delhi Crime Branch CBI HQ. Money laundering FIR #4821 has been filed on your Aadhaar. Do not disconnect this call or speak to family members. Move to a quiet room, open Skype for your digital arrest statement, and keep your bank details ready for RBI safe account verification.',
    contextNote: 'Classic multi-lever coercion: intimidation, isolation, Skype escalation, and transfer setup.',
  },
  {
    id: 'sms-legitimate-control',
    title: 'Legitimate Bank Card Alert',
    channel: 'sms',
    categoryTag: 'Safe Message',
    isSafeControl: true,
    content:
      'Your HDFC Bank Credit Card ending 4819 was used for Rs 1,240 at Swiggy on 05-Dec. Never share OTP or PIN. If not done by you, block card via HDFC MobileBanking App or the helpline printed on the back of your card.',
    contextNote: 'Genuine alert: no urgency countdown, no third-party link, reminds not to share OTP.',
  },
  {
    id: 'sms-legitimate-irctc',
    title: 'Legitimate Rail Ticket Confirmation',
    channel: 'sms',
    categoryTag: 'Safe Message',
    isSafeControl: true,
    content:
      'IRCTC Update: Ticket PNR ending 6742 for Train 12952 on 08-Dec is confirmed (Coach B2, Berth 34). Carry original photo ID during travel. Check status anytime in the official IRCTC Rail Connect app.',
    contextNote: 'Routine booking update directing users strictly to the official app.',
  },
  {
    id: 'whatsapp-ordinary-personal',
    title: 'Ordinary Personal WhatsApp Chat',
    channel: 'whatsapp',
    categoryTag: 'Safe Message',
    isSafeControl: true,
    content:
      'Hey, reached home safely. Mom asked if we should pick up groceries on the way back around 6 PM. Let me know once you leave office.',
    contextNote: 'Everyday personal message with zero urgency trap, link, or money request.',
  },
  {
    id: 'sms-legitimate-upi',
    title: 'Legitimate UPI Payment Alert',
    channel: 'sms',
    categoryTag: 'Safe Message',
    isSafeControl: true,
    content:
      'UPI Alert: Rs 340 debited from your bank account toward Metro Card Recharge (Ref 914820). Check balance anytime inside your official bank or UPI app.',
    contextNote: 'Standard transaction confirmation with no external link or pressure.',
  },
];
