import React, { useState, useRef } from 'react';
import axios from 'axios';

const EXAMPLE_CODE = `#include <stdio.h>
#include <string.h>
#include <stdlib.h>

/* Example ECU diagnostic handler — intentionally contains issues for demo */

#define MAX_BUF 256

// Hardcoded credential — BAD practice in ECU firmware
const char* password = "ecu_admin_2024";

void process_diagnostic_request(char* input) {
    char buf[64];
    strcpy(buf, input);          // USC-001: unbounded strcpy
    sprintf(buf, "%s", input);   // USC-003: use snprintf instead

    char* data = malloc(MAX_BUF);
    // No NULL check after malloc — MISRA D4.1
    memcpy(data, input, MAX_BUF);

    // Missing free() — potential memory leak
    return;
}

int handle_uds_request(unsigned char* payload, int len) {
    char response[128];
    strcat(response, payload);   // USC-002: unbounded strcat

    // Using MD5 for firmware integrity — AUTO-003: use SHA-256
    unsigned char hash[16];
    MD5(payload, len, hash);

    // rand() used for security token — AUTO-002: use CSPRNG
    int token = rand();

    return 0;
}

// Raw CAN write without SecOC authentication — AUTO-004
void send_can_message(unsigned int id, unsigned char* data, int len) {
    CanIf_Transmit(id, data, len);
}

// OTA flash write without signature verification — AUTO-006
void apply_firmware_update(unsigned char* image, int size) {
    flash_write(0x08000000, image, size);
}
`;

const SEV_COLOR = { CRITICAL: '#A32D2D', HIGH: '#993C1D', MEDIUM: '#854F0B', LOW: '#3B6D11' };
const SEV_BG = { CRITICAL: '#FCEBEB', HIGH: '#FAECE7', MEDIUM: '#FAEEDA', LOW: '#EAF3DE' };

export default function ScannerPage() {
  const [mode, setMode] = useState('editor');  // 'editor' | 'file'
  const [code, setCode] = useState(EXAMPLE_CODE);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedRule, setExpandedRule] = useState(null);
  const fileRef = useRef();

  const scanText = async () => {
    if (!code.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const { data } = await axios.post('/api/scanner/scan-text', { code, filename: 'snippet.c' });
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  };

  const scanFile = async () => {
    if (!file) return;
    setLoading(true); setError(''); setResult(null);
    const fd = new FormData(); fd.append('file', file);
    try {
      const { data } = await axios.post('/api/scanner/scan', fd);
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally { setLoading(false); }
  };

  const grouped = result ? result.findings.reduce((acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  }, {}) : {};

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 500, marginBottom: '0.25rem' }}>C/C++ Source Code Scanner</h2>
      <p className="text-muted text-sm" style={{ marginBottom: '1.5rem' }}>
        Static pattern analysis for MISRA C:2012 violations, unsafe functions, automotive anti-patterns, and cryptographic misuse in ECU/embedded C/C++ code.
      </p>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: '1rem' }}>
          {['editor', 'file'].map(m => (
            <button key={m} onClick={() => setMode(m)}
              style={{ padding: '6px 14px', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', fontSize: 13,
                background: mode === m ? 'var(--color-primary)' : 'var(--color-surface)',
                color: mode === m ? '#fff' : 'var(--color-text)', cursor: 'pointer' }}>
              {m === 'editor' ? '📝 Paste code' : '📂 Upload file'}
            </button>
          ))}
        </div>

        {mode === 'editor' ? (
          <>
            <textarea value={code} onChange={e => setCode(e.target.value)} rows={18}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)',
                fontFamily: 'monospace', fontSize: 12, lineHeight: 1.6, background: 'var(--color-bg)', color: 'var(--color-text)', resize: 'vertical' }} />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="btn btn-primary" disabled={loading} onClick={scanText}>
                {loading ? 'Scanning…' : '🔍 Scan code'}
              </button>
              <button className="btn" onClick={() => setCode(EXAMPLE_CODE)}>Load example</button>
              <button className="btn" onClick={() => { setCode(''); setResult(null); }}>Clear</button>
            </div>
          </>
        ) : (
          <div>
            <input type="file" ref={fileRef} accept=".c,.cpp,.h,.hpp" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn" onClick={() => fileRef.current.click()}>
                {file ? `📄 ${file.name}` : '📂 Choose C/C++ file'}
              </button>
              <button className="btn btn-primary" disabled={!file || loading} onClick={scanFile}>
                {loading ? 'Scanning…' : '🔍 Scan file'}
              </button>
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--color-muted)' }}>Supported: .c · .cpp · .h · .hpp (max 2MB)</div>
          </div>
        )}
      </div>

      {error && <div className="card" style={{ borderColor: '#A32D2D', color: '#A32D2D', marginBottom: '1rem' }}>{error}</div>}

      {result && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, marginBottom: '1.5rem' }}>
            {[
              { label: 'Total issues', value: result.summary.totalIssues, color: 'var(--color-primary)' },
              { label: 'Critical', value: result.summary.bySeverity.critical, color: '#A32D2D' },
              { label: 'High', value: result.summary.bySeverity.high, color: '#993C1D' },
              { label: 'Medium', value: result.summary.bySeverity.medium, color: '#854F0B' },
              { label: 'Low', value: result.summary.bySeverity.low, color: '#3B6D11' },
            ].map(s => (
              <div key={s.label} className="card" style={{ padding: '0.75rem 1rem' }}>
                <div style={{ fontSize: 11, color: 'var(--color-muted)', marginBottom: 4 }}>{s.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          {Object.entries(grouped).map(([category, findings]) => (
            <div key={category} style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: 15, fontWeight: 500, marginBottom: '0.75rem', color: 'var(--color-muted)' }}>
                {category} <span style={{ fontWeight: 400 }}>({findings.length})</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {findings.map((f, i) => (
                  <div key={i} className="card" style={{ borderLeft: `4px solid ${SEV_COLOR[f.severity] || '#888'}`, cursor: 'pointer' }}
                    onClick={() => setExpandedRule(expandedRule === `${i}${f.rule}` ? null : `${i}${f.rule}`)}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: SEV_BG[f.severity], color: SEV_COLOR[f.severity], fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {f.severity}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <code style={{ fontSize: 12, color: 'var(--color-primary)' }}>{f.rule}</code>
                          <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>{f.cwe}</span>
                          {f.line && <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>Line {f.line}</span>}
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 500, marginTop: 2 }}>{f.title}</div>
                        {f.snippet && (
                          <code style={{ display: 'block', fontSize: 12, marginTop: 4, padding: '4px 8px', background: 'var(--color-bg)', borderRadius: 4, color: 'var(--color-muted)' }}>
                            {f.snippet}
                          </code>
                        )}
                      </div>
                    </div>
                    {expandedRule === `${i}${f.rule}` && (
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--color-border)', fontSize: 13 }}>
                        <p style={{ color: 'var(--color-muted)', marginBottom: 8 }}>{f.description}</p>
                        <div style={{ background: '#EAF3DE', borderRadius: 'var(--radius)', padding: '8px 12px', color: '#27500A', fontSize: 13 }}>
                          <strong>Fix:</strong> {f.fix}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </>
      )}

      {!loading && !result && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-muted)' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🔬</div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>Paste C/C++ code or upload a file</div>
          <div style={{ fontSize: 13 }}>Checks for MISRA C:2012 · Unsafe functions · Automotive patterns · Memory safety · Crypto misuse</div>
        </div>
      )}
    </div>
  );
}
