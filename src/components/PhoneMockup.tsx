import { useState } from 'react';
import { ArrowDown, Lock, Sparkles } from 'lucide-react';

interface SmsSample {
  id: string;
  label: string;
  sender: string;
  time: string;
  rawText: string;
  merchant: string;
  category: string;
  amount: string;
  type: 'debit' | 'credit';
  account: string;
  balance: string;
}

const SMS_SAMPLES: SmsSample[] = [
  {
    id: 'upi',
    label: 'UPI Payment',
    sender: 'AX-HDFCBK',
    time: '09:42 AM',
    rawText:
      'Sent Rs.485.00 from HDFC Bank A/C *4821 to SWIGGY INSTAMART on 29-11-26. Ref 63281940211. Avl Bal Rs.24,190.50',
    merchant: 'Swiggy Instamart',
    category: 'Groceries & Food',
    amount: '- ₹485.00',
    type: 'debit',
    account: 'HDFC •••• 4821 (UPI)',
    balance: '₹24,190.50',
  },
  {
    id: 'card',
    label: 'Credit Card',
    sender: 'VM-ICICIB',
    time: '01:15 PM',
    rawText:
      'INR 1,299.00 spent on ICICI Credit Card XX9014 at UBER TRIP on 29-Nov-26. Avl Limit: INR 1,42,701.00.',
    merchant: 'Uber Trip',
    category: 'Commute & Rides',
    amount: '- ₹1,299.00',
    type: 'debit',
    account: 'ICICI Card •••• 9014',
    balance: 'Limit ₹1,42,701',
  },
  {
    id: 'bill',
    label: 'Auto-Pay Bill',
    sender: 'AD-SBIUPI',
    time: '06:00 PM',
    rawText:
      'Dear Customer, Rs.799.00 debited from A/c X3310 for JioFiber AutoPay Mandate on 29Nov26. Avl Bal Rs.18,420.00.',
    merchant: 'JioFiber',
    category: 'Internet & Utilities',
    amount: '- ₹799.00',
    type: 'debit',
    account: 'SBI •••• 3310 (AutoPay)',
    balance: '₹18,420.00',
  },
  {
    id: 'refund',
    label: 'Refund Credit',
    sender: 'JD-KOTAKB',
    time: '08:20 PM',
    rawText:
      'Rs.1,450.00 credited to Kotak A/c X7729 on 29-11-26 via UPI/AMAZON PAY REFUND. Updated Bal: Rs.31,890.00.',
    merchant: 'Amazon Pay Refund',
    category: 'Refunds & Cashback',
    amount: '+ ₹1,450.00',
    type: 'credit',
    account: 'Kotak •••• 7729',
    balance: '₹31,890.00',
  },
];

export function PhoneMockup() {
  const [activeId, setActiveId] = useState<string>(SMS_SAMPLES[0].id);
  const active = SMS_SAMPLES.find((s) => s.id === activeId) ?? SMS_SAMPLES[0];

  return (
    <div className="phone-stage">
      <div className="phone-frame" aria-label="Interactive SMS parser preview">
        <div className="phone-screen">
          <div className="phone-notch-bar">
            <span>9:45</span>
            <span className="phone-pill" aria-hidden="true" />
            <span className="mono">100%</span>
          </div>

          <div className="sms-bubble">
            <div className="sms-bubble-header">
              <span className="sms-sender">{active.sender}</span>
              <span>{active.time}</span>
            </div>
            <p className="sms-text">{active.rawText}</p>
          </div>

          <div className="parser-arrow">
            <Sparkles size={14} />
            <span>Parsed locally on-device</span>
            <ArrowDown size={14} />
          </div>

          <div className="parsed-card">
            <div className="parsed-top">
              <div>
                <div className="parsed-merchant">{active.merchant}</div>
                <span className="parsed-category">{active.category}</span>
              </div>
              <div className={`parsed-amount ${active.type}`}>{active.amount}</div>
            </div>

            <div className="parsed-meta-grid">
              <div>
                <span className="parsed-meta-label">Payment Method</span>
                <span className="parsed-meta-value">{active.account}</span>
              </div>
              <div>
                <span className="parsed-meta-label">Post-Tx Balance</span>
                <span className="parsed-meta-value">{active.balance}</span>
              </div>
              <div>
                <span className="parsed-meta-label">Parser &amp; Storage</span>
                <span className="parsed-meta-value" style={{ color: 'var(--accent-bright)' }}>
                  <Lock size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  RE2J · Room DB
                </span>
              </div>
              <div>
                <span className="parsed-meta-label">Raw SMS Upload</span>
                <span className="parsed-meta-value mono">Never</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sample-switcher" role="tablist" aria-label="Sample SMS messages">
        {SMS_SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            role="tab"
            aria-selected={sample.id === active.id}
            className={`sample-chip ${sample.id === active.id ? 'active' : ''}`}
            onClick={() => setActiveId(sample.id)}
          >
            {sample.label}
          </button>
        ))}
      </div>
    </div>
  );
}
