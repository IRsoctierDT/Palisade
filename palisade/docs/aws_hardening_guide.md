# Project Palisade — AWS Cloud Hardening Guide

**Target Standard:** CIS AWS Foundations Benchmark v3.0  
**Scope:** AWS Free-Tier Account Baseline Hardening (`Account ID: 4829-1047-9312`)

---

## Step 1: Create Free-Tier AWS Account & Segregate Contacts
- **Control Reference:** CIS 1.1 / 1.2
- **Implementation:** Provision a dedicated AWS Free-Tier account using a security-owned distribution alias (`aws-root-palisade@example.org`) rather than a personal inbox. Configure separate Alternate Contacts for Billing, Operations, and Security immediately after signup.
- **Why It Matters:** Prevents account lockouts when personnel change and routes AWS Abuse, Billing, and GuardDuty alerts to dedicated responders rather than burying them in a single inbox.
- **Decision Note:** Chose a dedicated security distribution list with 28-character generated root passphrase stored in an enterprise vault; disabled IAM user billing console access until explicitly delegated.

## Step 2: Lock Root Account with MFA & Eliminate Root Access Keys
- **Control Reference:** CIS 1.4 / 1.5 / 1.6
- **Implementation:** Bind a FIDO2 hardware security key (primary) plus a backup TOTP authenticator to the root account. Inspect Security Credentials and confirm zero active root access keys exist.
- **Why It Matters:** The AWS root user possesses unrestricted authority across IAM, billing, and account closure. Hardware MFA neutralizes credential-stuffing and phishing attempts against root.
- **Decision Note:** Verified `AccountMFAEnabled: 1` and `AccountAccessKeysPresent: 0` via `aws iam get-account-summary`.

## Step 3: Set Up IAM with Least Privilege & Mandatory MFA
- **Control Reference:** CIS 1.10 / 1.15 / 1.16
- **Implementation:** Create functional IAM groups (`Palisade-Auditors`, `Palisade-Admins`), attach scoped policies (`policies/least_privilege_iam.json`), enforce a 14+ character IAM password policy with rotation, and apply an explicit `Deny` when `aws:MultiFactorAuthPresent` is `false`.
- **Why It Matters:** Limits blast radius if a developer or CI/CD credential leaks; prevents lateral privilege escalation (`CreateAccessKey`, `AttachUserPolicy`) without MFA re-authentication.
- **Decision Note:** Eliminated direct user policy attachments in favor of group-based permissions and short-lived STS sessions.

## Step 4: Enable Multi-Region CloudTrail with Log File Validation
- **Control Reference:** CIS 3.1 / 3.2 / 3.4
- **Implementation:** Create a multi-region trail (`palisade-org-trail`) logging all management events (Read + Write) across every AWS region into a versioned, KMS-encrypted S3 bucket with SHA-256 log file validation enabled.
- **Why It Matters:** Provides an immutable forensic audit trail of every API call. Log file validation mathematically detects post-compromise tampering (`StopLogging` or log deletion attempts).
- **Decision Note:** Enabled CloudWatch Logs delivery for real-time metric filters on Root login, `StopLogging`, and `PutBucketPolicy`.

## Step 5: Configure Billing Alerts & AWS Budgets
- **Control Reference:** Operational Financial Guardrail
- **Implementation:** Enable "Receive Billing Alerts" in Billing Preferences, create an AWS Budget at $10.00/month with SNS email notifications at 50% ($5) actual and 80% ($8) forecasted spend, plus a CloudWatch `EstimatedCharges` alarm in `us-east-1`.
- **Why It Matters:** Cloud cryptojacking (e.g., unauthorized `p4d.24xlarge` or `g5.12xlarge` launches) spikes spend within minutes. Billing alarms act as an out-of-band intrusion detection signal even if security tooling is bypassed.
- **Decision Note:** Set $5.00 actual spend trigger so any accidental or malicious non-Free-Tier resource triggers an immediate alert within the first billing metric cycle.

## Step 6: Create Policy Preventing Public S3 Buckets
- **Control Reference:** CIS 2.1.4
- **Implementation:** Enable all four Account-Level S3 Block Public Access flags (`BlockPublicAcls`, `IgnorePublicAcls`, `BlockPublicPolicy`, `RestrictPublicBuckets`) and attach `policies/deny_public_s3.json` to prevent principals from disabling the guardrail or applying `public-read` ACLs.
- **Why It Matters:** Misconfigured public S3 buckets remain the #1 root cause of cloud data breaches. Combining account-level Block Public Access with an explicit IAM `Deny` guarantees defense-in-depth.
- **Decision Note:** Allowed an explicit exception only for `PalisadeSecurityBreakglass` role while enforcing TLS-only transport (`aws:SecureTransport: false` denied).

## Step 7: Document Every Step, Configuration Diff & Decision
- **Control Reference:** Audit Readiness & Evidence Governance
- **Implementation:** Archive CLI verification snapshots, IAM JSON policies, before/after console configurations, and architectural decision rationales inside version-controlled `palisade/docs/`.
- **Why It Matters:** Security controls without verifiable evidence fail compliance audits and degrade over time. Clear decision logs demonstrate practical mastery rather than blind checklist execution.
