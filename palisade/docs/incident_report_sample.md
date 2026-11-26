# Security Incident Report — INC-2026-0412

| Field | Value |
| :--- | :--- |
| **Project** | Palisade Cloud Security Audit |
| **Incident ID** | INC-2026-0412 |
| **AWS Account ID** | `4829-1047-9312` |
| **Severity** | Critical (Contained) |
| **Lead Analyst** | Cloud Security Audit Team |
| **Telemetry Window** | `2026-04-12T08:02:14Z` to `2026-04-12T09:46:12Z` |

---

## 1. Executive Summary

On April 12, 2026, automated CloudTrail analysis (`scripts/analyze_logs.py`) and the Palisade $5.00 AWS Billing Alert detected a coordinated multi-stage intrusion originating from Tor exit node `185.220.101.44` and brute-force source `91.240.118.172`. A legacy contractor IAM account (`dev-contractor-legacy`) without MFA was compromised, used to mint a persistent access key for `ci-deploy-bot`, and escalated to `AdministratorAccess`.

Crucially, **Palisade's preventative controls blocked both data exfiltration and log tampering**: `StopLogging` on `palisade-org-trail` was denied, and both `DeleteAccountPublicAccessBlock` and public `PutBucketPolicy` against `palisade-audit-archive-prod` failed with `AccessDenied`. A single unauthorized GPU instance (`p4d.24xlarge`) launched in `us-east-1` triggered the $5.00 billing alarm and was terminated within 9 minutes.

---

## 2. Root Cause Analysis

1. **Legacy Non-MFA IAM Principal:** `dev-contractor-legacy` retained a console login profile without enforced MFA enrollment, permitting password-only authentication from `185.220.101.44`.
2. **Over-Scoped IAM Credential Creation:** The legacy account held residual `iam:CreateAccessKey` privileges against service user `ci-deploy-bot`, enabling lateral persistence and subsequent `AdministratorAccess` attachment.

---

## 3. Containment & Eradication Timeline

- `09:36:11Z` — `sec-auditor` acknowledged `Palisade-Billing-Threshold-5USD` CloudWatch alarm.
- `09:38:20Z` — Terminated unauthorized EC2 GPU instance `i-0f91a2e4b7c3d8e12`.
- `09:39:05Z` — Deactivated compromised access key `AKIAIOSFODNN7EXAMPLE` on `ci-deploy-bot`.
- `09:39:42Z` — Detached `AdministratorAccess` from `ci-deploy-bot`.
- `09:41:15Z` — Deleted console login profile for `dev-contractor-legacy`.
- `09:44:30Z` — Re-verified Account-Level S3 Block Public Access across all four flags.
- `09:46:12Z` — Verified `palisade-org-trail` continuous logging status (`isLogging: true`).
