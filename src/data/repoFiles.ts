import type {
  CloudTrailEvent,
  HardeningStep,
  IncidentReportMeta,
  LogAnalysisResult,
  RepoFileEntry,
  StepStatus,
} from '../types/palisade';

export const DEFAULT_INCIDENT_META: IncidentReportMeta = {
  incidentId: 'INC-2026-0412',
  title: 'Unauthorized Non-MFA IAM Pivot, Privilege Escalation & Blocked S3/CloudTrail Tampering',
  analyst: 'Cloud Security Audit Team',
  accountId: '4829-1047-9312',
  severity: 'Critical',
  status: 'Contained & Hardened',
  executiveSummary:
    'Automated CloudTrail log analysis (scripts/analyze_logs.py) and the Palisade $5.00 AWS Billing Alert detected a coordinated multi-stage intrusion originating from Tor exit node 185.220.101.44 and brute-force source 91.240.118.172. A legacy contractor IAM user (dev-contractor-legacy) lacking MFA was compromised, used to mint a persistent access key for ci-deploy-bot, and escalated to AdministratorAccess. Palisade defensive controls blocked both audit trail tampering (StopLogging denied) and public S3 bucket exposure (DeleteAccountPublicAccessBlock and PutBucketPolicy denied). An unauthorized GPU compute launch (p4d.24xlarge) in us-east-1 triggered the $5.00 billing threshold and was terminated within 9 minutes.',
  rootCauseSummary:
    'Two pre-hardening gaps enabled initial foothold and lateral persistence: (1) legacy contractor IAM identity dev-contractor-legacy retained an active console login profile without enforced MFA enrollment, and (2) over-scoped IAM permissions allowed CreateAccessKey against service account ci-deploy-bot without an explicit MFA condition or permission boundary.',
  lessonsLearned:
    'Layered preventative and detective controls proved decisive. While the compromised legacy account attempted to blind CloudTrail and expose archival S3 buckets, explicit IAM Deny guardrails (policies/deny_public_s3.json) and Account-Level S3 Block Public Access held firm. Pairing $5.00 CloudWatch billing alarms with automated Python log triage reduced mean-time-to-contain (MTTC) to under 10 minutes.',
};

