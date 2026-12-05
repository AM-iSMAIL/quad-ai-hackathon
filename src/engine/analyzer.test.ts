import { describe, expect, it } from 'vitest';
import { analyzeHookInput } from './analyzer';
import { buildLocalAssistantReply } from './assistant';
import { mapApiResponseToResult } from './provider';
import { SAMPLE_SCENARIOS } from '../data/samples';

describe('analyzeHookInput', () => {
  it('flags Digital Arrest WhatsApp hook as critical with isolation & authority tactics', () => {
    const sample = SAMPLE_SCENARIOS.find((s) => s.id === 'whatsapp-digital-arrest');
    expect(sample).toBeDefined();
    if (!sample) return;

    const result = analyzeHookInput(sample.content, sample.channel);

    expect(result.riskLevel).toBe('critical');
    expect(result.riskScore).toBeGreaterThanOrEqual(70);
    expect(result.scamArchetype).toContain('Digital Arrest');
    expect(result.tactics.map((t) => t.category)).toContain('authority');
    expect(result.tactics.map((t) => t.category)).toContain('isolation');
    expect(result.evidenceSpans.length).toBeGreaterThan(0);
  });

  it('detects SBI lookalike .xyz URL inside KYC freeze SMS', () => {
    const sample = SAMPLE_SCENARIOS.find((s) => s.id === 'sms-kyc-freeze');
    expect(sample).toBeDefined();
    if (!sample) return;

    const result = analyzeHookInput(sample.content, sample.channel);

    expect(result.riskLevel).toBe('critical');
    expect(result.urlFindings).toHaveLength(1);
    expect(result.urlFindings[0]?.riskLevel).toBe('high');
    expect(result.urlFindings[0]?.flags.some((f) => f.includes('State Bank of India'))).toBe(true);
  });

  it('catches standalone lookalike URLs on the URL channel', () => {
    const result = analyzeHookInput(
      'https://indiapost-parcel-redelivery.top/track?id=IN8842&verify=upi',
      'url',
    );

    expect(result.riskLevel).toBe('critical');
    expect(result.urlFindings[0]?.hostname).toBe('indiapost-parcel-redelivery.top');
    expect(result.tactics.map((t) => t.category)).toContain('link_deception');
  });

  it('catches bare lookalike domains pasted without https:// on the URL channel', () => {
    const result = analyzeHookInput('hdfc-pan-kyc-update.xyz/login', 'url');

    expect(result.urlFindings).toHaveLength(1);
    expect(result.urlFindings[0]?.hostname).toBe('hdfc-pan-kyc-update.xyz');
    expect(result.urlFindings[0]?.riskLevel).toBe('high');
    expect(result.riskLevel).toBe('critical');
  });

  it('detects TRAI email phishing and Fake CBI call transcript hooks', () => {
    const emailSample = SAMPLE_SCENARIOS.find((s) => s.id === 'email-trai-disconnect');
    const callSample = SAMPLE_SCENARIOS.find((s) => s.id === 'call-cbi-isolation');
    expect(emailSample).toBeDefined();
    expect(callSample).toBeDefined();
    if (!emailSample || !callSample) return;

    const emailResult = analyzeHookInput(emailSample.content, emailSample.channel);
    expect(emailResult.riskLevel).toBe('critical');
    expect(emailResult.scamArchetype).toContain('TRAI');

    const callResult = analyzeHookInput(callSample.content, callSample.channel);
    expect(callResult.riskLevel).toBe('critical');
    expect(callResult.tactics.map((t) => t.category)).toContain('isolation');
    expect(callResult.tactics.map((t) => t.category)).toContain('credential_trap');
  });

  it('keeps legitimate bank transaction alert with anti-OTP reminder at low risk', () => {
    const safeSample = SAMPLE_SCENARIOS.find((s) => s.id === 'sms-legitimate-control');
    expect(safeSample).toBeDefined();
    if (!safeSample) return;

    const result = analyzeHookInput(safeSample.content, safeSample.channel);

    expect(result.riskLevel).toBe('low');
    expect(result.riskScore).toBeLessThan(35);
    expect(result.tactics).toHaveLength(0);
  });

  it('produces non-overlapping evidence spans sorted in document order', () => {
    const result = analyzeHookInput(
      'URGENT: Do not disconnect this CBI call or inform anyone. Enter OTP at http://rbi-verify.xyz within 1 hour.',
      'call',
    );

    for (let i = 1; i < result.evidenceSpans.length; i++) {
      const prev = result.evidenceSpans[i - 1];
      const curr = result.evidenceSpans[i];
      if (prev && curr) {
        expect(curr.start).toBeGreaterThanOrEqual(prev.end);
      }
    }
  });
});

