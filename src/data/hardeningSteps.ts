import type { HardeningStep } from '../types/palisade';

export const HARDENING_STEPS: HardeningStep[] = [
  {
    id: 'step-1-account',
    number: '01',
    shortTitle: 'Free-Tier AWS Account',
    title: 'Create Free-Tier AWS Account & Segregate Contacts',
    cisControl: 'CIS 1.1 & 1.2',
    category: 'Account Foundation',
    riskSummary: 'Single-person email ownership creates account-takeover and lockout risk.',
    whyItMatters:
      'AWS routes Abuse notices, Trust & Safety escalations, and emergency billing notices to the root and alternate contacts. Binding a fresh Free-Tier account to a role-based security alias and segregating Security, Billing, and Operations contacts ensures incident notifications are never missed or trapped in an individual inbox.',
    attackPrevented:
      'Prevents silent account takeover notifications, missed AWS Abuse alerts during resource compromise, and administrative lockout during personnel turnover.',
    procedure: [
      'Register a new AWS Free-Tier account using a role-based security alias (e.g., aws-root-palisade@example.org) rather than a personal email address.',
      'Generate a unique 28-character random root passphrase and store it inside an enterprise password vault—never in plaintext notes or browser autofill.',
      'Navigate to Account Settings -> Alternate Contacts and populate separate Security, Billing, and Operations contacts.',
      'Restrict IAM user access to Billing information unless explicitly required via delegated IAM permissions.',
      'Enable AWS Free Tier usage alerts in Billing Preferences immediately upon account activation.',
    ],
    verificationCli: `aws account get-alternate-contact --alternate-contact-type SECURITY
aws account get-alternate-contact --alternate-contact-type BILLING
aws account get-alternate-contact --alternate-contact-type OPERATIONS`,
    verificationOutput: `{
  "AlternateContact": {
    "AlternateContactType": "SECURITY",
    "EmailAddress": "secops-alerts@palisade-audit.org",
    "Name": "Palisade Security Operations",
    "PhoneNumber": "+1-415-555-0194",
    "Title": "Cloud Security Lead"
  }
}`,
    defaultDecisionNote:
      'Provisioned isolated Free-Tier sandbox account (4829-1047-9312) under a dedicated alias. Segregated Security and Billing alternate contacts so AWS Abuse and spend anomalies route directly to the incident response mailbox.',
    snapshot: {
      consolePath: 'AWS Account Management / Account Settings / Alternate Contacts',
      serviceName: 'AWS Account Management',
      awsRegion: 'Global',
      beforeSummary: 'Default newly provisioned account with unconfigured alternate contacts and personal root email.',
      afterSummary: 'Hardened account ownership with role-based root email and dedicated Security, Billing, and Operations contacts.',
      beforeFields: [
        { label: 'Root Account Email', value: 'personal.dev@gmail.com', status: 'exposed', detail: 'Individual inbox, single point of failure' },
        { label: 'Security Alternate Contact', value: 'Not Configured', status: 'exposed', detail: 'AWS Abuse alerts default to root email only' },
        { label: 'Billing Alternate Contact', value: 'Not Configured', status: 'exposed', detail: 'No finance/ops visibility on spend spikes' },
        { label: 'Operations Alternate Contact', value: 'Not Configured', status: 'exposed' },
        { label: 'IAM Billing Console Access', value: 'Deactivated (Default)', status: 'neutral' },
      ],
      afterFields: [
        { label: 'Root Account Email', value: 'aws-root-palisade@palisade-audit.org', status: 'hardened', detail: 'Security-owned distribution group' },
        { label: 'Security Alternate Contact', value: 'secops-alerts@palisade-audit.org', status: 'hardened', detail: 'Monitored 24/7 incident queue' },
        { label: 'Billing Alternate Contact', value: 'cloud-finops@palisade-audit.org', status: 'hardened', detail: 'Budget anomaly escalation path' },
        { label: 'Operations Alternate Contact', value: 'cloud-ops@palisade-audit.org', status: 'hardened' },
        { label: 'Account Alias', value: 'palisade-sec-audit', status: 'hardened', detail: 'Standardized IAM sign-in URL enabled' },
      ],
    },
  },
  {
    id: 'step-2-root-mfa',
    number: '02',
    shortTitle: 'Lock Root with MFA',
    title: 'Lock Root Account with MFA & Eliminate Root Access Keys',
    cisControl: 'CIS 1.4, 1.5 & 1.6',
    category: 'Root Identity Protection',
    riskSummary: 'Compromised root credentials grant unrestricted control over billing, IAM, and account closure.',
    whyItMatters:
      'The AWS root user bypasses all IAM policies and Service Control Policies inside a standalone account. Binding a FIDO2 hardware key (plus backup TOTP authenticator) and ensuring zero programmatic root access keys exist completely neutralizes password-only root compromise—as demonstrated in event evt-pal-0007 of the audit dataset.',
    attackPrevented:
      'Blocks credential stuffing, brute-force console takeover (MITRE T1078.004), and permanent root API key exfiltration.',
    procedure: [
      'Sign in as Root one final time, navigate to IAM -> Security credentials -> Multi-factor authentication (MFA).',
      'Click "Assign MFA device" and enroll a FIDO2 hardware security key (e.g., YubiKey 5) as the primary root MFA device.',
      'Enroll a secondary TOTP authenticator stored offline in a secure break-glass vault for recovery resilience.',
      'Inspect the "Access keys" panel on the root Security Credentials page and confirm zero active or inactive root access keys exist.',
      'Sign out of the root account permanently; reserve root usage strictly for tasks AWS mandates (changing support plan or closing account).',
    ],
    verificationCli: `aws iam get-account-summary --query "SummaryMap.{AccountMFAEnabled:AccountMFAEnabled,AccountAccessKeysPresent:AccountAccessKeysPresent}"`,
    verificationOutput: `{
  "AccountMFAEnabled": 1,
  "AccountAccessKeysPresent": 0
}`,
    defaultDecisionNote:
      'Enrolled primary FIDO2 hardware key and verified zero root access keys via IAM account summary. Confirmed during log triage that an external brute-force attempt against root (91.240.118.172) failed authentication without MFA.',
    snapshot: {
      consolePath: 'IAM / My Security Credentials / Root User MFA & Access Keys',
      serviceName: 'AWS IAM (Root)',
      awsRegion: 'Global',
      beforeSummary: 'Root account relies on static password only with an active legacy programmatic access key.',
      afterSummary: 'Root account locked behind FIDO2 hardware MFA with zero programmatic access keys permitted.',
      beforeFields: [
        { label: 'Root MFA Status', value: 'Not Enabled', status: 'exposed', detail: 'Single-factor password sign-in permitted' },
        { label: 'Active MFA Devices', value: '0 devices assigned', status: 'exposed' },
        { label: 'Root Access Keys', value: '1 Active Key (AKIA...ROOT)', status: 'exposed', detail: 'Violates CIS 1.4 — full programmatic root access' },
        { label: 'Root Last Used', value: 'Daily Console Operations', status: 'exposed', detail: 'Routine administration performed as Root' },
      ],
      afterFields: [
        { label: 'Root MFA Status', value: 'Enabled (Hardware FIDO2 + Backup TOTP)', status: 'hardened', detail: 'CIS 1.5 & 1.6 compliant' },
        { label: 'Active MFA Devices', value: '2 devices (YubiKey-Primary, Breakglass-TOTP)', status: 'hardened' },
        { label: 'Root Access Keys', value: '0 Active Keys (Deleted)', status: 'hardened', detail: 'AccountAccessKeysPresent: 0 verified' },
        { label: 'Root Usage Policy', value: 'Locked / Break-Glass Only', status: 'hardened', detail: 'CloudWatch alarm fires on any Root event' },
      ],
    },
  },
  {
    id: 'step-3-iam-least-priv',
    number: '03',
    shortTitle: 'Least-Privilege IAM',
    title: 'Set Up IAM with Least Privilege & Mandatory MFA Conditions',
    cisControl: 'CIS 1.10, 1.15 & 1.16',
    category: 'Identity & Access Management',
    riskSummary: 'Broad policies and un-enforced MFA enable instant lateral privilege escalation.',
    whyItMatters:
      'Least privilege restricts each identity to the exact AWS API actions required for its job function. Pairing group-based permissions with an explicit Deny policy whenever aws:MultiFactorAuthPresent is false prevents stolen passwords or leaked developer keys from enumerating IAM or attaching AdministratorAccess.',
    attackPrevented:
      'Mitigates IAM persistence (CreateAccessKey), privilege escalation (AttachUserPolicy), and unauthenticated console pivot (MITRE T1098.001).',
    procedure: [
      'Configure a hardened IAM Account Password Policy: minimum 14 characters, mixed case, numbers, symbols, 90-day expiration, and reuse prevention (last 24).',
      'Create functional IAM Groups (Palisade-Auditors, Palisade-Operators) instead of attaching inline policies directly to individual IAM users.',
      'Attach policies/least_privilege_iam.json which grants scoped read/audit actions only when aws:MultiFactorAuthPresent evaluates to true.',
      'Include the explicit DenyAllActionsExceptSelfServiceWithoutMFA statement so new users can enroll MFA and change passwords, but cannot touch cloud resources until MFA is active.',
      'Audit and remove legacy contractor login profiles (e.g., dev-contractor-legacy) and rotate service credentials into short-lived IAM Roles.',
    ],
    verificationCli: `aws iam get-account-password-policy
aws iam list-attached-group-policies --group-name Palisade-Auditors`,
    verificationOutput: `{
  "PasswordPolicy": {
    "MinimumPasswordLength": 14,
    "RequireSymbols": true,
    "RequireNumbers": true,
    "RequireUppercaseCharacters": true,
    "RequireLowercaseCharacters": true,
    "MaxPasswordAge": 90,
    "PasswordReusePrevention": 24
  }
}`,
    policySnippetTitle: 'policies/least_privilege_iam.json',
    policySnippet: `{
  "Sid": "DenyAllActionsExceptSelfServiceWithoutMFA",
  "Effect": "Deny",
  "NotAction": [
    "iam:CreateVirtualMFADevice",
    "iam:EnableMFADevice",
    "iam:GetUser",
    "iam:ChangePassword",
    "sts:GetSessionToken"
  ],
  "Resource": "*",
  "Condition": {
    "BoolIfExists": { "aws:MultiFactorAuthPresent": "false" }
  }
}`,
    defaultDecisionNote:
      'Replaced ad-hoc user policies with group-scoped policies requiring MFA. The explicit Deny guardrail ensures no IAM human user can invoke administrative or audit APIs without an authenticated MFA session.',
    snapshot: {
      consolePath: 'IAM / User Groups / Palisade-Auditors & Password Policy',
      serviceName: 'AWS IAM',
      awsRegion: 'Global',
      beforeSummary: 'Direct AdministratorAccess attached to individual users, weak 8-char password policy, and optional MFA.',
      afterSummary: 'Group-based least-privilege permissions, 14-character hardened password policy, and hard IAM Deny without MFA.',
      beforeFields: [
        { label: 'Permission Model', value: 'Direct User Policy (AdministratorAccess)', status: 'exposed', detail: 'Violates CIS 1.15 & 1.16' },
        { label: 'IAM MFA Enforcement', value: 'Optional (No Condition Policy)', status: 'exposed', detail: 'dev-contractor-legacy logged in without MFA' },
        { label: 'Password Minimum Length', value: '8 characters (AWS Default)', status: 'exposed' },
        { label: 'Credential Rotation', value: 'No expiration enforced', status: 'exposed' },
      ],
      afterFields: [
        { label: 'Permission Model', value: 'IAM Group (Palisade-Auditors) Scoped Read', status: 'hardened', detail: 'Zero direct inline user policies' },
        { label: 'IAM MFA Enforcement', value: 'Mandatory Explicit Deny without MFA', status: 'hardened', detail: 'BoolIfExists: aws:MultiFactorAuthPresent' },
        { label: 'Password Minimum Length', value: '14 characters + full complexity', status: 'hardened', detail: '24-password history, 90-day rotation' },
        { label: 'Legacy Accounts', value: 'LoginProfile deleted & keys revoked', status: 'hardened' },
      ],
      beforeCodeLabel: 'Before: Over-permissive User Policy',
      beforeCode: `{
  "Effect": "Allow",
  "Action": "*",
  "Resource": "*"
}`,
      afterCodeLabel: 'After: Scoped Policy with MFA Guardrail',
      afterCode: `{
  "Effect": "Allow",
  "Action": ["iam:Get*", "iam:List*", "cloudtrail:LookupEvents"],
  "Resource": "*",
  "Condition": { "Bool": { "aws:MultiFactorAuthPresent": "true" } }
}`,
    },
  },
  {
    id: 'step-4-cloudtrail',
    number: '04',
    shortTitle: 'Enable CloudTrail',
    title: 'Enable Multi-Region CloudTrail with Log File Validation',
    cisControl: 'CIS 3.1, 3.2 & 3.4',
    category: 'Detection & Forensics',
    riskSummary: 'Without multi-region logging, attackers operate blindly in unused AWS regions.',
    whyItMatters:
      'AWS CloudTrail Event History only retains 90 days of single-region events and cannot be archived or tamper-checked. A dedicated multi-region trail writes every management API call globally into an encrypted S3 bucket with SHA-256 digest files, providing court-admissible forensic evidence and alerting on defense evasion.',
    attackPrevented:
      'Detects stealthy multi-region compute launches (e.g., eu-west-1 GPU cryptojacking) and stops/exposes audit trail tampering (MITRE T1562.008).',
    procedure: [
      'Open CloudTrail -> Trails -> Create trail and name it palisade-org-trail.',
      'Select "Apply trail to all regions" (Multi-region trail) and capture both Read and Write Management events.',
      'Store logs in a dedicated S3 bucket (palisade-cloudtrail-logs-482910479312) with S3 Block Public Access, Bucket Versioning, and SSE-KMS encryption enabled.',
      'Enable "Log file validation" so AWS signs hourly SHA-256 digest files to prove logs have not been altered or deleted.',
      'Attach an explicit IAM Deny policy preventing non-breakglass principals from executing cloudtrail:StopLogging or cloudtrail:DeleteTrail.',
    ],
    verificationCli: `aws cloudtrail describe-trails --trail-name-list palisade-org-trail
aws cloudtrail get-trail-status --name palisade-org-trail`,
    verificationOutput: `{
  "Name": "palisade-org-trail",
  "IsMultiRegionTrail": true,
  "LogFileValidationEnabled": true,
  "KmsKeyId": "arn:aws:kms:us-east-1:482910479312:key/8f2a...9c10",
  "IsLogging": true
}`,
    defaultDecisionNote:
      'Configured multi-region management logging with SHA-256 digest validation and KMS encryption. Verified protection worked under attack when ci-deploy-bot received AccessDenied on cloudtrail:StopLogging (evt-pal-0008).',
    snapshot: {
      consolePath: 'CloudTrail / Trails / palisade-org-trail',
      serviceName: 'AWS CloudTrail',
      awsRegion: 'All Regions (Multi-Region)',
      beforeSummary: 'Only default 90-day Event History active; no S3 archival, no multi-region trail, and no integrity validation.',
      afterSummary: 'Multi-region trail active across all AWS regions with SSE-KMS encryption, SHA-256 log validation, and anti-tamper policy.',
      beforeFields: [
        { label: 'Active Trails', value: '0 Trails Configured', status: 'exposed', detail: 'Only transient 90-day console history' },
        { label: 'Multi-Region Coverage', value: 'Disabled', status: 'exposed', detail: 'eu-west-1 / ap-southeast-1 activity invisible' },
        { label: 'Log File Integrity Validation', value: 'Disabled', status: 'exposed', detail: 'No tamper detection hashes' },
        { label: 'Log Encryption', value: 'None', status: 'exposed' },
      ],
      afterFields: [
        { label: 'Active Trail', value: 'palisade-org-trail (Logging: Active)', status: 'hardened', detail: 'CIS 3.1 compliant' },
        { label: 'Multi-Region Coverage', value: 'Enabled (All Regions + Global IAM/STS)', status: 'hardened' },
        { label: 'Log File Integrity Validation', value: 'Enabled (SHA-256 Digest Signing)', status: 'hardened', detail: 'CIS 3.2 compliant' },
        { label: 'Log Encryption & Protection', value: 'SSE-KMS + StopLogging Explicit Deny', status: 'hardened', detail: 'Blocked evt-pal-0008 tampering attempt' },
      ],
    },
  },
  {
    id: 'step-5-billing-alerts',
    number: '05',
    shortTitle: 'Configure Billing Alerts',
    title: 'Configure AWS Budgets & CloudWatch Billing Alerts',
    cisControl: 'Financial & Cryptojacking Guardrail',
    category: 'Anomaly Detection',
    riskSummary: 'Unauthorized GPU instances can rack up thousands of dollars within hours on a Free-Tier account.',
    whyItMatters:
      'Financial telemetry is one of the highest-signal security alarms in cloud environments. In incident INC-2026-0412, an attacker launched two p4d.24xlarge instances (~$65/hour); the $5.00 billing alarm provided immediate out-of-band detection, allowing termination within 9 minutes.',
    attackPrevented:
      'Limits financial damage from resource hijacking / cryptojacking (MITRE T1496) and runaway automation scripts.',
    procedure: [
      'Open AWS Billing and Cost Management -> Billing Preferences -> Alert Preferences and enable "Receive AWS Free Tier alerts" and "Receive CloudWatch billing alerts".',
      'In AWS Budgets, create a Monthly Cost Budget named Palisade-FreeTier-Guardrail with a $10.00 limit.',
      'Configure three notification thresholds routed to SNS/email: 50% Actual ($5.00), 80% Forecasted ($8.00), and 100% Actual ($10.00).',
      'Switch to the us-east-1 (N. Virginia) region in CloudWatch and create an EstimatedCharges metric alarm triggering at >= $5.00 USD.',
      'Confirm the SNS subscription email immediately so alert delivery is verified end-to-end.',
    ],
    verificationCli: `aws cloudwatch describe-alarms \\
  --region us-east-1 \\
  --alarm-names "Palisade-Billing-Threshold-5USD"`,
    verificationOutput: `{
  "MetricAlarms": [
    {
      "AlarmName": "Palisade-Billing-Threshold-5USD",
      "MetricName": "EstimatedCharges",
      "Namespace": "AWS/Billing",
      "Threshold": 5.0,
      "ComparisonOperator": "GreaterThanOrEqualToThreshold",
      "StateValue": "OK"
    }
  ]
}`,
    defaultDecisionNote:
      'Set a low $5.00 actual-spend CloudWatch alarm in us-east-1 plus a $10.00 AWS Budget with 50%/80%/100% triggers. Directly proved its value during the audit incident by surfacing unauthorized p4d.24xlarge usage within minutes.',
    snapshot: {
      consolePath: 'Billing & Cost Management / Budgets & CloudWatch (us-east-1)',
      serviceName: 'AWS Budgets & CloudWatch',
      awsRegion: 'us-east-1 (Billing Metric Region)',
      beforeSummary: 'Zero billing alarms or budgets configured; unlimited spend exposure if credentials leak.',
      afterSummary: 'Free-Tier alerts, $10 monthly budget (50%/80%/100%), and $5 CloudWatch EstimatedCharges SNS alarm active.',
      beforeFields: [
        { label: 'CloudWatch Billing Alerts', value: 'Disabled', status: 'exposed', detail: 'EstimatedCharges metric not published' },
        { label: 'AWS Monthly Budgets', value: '0 Budgets Configured', status: 'exposed', detail: 'No forecast or actual spend cap' },
        { label: 'Free Tier Usage Alerts', value: 'Unconfigured', status: 'exposed' },
        { label: 'SNS Escalation Topic', value: 'None', status: 'exposed' },
      ],
      afterFields: [
        { label: 'CloudWatch Billing Alarm', value: 'Palisade-Billing-Threshold-5USD (Active)', status: 'hardened', detail: 'Triggers >= $5.00 USD in us-east-1' },
        { label: 'AWS Monthly Budget', value: '$10.00 Cap (50% Actual / 80% Forecast)', status: 'hardened' },
        { label: 'Free Tier Usage Alerts', value: 'Enabled -> cloud-finops@palisade-audit.org', status: 'hardened' },
        { label: 'SNS Escalation Topic', value: 'arn:aws:sns:us-east-1:...:PalisadeBillingAlerts', status: 'hardened', detail: 'Subscription confirmed' },
      ],
    },
  },
  {
    id: 'step-6-s3-public-block',
    number: '06',
    shortTitle: 'Prevent Public S3 Buckets',
    title: 'Enforce Account-Wide S3 Public Access Block & Deny Policy',
    cisControl: 'CIS 2.1.4 & 2.1.1',
    category: 'Data Protection',
    riskSummary: 'A single misconfigured bucket policy or ACL exposes sensitive audit logs and customer data to the public internet.',
    whyItMatters:
      'Enabling S3 Block Public Access at the AWS Account level overrides every current and future bucket policy or ACL. Layering an explicit IAM Deny policy (policies/deny_public_s3.json) prevents compromised principals from disabling the account-level block or forcing plaintext HTTP access.',
    attackPrevented:
      'Blocks public cloud storage data exfiltration (MITRE T1530), unauthorized PutBucketPolicy("*"), and cleartext S3 transit interception.',
    procedure: [
      'Navigate to Amazon S3 -> Block Public Access settings for this account -> Edit.',
      'Check "Block all public access" so all four flags (BlockPublicAcls, IgnorePublicAcls, BlockPublicPolicy, RestrictPublicBuckets) are set to true.',
      'Create and attach IAM guardrail policy policies/deny_public_s3.json to all operational groups and service roles.',
      'Verify that the policy explicitly denies s3:DeleteAccountPublicAccessBlock, public-read/public-read-write ACLs, and non-TLS requests (aws:SecureTransport: false).',
      'Test enforcement with a simulated public PutBucketPolicy call and confirm AWS returns AccessDenied.',
    ],
    verificationCli: `aws s3control get-public-access-block --account-id 482910479312`,
    verificationOutput: `{
  "PublicAccessBlockConfiguration": {
    "BlockPublicAcls": true,
    "IgnorePublicAcls": true,
    "BlockPublicPolicy": true,
    "RestrictPublicBuckets": true
  }
}`,
    policySnippetTitle: 'policies/deny_public_s3.json',
    policySnippet: `{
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
}`,
    defaultDecisionNote:
      'Combined account-level S3 Block Public Access with an explicit IAM Deny policy (policies/deny_public_s3.json) and TLS-only enforcement. Successfully blocked both evt-pal-0010 (DeleteAccountPublicAccessBlock) and evt-pal-0011 (public PutBucketPolicy).',
    snapshot: {
      consolePath: 'Amazon S3 / Block Public Access Settings for This Account',
      serviceName: 'Amazon S3',
      awsRegion: 'Account-Wide (All Regions)',
      beforeSummary: 'Account-level public access block disabled; any IAM user with s3:PutBucketPolicy can expose buckets globally.',
      afterSummary: 'All four account-level Block Public Access flags active + explicit IAM Deny preventing removal or public ACLs.',
      beforeFields: [
        { label: 'BlockPublicAcls', value: 'Off (False)', status: 'exposed', detail: 'Public ACLs can be uploaded on new objects' },
        { label: 'IgnorePublicAcls', value: 'Off (False)', status: 'exposed' },
        { label: 'BlockPublicPolicy', value: 'Off (False)', status: 'exposed', detail: 'Principal: "*" bucket policies permitted' },
        { label: 'RestrictPublicBuckets', value: 'Off (False)', status: 'exposed' },
        { label: 'IAM Anti-Tamper Guardrail', value: 'Not Attached', status: 'exposed' },
      ],
      afterFields: [
        { label: 'BlockPublicAcls', value: 'On (True)', status: 'hardened', detail: 'CIS 2.1.4 enforced account-wide' },
        { label: 'IgnorePublicAcls', value: 'On (True)', status: 'hardened' },
        { label: 'BlockPublicPolicy', value: 'On (True)', status: 'hardened', detail: 'Blocked evt-pal-0011 public policy attempt' },
        { label: 'RestrictPublicBuckets', value: 'On (True)', status: 'hardened' },
        { label: 'IAM Guardrail & TLS', value: 'policies/deny_public_s3.json Active', status: 'hardened', detail: 'Denies DeleteAccountPublicAccessBlock & HTTP' },
      ],
      beforeCodeLabel: 'Before: Attempted Public Bucket Exposure',
      beforeCode: `{
  "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::palisade-audit-archive-prod/*"
}`,
      afterCodeLabel: 'After: Explicit Deny Guardrail Active',
      afterCode: `An error occurred (AccessDenied) when calling PutBucketPolicy:
Explicit deny in policies/deny_public_s3.json & Block Public Access.`,
    },
  },
  {
    id: 'step-7-documentation',
    number: '07',
    shortTitle: 'Document Every Decision',
    title: 'Document Every Step, Evidence Snapshot & Decision Rationale',
    cisControl: 'Audit Governance & Repeatability',
    category: 'Evidence & Reporting',
    riskSummary: 'Undocumented configurations drift over time and cannot pass external security assessments.',
    whyItMatters:
      'Practical cloud security requires more than clicking checkboxes in the console—it demands reproducible policies in Git, CLI verification artifacts, before/after configuration captures, and transparent engineering trade-offs. Bundling everything inside Project Palisade proves hands-on mastery.',
    attackPrevented:
      'Eliminates configuration drift, undocumented shadow exceptions, and audit evidence gaps during incident response.',
    procedure: [
      'Version-control all IAM/S3 JSON policy artifacts under palisade/policies/ alongside the Python CloudTrail analyzer.',
      'Capture CLI verification outputs and before/after configuration states for every hardened control.',
      'Record architectural decisions (e.g., break-glass role exception, $5 billing threshold rationale, multi-region CloudTrail retention) in the decision log.',
      'Run python3 scripts/analyze_logs.py and python3 scripts/generate_report.py to verify automated log triage and incident report generation.',
      'Export the complete Palisade repository bundle for peer review or security audit submission.',
    ],
    verificationCli: `python3 scripts/analyze_logs.py -i data/sample_cloudtrail_logs.json -o output/findings.json
python3 scripts/generate_report.py -f output/findings.json -o output/incident_report.md`,
    verificationOutput: `Palisade Analysis Complete: 20 events inspected.
Findings: 15 total (Critical: 5, High: 5, Medium: 5)
Structured output written to: output/findings.json
Palisade report generated successfully: output/incident_report.md`,
    defaultDecisionNote:
      'Consolidated all 7 hardening guides, JSON policies, 20-event CloudTrail dataset, Python analyzer, Jinja2 report templates, and full incident report into a single reproducible Git repository (Palisade).',
    snapshot: {
      consolePath: 'Palisade Repository / Audit Evidence & Reproducibility Package',
      serviceName: 'Audit Governance',
      awsRegion: 'Version Controlled (Git)',
      beforeSummary: 'Ad-hoc console clicks with no policy files, no automated log parser, and no written incident report.',
      afterSummary: 'Structured repository with README, Python log analyzer, Jinja2 templates, IAM JSON policies, and formal incident report.',
      beforeFields: [
        { label: 'Hardening Documentation', value: 'Scattered notes / undocumented', status: 'exposed' },
        { label: 'Policy-as-Code Artifacts', value: 'Console-only edits', status: 'exposed', detail: 'No peer review or diff history' },
        { label: 'Log Analysis Workflow', value: 'Manual console browsing', status: 'exposed', detail: 'Slow triage, high false-negative risk' },
        { label: 'Incident Report Template', value: 'Missing', status: 'exposed' },
      ],
      afterFields: [
        { label: 'Hardening Documentation', value: 'docs/aws_hardening_guide.md (7 Controls)', status: 'hardened', detail: 'Includes CIS mapping & before/after diffs' },
        { label: 'Policy-as-Code Artifacts', value: 'policies/deny_public_s3.json & least_privilege_iam.json', status: 'hardened' },
        { label: 'Automated Log Analysis', value: 'scripts/analyze_logs.py (7 Detection Rules)', status: 'hardened', detail: 'MITRE ATT&CK correlated JSON output' },
        { label: 'Incident Report Engine', value: 'scripts/generate_report.py + Jinja2 Templates', status: 'hardened', detail: 'Reproducible Markdown audit reports' },
      ],
    },
  },
];