export function buildHardeningGuideMarkdown(
  steps: HardeningStep[],
  statuses: Record<string, StepStatus>,
  notes: Record<string, string>,
  accountId: string
): string {
  const statusLabel: Record<StepStatus, string> = {
    verified: 'Verified',
    in_progress: 'In Progress',
    pending: 'Pending',
  };

  const verifiedCount = steps.filter((s) => statuses[s.id] === 'verified').length;

  const lines: string[] = [
    '# Project Palisade — AWS Cloud Hardening Guide',
    '',
    `| Field | Value |`,
    `| :--- | :--- |`,
    `| **Baseline Standard** | CIS AWS Foundations Benchmark v3.0 |`,
    `| **Target AWS Account** | \`${accountId}\` |`,
    `| **Controls Verified** | ${verifiedCount} / ${steps.length} |`,
    '',
    '---',
    '',
  ];

  for (const step of steps) {
    const st = statusLabel[statuses[step.id] || 'pending'];
    const note = notes[step.id] || step.defaultDecisionNote;
    lines.push(`## Step ${step.number}: ${step.title}`);
    lines.push('');
    lines.push(`- **Status:** ${st}`);
    lines.push(`- **CIS Control Reference:** ${step.cisControl}`);
    lines.push(`- **Category:** ${step.category}`);
    lines.push('');
    lines.push('### Why This Control Matters');
    lines.push(step.whyItMatters);
    lines.push('');
    lines.push(`**Attack Vector Mitigated:** ${step.attackPrevented}`);
    lines.push('');
    lines.push('### Step-by-Step Implementation');
    step.procedure.forEach((p, idx) => {
      lines.push(`${idx + 1}. ${p}`);
    });
    lines.push('');
    lines.push('### CLI Verification');
    lines.push('```bash');
    lines.push(step.verificationCli);
    lines.push('```');
    lines.push('');
    lines.push('### Before vs. After Configuration Summary');
    lines.push(`- **Before (Default / Exposed):** ${step.snapshot.beforeSummary}`);
    lines.push(`- **After (Hardened):** ${step.snapshot.afterSummary}`);
    lines.push('');
    lines.push('### Practitioner Decision Log');
    lines.push(note);
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}

export function buildIncidentReportMarkdown(
  meta: IncidentReportMeta,
  analysis: LogAnalysisResult,
  steps: HardeningStep[],
  statuses: Record<string, StepStatus>
): string {
  const lines: string[] = [
    `# Security Incident Report — ${meta.incidentId}`,
    '',
    `**${meta.title}**`,
    '',
    '| Field | Value |',
    '| :--- | :--- |',
    `| **Project** | Palisade Cloud Security Audit |`,
    `| **Incident ID** | ${meta.incidentId} |`,
    `| **AWS Account ID** | \`${meta.accountId}\` |`,
    `| **Severity** | ${meta.severity} |`,
    `| **Lifecycle Status** | ${meta.status} |`,
    `| **Lead Analyst** | ${meta.analyst} |`,
    `| **Telemetry Window** | \`${analysis.timeWindowStart}\` to \`${analysis.timeWindowEnd}\` |`,
    `| **Events Analyzed** | ${analysis.totalEventsAnalyzed} CloudTrail records |`,
    `| **Findings Surfaced** | ${analysis.totalFindings} (Critical: ${analysis.severityBreakdown.Critical}, High: ${analysis.severityBreakdown.High}, Medium: ${analysis.severityBreakdown.Medium}) |`,
    '',
    '---',
    '',
    '## 1. Executive Summary',
    '',
    meta.executiveSummary,
    '',
    '## 2. Root Cause Analysis',
    '',
    meta.rootCauseSummary,
    '',
    '## 3. Chronological Detection Timeline',
    '',
    '| Timestamp (UTC) | Severity | Rule ID | AWS Action | Principal | Source IP | MITRE ATT&CK |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  const chronological = [...analysis.findings].sort((a, b) =>
    a.eventTime.localeCompare(b.eventTime)
  );

  for (const f of chronological) {
    lines.push(
      `| \`${f.eventTime}\` | **${f.severity}** | \`${f.ruleId}\` | \`${f.eventName}\` | \`${f.principal}\` | \`${f.sourceIp}\` | \`${f.mitreTechnique}\` |`
    );
  }

  lines.push('');
  lines.push('## 4. Detailed Findings & Recommended Containment');
  lines.push('');

  analysis.findings.forEach((f, idx) => {
    lines.push(`### ${idx + 1}. [${f.severity}] ${f.title} (\`${f.ruleId}\`)`);
    lines.push(`- **Event ID:** \`${f.eventId}\` · **Time:** \`${f.eventTime}\` · **Region:** \`${f.awsRegion}\``);
    lines.push(`- **Principal:** \`${f.principal}\` · **Source IP:** \`${f.sourceIp}\``);
    lines.push(`- **Framework Mapping:** ${f.cisControl} / MITRE \`${f.mitreTechnique}\``);
    lines.push(`- **Observation:** ${f.summary}`);
    lines.push(`- **Remediation:** ${f.recommendedAction}`);
    lines.push('');
  });

  lines.push('## 5. Indicators of Compromise (IoCs)');
  lines.push('');
  lines.push('### Source IP Addresses');
  analysis.topSourceIps.forEach((item) => {
    lines.push(`- \`${item.ip}\` — ${item.count} correlated security finding(s)`);
  });
  lines.push('');
  lines.push('### Affected AWS Principals');
  analysis.affectedPrincipals.forEach((item) => {
    lines.push(`- \`${item.principal}\` — ${item.count} correlated security finding(s)`);
  });
  lines.push('');
  lines.push('## 6. Palisade Hardening Verification Matrix');
  lines.push('');
  lines.push('| Step | Control | CIS Reference | Status |');
  lines.push('| :--- | :--- | :--- | :--- |');
  steps.forEach((s) => {
    const st = statuses[s.id] === 'verified' ? 'Verified' : statuses[s.id] === 'in_progress' ? 'In Progress' : 'Pending';
    lines.push(`| ${s.number} | ${s.shortTitle} | ${s.cisControl} | ${st} |`);
  });
  lines.push('');
  lines.push('## 7. Lessons Learned & Hardening Proof');
  lines.push('');
  lines.push(meta.lessonsLearned);
  lines.push('');

  return lines.join('\n');
}

const README_CONTENT = `# Palisade

**AWS Cloud Hardening & Automated Incident Audit Toolkit**

Palisade is a defensive cloud security baseline and Python log-analysis toolkit designed to establish verifiable AWS account hardening controls and generate structured, audit-ready incident reports directly from AWS CloudTrail telemetry.

---

## Repository Structure

\`\`\`text
palisade/
├── README.md                          # Architecture, usage, and audit methodology
├── requirements.txt                   # Python dependencies for log analysis & reporting
├── scripts/
│   ├── analyze_logs.py                # Deterministic CloudTrail detection & triage engine
│   └── generate_report.py             # Jinja2 report renderer (Incident & Hardening reports)
├── templates/
│   ├── incident_report.md.j2          # Formal incident report template (NIST SP 800-61r2)
│   └── hardening_audit.md.j2          # AWS baseline hardening audit report template
├── policies/
│   ├── deny_public_s3.json            # Account/IAM policy blocking public S3 exposure
│   └── least_privilege_iam.json       # MFA-enforced least-privilege security auditor policy
├── data/
│   └── sample_cloudtrail_logs.json    # 20-event multi-stage AWS CloudTrail audit dataset
└── docs/
    ├── aws_hardening_guide.md         # 7-step practical AWS hardening guide & decision log
    └── incident_report_sample.md      # Completed sample incident report (INC-2026-0412)
\`\`\`

---

## Quick Start

\`\`\`bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 1. Analyze CloudTrail dataset
python3 scripts/analyze_logs.py \\
  --input data/sample_cloudtrail_logs.json \\
  --output output/analysis_findings.json

# 2. Generate formal Markdown incident report
python3 scripts/generate_report.py \\
  --findings output/analysis_findings.json \\
  --template templates/incident_report.md.j2 \\
  --output output/incident_report.md \\
  --incident-id INC-2026-0412
\`\`\`

## Detection Rules (\`scripts/analyze_logs.py\`)

| Rule ID | Detection Logic | Severity | MITRE ATT&CK |
| :--- | :--- | :--- | :--- |
| \`PAL-001\` | Root account interactive console login or API usage | Critical | T1078.004 |
| \`PAL-002\` | Console sign-in without Multi-Factor Authentication | High | T1078.004 |
| \`PAL-003\` | CloudTrail logging disabled or trail deleted (\`StopLogging\`, \`DeleteTrail\`) | Critical | T1562.008 |
| \`PAL-004\` | Public S3 bucket policy or ACL exposure (\`PutBucketPolicy\`, \`PutBucketAcl\`) | Critical | T1530 |
| \`PAL-005\` | IAM privilege escalation (\`CreateAccessKey\`, \`AttachUserPolicy\`) | High | T1098.001 |
| \`PAL-006\` | Unauthorized API reconnaissance / guardrail denial | Medium | T1580 |
| \`PAL-007\` | High-cost GPU/large EC2 provisioning anomaly (\`RunInstances\`) | High | T1496 |
`;

const REQUIREMENTS_CONTENT = `# Palisade Python Dependencies
# Install via: pip install -r requirements.txt

Jinja2==3.1.4
python-dateutil==2.9.0.post0
tabulate==0.9.0
pydantic==2.9.2
pytest==8.3.3
`;

const ANALYZE_LOGS_PY = `#!/usr/bin/env python3
"""
Palisade — AWS CloudTrail Log Analysis Engine

Parses AWS CloudTrail JSON ("Records" array) or newline-delimited JSON (JSONL)
datasets, evaluates deterministic defensive rules mapped to MITRE ATT&CK and
CIS AWS Foundations Benchmark v3.0, and exports structured security findings.
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional


@dataclass
class SecurityFinding:
    rule_id: str
    title: str
    severity: str
    mitre_technique: str
    cis_control: str
    event_id: str
    event_time: str
    event_source: str
    event_name: str
    principal: str
    source_ip: str
    aws_region: str
    summary: str
    recommended_action: str
    raw_event: Dict[str, Any]


SEVERITY_ORDER = {"Critical": 0, "High": 1, "Medium": 2, "Low": 3, "Info": 4}


def load_cloudtrail_records(input_path: Path) -> List[Dict[str, Any]]:
    raw_text = input_path.read_text(encoding="utf-8").strip()
    if not raw_text:
        return []
    try:
        parsed = json.loads(raw_text)
        if isinstance(parsed, dict) and isinstance(parsed.get("Records"), list):
            return parsed["Records"]
        if isinstance(parsed, list):
            return parsed
    except json.JSONDecodeError:
        pass

    records: List[Dict[str, Any]] = []
    for line_num, line in enumerate(raw_text.splitlines(), start=1):
        stripped = line.strip()
        if not stripped:
            continue
        records.append(json.loads(stripped))
    return records


def extract_principal(event: Dict[str, Any]) -> str:
    identity = event.get("userIdentity") or {}
    return (
        identity.get("arn")
        or identity.get("userName")
        or identity.get("principalId")
        or identity.get("type")
        or "UnknownPrincipal"
    )


def evaluate_event(event: Dict[str, Any]) -> List[SecurityFinding]:
    findings: List[SecurityFinding] = []
    identity = event.get("userIdentity") or {}
    identity_type = identity.get("type", "")
    event_name = event.get("eventName", "")
    event_source = event.get("eventSource", "")
    event_time = event.get("eventTime", "")
    event_id = event.get("eventID", "unknown-id")
    source_ip = event.get("sourceIPAddress", "unknown")
    aws_region = event.get("awsRegion", "us-east-1")
    principal = extract_principal(event)
    req_params = event.get("requestParameters") or {}
    additional = event.get("additionalEventData") or {}
    error_code = event.get("errorCode", "")

    if identity_type == "Root":
        findings.append(SecurityFinding(
            rule_id="PAL-001", title="AWS Root Account Activity Detected", severity="Critical",
            mitre_technique="T1078.004", cis_control="CIS 1.7", event_id=event_id,
            event_time=event_time, event_source=event_source, event_name=event_name,
            principal=principal, source_ip=source_ip, aws_region=aws_region,
            summary=f"Root identity executed '{event_name}' from {source_ip}.",
            recommended_action="Verify hardware MFA binding on root, revoke sessions, and delete root access keys.",
            raw_event=event,
        ))

    if event_name == "ConsoleLogin" and additional.get("MFAUsed") == "No":
        login_status = (event.get("responseElements") or {}).get("ConsoleLogin", "Unknown")
        findings.append(SecurityFinding(
            rule_id="PAL-002", title="AWS Console Login Without MFA",
            severity="Critical" if identity_type == "Root" else "High",
            mitre_technique="T1078.004", cis_control="CIS 1.10", event_id=event_id,
            event_time=event_time, event_source=event_source, event_name=event_name,
            principal=principal, source_ip=source_ip, aws_region=aws_region,
            summary=f"Console sign-in ({login_status}) for {principal} occurred without MFA from {source_ip}.",
            recommended_action="Enforce IAM policy condition 'aws:MultiFactorAuthPresent: true'.",
            raw_event=event,
        ))

    if event_name in {"StopLogging", "DeleteTrail"}:
        findings.append(SecurityFinding(
            rule_id="PAL-003", title="CloudTrail Logging Tampering Attempt", severity="Critical",
            mitre_technique="T1562.008", cis_control="CIS 3.1", event_id=event_id,
            event_time=event_time, event_source=event_source, event_name=event_name,
            principal=principal, source_ip=source_ip, aws_region=aws_region,
            summary=f"Principal {principal} invoked '{event_name}' on trail '{req_params.get('name', 'unspecified')}'.",
            recommended_action="Re-enable multi-region CloudTrail immediately and restrict edits via IAM Deny.",
            raw_event=event,
        ))

    if event_name in {"PutBucketPolicy", "PutBucketAcl", "DeleteAccountPublicAccessBlock", "DeletePublicAccessBlock"}:
        policy_blob = json.dumps(req_params)
        if ('"Principal":"*"' in policy_blob.replace(" ", "") or "AllUsers" in policy_blob
                or "public-read" in policy_blob or "PublicAccessBlock" in event_name):
            findings.append(SecurityFinding(
                rule_id="PAL-004", title="Public S3 Bucket Exposure Attempt", severity="Critical",
                mitre_technique="T1530", cis_control="CIS 2.1.4", event_id=event_id,
                event_time=event_time, event_source=event_source, event_name=event_name,
                principal=principal, source_ip=source_ip, aws_region=aws_region,
                summary=f"Principal {principal} attempted '{event_name}' on S3 resource '{req_params.get('bucketName', 'account-level')}'.",
                recommended_action="Apply Account-Level S3 Block Public Access and attach policies/deny_public_s3.json.",
                raw_event=event,
            ))

    if event_name in {"CreateAccessKey", "AttachUserPolicy", "PutUserPolicy", "CreateLoginProfile", "AddUserToGroup"}:
        policy_arn = req_params.get("policyArn", "")
        is_admin = "AdministratorAccess" in policy_arn or event_name == "CreateAccessKey"
        findings.append(SecurityFinding(
            rule_id="PAL-005", title="IAM Credential Creation or Privilege Escalation",
            severity="High" if is_admin else "Medium",
            mitre_technique="T1098.001", cis_control="CIS 1.16", event_id=event_id,
            event_time=event_time, event_source=event_source, event_name=event_name,
            principal=principal, source_ip=source_ip, aws_region=aws_region,
            summary=f"{principal} executed '{event_name}' targeting user '{req_params.get('userName', 'unspecified')}'.",
            recommended_action="Deactivate unauthorized IAM keys, detach over-permissive policies, and rotate credentials.",
            raw_event=event,
        ))

    if error_code in {"AccessDenied", "UnauthorizedOperation", "Client.UnauthorizedOperation"}:
        findings.append(SecurityFinding(
            rule_id="PAL-006", title="Unauthorized API Call / Guardrail Enforcement", severity="Medium",
            mitre_technique="T1580", cis_control="CIS 3.1", event_id=event_id,
            event_time=event_time, event_source=event_source, event_name=event_name,
            principal=principal, source_ip=source_ip, aws_region=aws_region,
            summary=f"Call '{event_name}' by {principal} from {source_ip} failed with '{error_code}'.",
            recommended_action="Correlate failed calls by source IP to confirm guardrail containment.",
            raw_event=event,
        ))

    if event_name == "RunInstances":
        instance_type = str(req_params.get("instanceType", ""))
        if any(instance_type.startswith(p) for p in ("p4", "p3", "g5", "g4", "c6i.8xlarge", "m6i.8xlarge")):
            findings.append(SecurityFinding(
                rule_id="PAL-007", title="Anomalous High-Cost EC2 Instance Launch", severity="High",
                mitre_technique="T1496", cis_control="Billing Guardrail", event_id=event_id,
                event_time=event_time, event_source=event_source, event_name=event_name,
                principal=principal, source_ip=source_ip, aws_region=aws_region,
                summary=f"{principal} requested high-cost instance '{instance_type}' in {aws_region}.",
                recommended_action="Terminate unauthorized EC2 instances immediately and inspect AWS Budgets alerts.",
                raw_event=event,
            ))

    return findings


def analyze_records(records: List[Dict[str, Any]]) -> Dict[str, Any]:
    all_findings: List[SecurityFinding] = []
    for event in records:
        all_findings.extend(evaluate_event(event))
    all_findings.sort(key=lambda f: (SEVERITY_ORDER.get(f.severity, 99), f.event_time))

    severity_counts = Counter(f.severity for f in all_findings)
    ip_counts = Counter(f.source_ip for f in all_findings)
    principal_counts = Counter(f.principal for f in all_findings)
    timestamps = sorted(r.get("eventTime", "") for r in records if r.get("eventTime"))

    return {
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "dataset_summary": {
            "total_events_analyzed": len(records),
            "total_findings": len(all_findings),
            "time_window_start": timestamps[0] if timestamps else "N/A",
            "time_window_end": timestamps[-1] if timestamps else "N/A",
            "unique_source_ips": len({r.get("sourceIPAddress") for r in records if r.get("sourceIPAddress")}),
            "severity_breakdown": {
                "Critical": severity_counts.get("Critical", 0),
                "High": severity_counts.get("High", 0),
                "Medium": severity_counts.get("Medium", 0),
                "Low": severity_counts.get("Low", 0),
                "Info": severity_counts.get("Info", 0),
            },
            "mitre_techniques": sorted({f.mitre_technique for f in all_findings}),
            "top_source_ips": [{"ip": ip, "finding_count": c} for ip, c in ip_counts.most_common(5)],
            "affected_principals": [{"principal": p, "finding_count": c} for p, c in principal_counts.most_common(5)],
        },
        "findings": [asdict(f) for f in all_findings],
    }


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Palisade CloudTrail Log Analysis Engine")
    parser.add_argument("--input", "-i", type=Path, required=True)
    parser.add_argument("--output", "-o", type=Path, default=Path("output/analysis_findings.json"))
    args = parser.parse_args(argv)
    if not args.input.exists():
        print(f"[ERROR] Input dataset not found: {args.input}", file=sys.stderr)
        return 1
    report = analyze_records(load_cloudtrail_records(args.input))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2), encoding="utf-8")
    s = report["dataset_summary"]
    print(f"Palisade Analysis Complete: {s['total_events_analyzed']} events -> {s['total_findings']} findings.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
`;

const GENERATE_REPORT_PY = `#!/usr/bin/env python3
"""
Palisade — Security Audit & Incident Report Generator
Renders Markdown incident reports from analyze_logs.py JSON output via Jinja2.
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from jinja2 import Environment, FileSystemLoader, StrictUndefined


def render_report(
    findings_path: Path,
    template_path: Path,
    output_path: Path,
    incident_id: str,
    analyst: str,
    account_id: str,
    status: str,
) -> Path:
    payload = json.loads(findings_path.read_text(encoding="utf-8"))
    env = Environment(
        loader=FileSystemLoader(str(template_path.parent)),
        undefined=StrictUndefined,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    template = env.get_template(template_path.name)
    rendered = template.render(
        incident_id=incident_id,
        analyst=analyst,
        account_id=account_id,
        status=status,
        report_date_utc=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        summary=payload["dataset_summary"],
        findings=payload["findings"],
    )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(rendered, encoding="utf-8")
    return output_path


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Palisade Jinja2 Report Generator")
    parser.add_argument("--findings", "-f", type=Path, required=True)
    parser.add_argument("--template", "-t", type=Path, default=Path("templates/incident_report.md.j2"))
    parser.add_argument("--output", "-o", type=Path, default=Path("output/incident_report.md"))
    parser.add_argument("--incident-id", default="INC-2026-0412")
    parser.add_argument("--analyst", default="Cloud Security Audit Team")
    parser.add_argument("--account-id", default="4829-1047-9312")
    parser.add_argument("--status", default="Contained & Hardened")
    args = parser.parse_args(argv)
    if not args.findings.exists():
        print(f"[ERROR] Findings file not found: {args.findings}", file=sys.stderr)
        return 1
    out = render_report(
        args.findings, args.template, args.output,
        args.incident_id, args.analyst, args.account_id, args.status,
    )
    print(f"Palisade report generated successfully: {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
`;

const INCIDENT_TEMPLATE_J2 = `# Security Incident Report — {{ incident_id }}

| Field | Value |
| :--- | :--- |
| **Project** | Palisade Cloud Security Audit |
| **Incident ID** | {{ incident_id }} |
| **AWS Account ID** | \`{{ account_id }}\` |
| **Lead Analyst** | {{ analyst }} |
| **Status** | {{ status }} |
| **Generated (UTC)** | {{ report_date_utc }} |
| **Telemetry Window** | \`{{ summary.time_window_start }}\` to \`{{ summary.time_window_end }}\` |

---

## 1. Executive Summary

Automated analysis of **{{ summary.total_events_analyzed }}** AWS CloudTrail management events surfaced **{{ summary.total_findings }}** security findings across **{{ summary.unique_source_ips }}** distinct source IP addresses:

- **Critical:** {{ summary.severity_breakdown.Critical }}
- **High:** {{ summary.severity_breakdown.High }}
- **Medium:** {{ summary.severity_breakdown.Medium }}
- **Low:** {{ summary.severity_breakdown.Low }}

---

## 2. Chronological Findings & Telemetry Timeline

| Timestamp (UTC) | Severity | Rule ID | Event | Principal | Source IP | MITRE |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
{% for f in findings %}
| \`{{ f.event_time }}\` | **{{ f.severity }}** | \`{{ f.rule_id }}\` | \`{{ f.event_name }}\` | \`{{ f.principal }}\` | \`{{ f.source_ip }}\` | \`{{ f.mitre_technique }}\` |
{% endfor %}

---

## 3. Detailed Technical Findings

{% for f in findings %}
### {{ loop.index }}. [{{ f.severity }}] {{ f.title }} (\`{{ f.rule_id }}\`)
- **Event ID:** \`{{ f.event_id }}\` · **Timestamp:** \`{{ f.event_time }}\`
- **Principal:** \`{{ f.principal }}\` · **Source IP:** \`{{ f.source_ip }}\`
- **Observation:** {{ f.summary }}
- **Recommended Action:** {{ f.recommended_action }}

{% endfor %}
`;

const HARDENING_TEMPLATE_J2 = `# Palisade AWS Hardening Audit Report

| Field | Value |
| :--- | :--- |
| **AWS Account ID** | \`{{ account_id }}\` |
| **Auditor** | {{ analyst }} |
| **Audit Date (UTC)** | {{ report_date_utc }} |
| **Baseline Standard** | CIS AWS Foundations Benchmark v3.0 |

---

## Hardening Control Checklist

{% for step in steps %}
### {{ step.number }}. {{ step.title }}

- **Status:** {{ step.status }}
- **CIS Control:** {{ step.cis_control }}
- **Why It Matters:** {{ step.why_it_matters }}
- **Decision Note:** {{ step.decision_note }}

{% endfor %}
`;

const DENY_PUBLIC_S3_JSON = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyDisablingS3PublicAccessBlock",
      "Effect": "Deny",
      "Action": [
        "s3:PutAccountPublicAccessBlock",
        "s3:DeleteAccountPublicAccessBlock",
        "s3:PutBucketPublicAccessBlock",
        "s3:DeletePublicAccessBlock"
      ],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:PrincipalArn": "arn:aws:iam::482910479312:role/PalisadeSecurityBreakglass"
        }
      }
    },
    {
      "Sid": "DenyPublicReadWriteACLs",
      "Effect": "Deny",
      "Action": [
        "s3:PutBucketAcl",
        "s3:PutObjectAcl"
      ],
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "s3:x-amz-acl": [
            "public-read",
            "public-read-write",
            "authenticated-read"
          ]
        }
      }
    },
    {
      "Sid": "EnforceTLSOnlyS3Transport",
      "Effect": "Deny",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::*",
        "arn:aws:s3:::*/*"
      ],
      "Condition": {
        "Bool": {
          "aws:SecureTransport": "false"
        }
      }
    }
  ]
}`;

const LEAST_PRIVILEGE_IAM_JSON = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowSecurityAuditReadOnlyWithMFA",
      "Effect": "Allow",
      "Action": [
        "iam:Get*",
        "iam:List*",
        "iam:GenerateCredentialReport",
        "cloudtrail:DescribeTrails",
        "cloudtrail:GetTrailStatus",
        "cloudtrail:LookupEvents",
        "s3:GetAccountPublicAccessBlock",
        "s3:GetBucketPublicAccessBlock",
        "s3:GetBucketPolicy",
        "s3:ListAllMyBuckets",
        "budgets:ViewBudget",
        "cloudwatch:DescribeAlarms"
      ],
      "Resource": "*",
      "Condition": {
        "Bool": {
          "aws:MultiFactorAuthPresent": "true"
        }
      }
    },
    {
      "Sid": "AllowSelfManagedMFAAndPassword",
      "Effect": "Allow",
      "Action": [
        "iam:CreateVirtualMFADevice",
        "iam:EnableMFADevice",
        "iam:ChangePassword",
        "iam:ListMFADevices"
      ],
      "Resource": [
        "arn:aws:iam::482910479312:user/\${aws:username}",
        "arn:aws:iam::482910479312:mfa/\${aws:username}"
      ]
    },
    {
      "Sid": "DenyAllActionsExceptSelfServiceWithoutMFA",
      "Effect": "Deny",
      "NotAction": [
        "iam:CreateVirtualMFADevice",
        "iam:EnableMFADevice",
        "iam:GetUser",
        "iam:ListMFADevices",
        "iam:ChangePassword",
        "sts:GetSessionToken"
      ],
      "Resource": "*",
      "Condition": {
        "BoolIfExists": {
          "aws:MultiFactorAuthPresent": "false"
        }
      }
    }
  ]
}`;