describe('mapApiResponseToResult', () => {
  it('maps structured Gemini JSON into inline highlights, red flags, verification steps, and local URL forensics', () => {
    const input =
      'Urgent SBI notice: Your account will be suspended today. Verify at http://sbi-kyc-verify-in.xyz/update immediately.';
    const result = mapApiResponseToResult(
      {
        risk_score: 91,
        risk_level: 'CRITICAL',
        verdict: 'Fake Bank Suspension Phishing Hook',
        summary: 'Creates false panic and directs you to an unofficial .xyz domain.',
        detected_tactics: ['Artificial urgency', 'Suspicious links'],
        evidence: [
          {
            text: 'suspended today',
            reason: 'Pressures you to click before verifying with your bank.',
            severity: 'HIGH',
          },
          {
            text: 'http://sbi-kyc-verify-in.xyz/update',
            reason: 'Lookalike domain pretending to be SBI.',
            severity: 'CRITICAL',
          },
        ],
        red_flags: ['Non-official .xyz domain', 'Same-day freeze threat'],
        recommended_actions: ['Do not open the link or enter credentials.'],
        verification_steps: ['Open the official SBI YONO app directly.'],
      },
      input,
      'sms',
    );

    expect(result.providerMode).toBe('gemini');
    expect(result.riskLevel).toBe('critical');
    expect(result.riskScore).toBe(91);
    expect(result.evidenceSpans).toHaveLength(2);
    expect(result.unmatchedEvidence).toHaveLength(0);
    expect(result.redFlags).toHaveLength(2);
    expect(result.verificationSteps).toEqual(['Open the official SBI YONO app directly.']);
    expect(result.urlFindings[0]?.riskLevel).toBe('high');
  });
});

describe('Demonstration library & Safety Assistant coverage', () => {
  it('flags fake job, investment fraud, and family emergency impersonation as high or critical risk', () => {
    for (const id of ['whatsapp-job-task', 'whatsapp-investment-vip', 'call-family-emergency']) {
      const sample = SAMPLE_SCENARIOS.find((s) => s.id === id);
      expect(sample).toBeDefined();
      if (!sample) continue;
      const result = analyzeHookInput(sample.content, sample.channel);
      expect(['high', 'critical']).toContain(result.riskLevel);
    }
  });

  it('evaluates all safe control messages (bank notification & ordinary WhatsApp chat) as LOW risk', () => {
    const safeSamples = SAMPLE_SCENARIOS.filter((s) => s.isSafeControl);
    expect(safeSamples.length).toBeGreaterThanOrEqual(3);
    for (const sample of safeSamples) {
      const result = analyzeHookInput(sample.content, sample.channel);
      expect(result.riskLevel).toBe('low');
      expect(result.riskScore).toBeLessThan(25);
    }
  });

  it('verifies all 8 required demonstration categories behave accurately with zero fabricated phone numbers', () => {
    const requiredIds = [
      'whatsapp-digital-arrest', // 1. Digital arrest threat
      'sms-kyc-freeze',          // 2. Fake bank KYC message
      'url-indiapost-redelivery',// 3. Courier delivery scam
      'whatsapp-job-task',       // 4. Fake employment offer
      'call-family-emergency',   // 5. Family emergency impersonation
      'sms-legitimate-control',  // 6. Legitimate bank notification
      'whatsapp-ordinary-personal', // 7. Ordinary personal WhatsApp message
      'whatsapp-investment-vip', // 8. Suspicious investment offer
    ];

    for (const id of requiredIds) {
      const sample = SAMPLE_SCENARIOS.find((s) => s.id === id);
      expect(sample).toBeDefined();
      if (!sample) continue;
      // Ensure no sample contains synthetic phone numbers
      expect(sample.content).not.toMatch(/\b(?:1800|9\d{9}|\+91)\b/);
      const result = analyzeHookInput(sample.content, sample.channel);
      if (sample.isSafeControl) {
        expect(result.riskLevel).toBe('low');
      } else {
        expect(['high', 'critical']).toContain(result.riskLevel);
      }
    }
  });

  it('answers all 4 core safety assistant questions with 1930 & cybercrime.gov.in for financial emergencies', () => {
    const sample = SAMPLE_SCENARIOS.find((s) => s.id === 'call-family-emergency');
    expect(sample).toBeDefined();
    if (!sample) return;

    const result = analyzeHookInput(sample.content, sample.channel);

    const why = buildLocalAssistantReply('Why is this message suspicious?', result);
    expect(why).toContain('suspected manipulation');
    expect(why).toContain('not confirmed fraud');

    const whatNow = buildLocalAssistantReply('What should I do now?', result);
    expect(whatNow).toContain('STOP');

    const verify = buildLocalAssistantReply('How can I verify whether this is genuine?', result);
    expect(verify.toLowerCase()).toContain('verify');

    const paid = buildLocalAssistantReply('What if I already transferred money?', result);
    expect(paid).toContain('1930');
    expect(paid).toContain('cybercrime.gov.in');
  });
});
