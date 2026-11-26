# Palisade

**AWS Cloud Hardening & Automated Incident Audit Toolkit**

Palisade is a defensive cloud security baseline and Python log-analysis toolkit designed to establish verifiable AWS account hardening controls and generate structured, audit-ready incident reports directly from AWS CloudTrail telemetry.

---

## Repository Structure

```text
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
```

---

## Hardening Baseline Covered

Palisade documents and validates seven foundational AWS defensive controls mapped to the **CIS AWS Foundations Benchmark v3.0**:

1. **Free-Tier AWS Account Provisioning & Contact Segregation** — Isolate billing, operations, and security contacts to prevent single-point administrative lockout.
2. **Root Account MFA Lock & Credential Elimination** — Bind FIDO2/hardware or TOTP MFA to the root user and delete root access keys.
3. **IAM Least Privilege & MFA Condition Enforcement** — Create dedicated IAM groups/roles with scoped permissions and explicit `aws:MultiFactorAuthPresent` enforcement.
4. **Multi-Region CloudTrail with Log File Validation** — Capture management events across all regions with SHA-256 digest validation and KMS encryption.
5. **CloudWatch & AWS Budgets Billing Alerts** — Detect unauthorized resource provisioning (e.g., cryptojacking) early via $1/$5/$10 threshold alarms.
6. **Public S3 Prevention Policy & Account-Level Block** — Enforce account-wide S3 Block Public Access plus explicit IAM `Deny` guardrails against public ACLs and bucket policies.
7. **Evidence & Decision Documentation** — Record before/after configurations, CLI verification outputs, and architectural trade-offs for external audit readiness.

---

## Quick Start

### 1. Install Python Dependencies

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Run CloudTrail Log Analysis

Analyze the included sample dataset (or point `--input` to your own CloudTrail JSON / JSONL export):

```bash
python3 scripts/analyze_logs.py \
  --input data/sample_cloudtrail_logs.json \
  --output output/analysis_findings.json
```

### 3. Generate the Incident Report

Render a formal Markdown incident report using the Jinja2 template:

```bash
python3 scripts/generate_report.py \
  --findings output/analysis_findings.json \
  --template templates/incident_report.md.j2 \
  --output output/incident_report.md \
  --incident-id INC-2026-0412 \
  --analyst "Cloud Security Audit Team"
```

---

## Detection Rules (`scripts/analyze_logs.py`)

| Rule ID | Detection Logic | Severity | MITRE ATT&CK |
| :--- | :--- | :--- | :--- |
| `PAL-001` | Root account interactive console login or API usage | Critical | T1078.004 |
| `PAL-002` | Console sign-in without Multi-Factor Authentication | High | T1078.004 |
| `PAL-003` | CloudTrail logging disabled or trail deleted (`StopLogging`, `DeleteTrail`) | Critical | T1562.008 |
| `PAL-004` | Public S3 bucket policy or ACL exposure (`PutBucketPolicy`, `PutBucketAcl`) | Critical | T1530 |
| `PAL-005` | IAM privilege escalation (`CreateAccessKey`, `AttachUserPolicy`, `PutUserPolicy`) | High | T1098.001 |
| `PAL-006` | Repeated `AccessDenied` / `Client.UnauthorizedOperation` reconnaissance | Medium | T1580 |
| `PAL-007` | High-cost compute provisioning anomaly (`RunInstances` GPU/large families) | High | T1496 |

---

## License

Apache-2.0 — Built for practical cloud security auditing and defensive engineering verification.