export function getRepositoryFiles(
  steps: HardeningStep[],
  statuses: Record<string, StepStatus>,
  notes: Record<string, string>,
  events: CloudTrailEvent[],
  analysis: LogAnalysisResult,
  incidentMeta: IncidentReportMeta
): RepoFileEntry[] {
  return [
    {
      path: 'palisade/README.md',
      name: 'README.md',
      folder: 'root',
      language: 'markdown',
      description: 'Project architecture, folder layout, Python quick-start, and detection rule table.',
      content: README_CONTENT,
    },
    {
      path: 'palisade/requirements.txt',
      name: 'requirements.txt',
      folder: 'root',
      language: 'text',
      description: 'Pinned Python runtime dependencies for Jinja2 report rendering and date parsing.',
      content: REQUIREMENTS_CONTENT,
    },
    {
      path: 'palisade/scripts/analyze_logs.py',
      name: 'analyze_logs.py',
      folder: 'scripts',
      language: 'python',
      description: 'Deterministic AWS CloudTrail log parser and 7-rule MITRE ATT&CK / CIS detection engine.',
      content: ANALYZE_LOGS_PY,
    },
    {
      path: 'palisade/scripts/generate_report.py',
      name: 'generate_report.py',
      folder: 'scripts',
      language: 'python',
      description: 'CLI report generator that renders structured analysis JSON through Jinja2 templates.',
      content: GENERATE_REPORT_PY,
    },
    {
      path: 'palisade/templates/incident_report.md.j2',
      name: 'incident_report.md.j2',
      folder: 'templates',
      language: 'jinja',
      description: 'Jinja2 Markdown template for formal security incident reports.',
      content: INCIDENT_TEMPLATE_J2,
    },
    {
      path: 'palisade/templates/hardening_audit.md.j2',
      name: 'hardening_audit.md.j2',
      folder: 'templates',
      language: 'jinja',
      description: 'Jinja2 Markdown template for AWS hardening audit verification checklists.',
      content: HARDENING_TEMPLATE_J2,
    },
    {
      path: 'palisade/policies/deny_public_s3.json',
      name: 'deny_public_s3.json',
      folder: 'policies',
      language: 'json',
      description: 'Explicit IAM/SCP Deny policy blocking public S3 buckets, public ACLs, and non-TLS access.',
      content: DENY_PUBLIC_S3_JSON,
    },
    {
      path: 'palisade/policies/least_privilege_iam.json',
      name: 'least_privilege_iam.json',
      folder: 'policies',
      language: 'json',
      description: 'Least-privilege IAM auditor policy enforcing mandatory aws:MultiFactorAuthPresent.',
      content: LEAST_PRIVILEGE_IAM_JSON,
    },
    {
      path: 'palisade/data/sample_cloudtrail_logs.json',
      name: 'sample_cloudtrail_logs.json',
      folder: 'data',
      language: 'json',
      description: `Active AWS CloudTrail JSON dataset (${events.length} management events).`,
      content: JSON.stringify({ Records: events }, null, 2),
      dynamic: true,
    },
    {
      path: 'palisade/docs/aws_hardening_guide.md',
      name: 'aws_hardening_guide.md',
      folder: 'docs',
      language: 'markdown',
      description: 'Complete 7-step AWS hardening guide synced live with your verification status & decision log.',
      content: buildHardeningGuideMarkdown(steps, statuses, notes, incidentMeta.accountId),
      dynamic: true,
    },
    {
      path: 'palisade/docs/incident_report_sample.md',
      name: 'incident_report_sample.md',
      folder: 'docs',
      language: 'markdown',
      description: 'Full formal security incident report synced live with your analyzed logs & metadata.',
      content: buildIncidentReportMarkdown(incidentMeta, analysis, steps, statuses),
      dynamic: true,
    },
  ];
}
