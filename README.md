# Palisade

**AWS Cloud Hardening & Automated Incident Audit Toolkit**

Palisade is a defensive cloud security project in two parts:

1. **A Python toolkit** ([`palisade/`](palisade/)) that documents an AWS account hardening baseline, detects suspicious activity in AWS CloudTrail logs, and renders audit-ready incident and hardening reports.
2. **An interactive web workbench** (`src/`) that presents the hardening guide, the log analysis, the incident report, and the toolkit's files in a browser.

Everything runs against a bundled 20-event sample CloudTrail dataset. No AWS credentials, API keys, or cloud resources are required.

---

## Dashboard Preview

**Live preview:** https://irsoctierdt.github.io/Palisade/

The workbench runs entirely in the browser against the bundled sample dataset.

![Command dashboard](docs/preview/dashboard.png)

![Log analysis lab](docs/preview/log-analysis.png)

![AWS hardening guide](docs/preview/hardening.png)

The preview is built and published by [`.github/workflows/pages.yml`](.github/workflows/pages.yml) (`npm run build`).

---

## Repository Layout

```text
.
├── README.md                  # This file
├── palisade/                  # Python toolkit (see palisade/README.md)
│   ├── scripts/
│   │   ├── analyze_logs.py    # CloudTrail detection & triage engine
│   │   └── generate_report.py # Jinja2 report renderer
│   ├── templates/             # Incident report and hardening audit templates
│   ├── policies/              # Public-S3 deny policy, least-privilege IAM policy
│   ├── data/                  # Sample CloudTrail dataset (20 events)
│   ├── docs/                  # Hardening guide and sample incident report
│   └── requirements.txt
├── src/                       # React + TypeScript workbench
│   ├── components/            # Dashboard, hardening, log analysis, report, repo views
│   ├── data/                  # Hardening steps, sample logs, embedded toolkit files
│   ├── types/
│   └── utils/                 # Client-side ZIP export
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Part 1: Python Toolkit

Full documentation: [`palisade/README.md`](palisade/README.md).

### Requirements

- Python 3
- Dependencies in [`palisade/requirements.txt`](palisade/requirements.txt)

### Quick Start

Run these commands from the `palisade/` directory:

```bash
cd palisade
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# 1. Analyze the sample CloudTrail dataset
python3 scripts/analyze_logs.py \
  --input data/sample_cloudtrail_logs.json \
  --output output/analysis_findings.json

# 2. Render the incident report
python3 scripts/generate_report.py \
  --findings output/analysis_findings.json \
  --template templates/incident_report.md.j2 \
  --output output/incident_report.md \
  --incident-id INC-2026-0412 \
  --analyst "Cloud Security Audit Team"
```

### Detection Rules

| Rule ID | Detection | Severity | MITRE ATT&CK |
| :--- | :--- | :--- | :--- |
| `PAL-001` | Root account console login or API usage | Critical | T1078.004 |
| `PAL-002` | Console sign-in without MFA | High | T1078.004 |
| `PAL-003` | CloudTrail logging disabled or trail deleted | Critical | T1562.008 |
| `PAL-004` | Public S3 bucket policy or ACL exposure | Critical | T1530 |
| `PAL-005` | IAM privilege escalation | High | T1098.001 |
| `PAL-006` | Repeated `AccessDenied` reconnaissance | Medium | T1580 |
| `PAL-007` | High-cost compute provisioning anomaly | High | T1496 |

### Hardening Baseline

Seven controls mapped to the **CIS AWS Foundations Benchmark v3.0**, documented step by step in [`palisade/docs/aws_hardening_guide.md`](palisade/docs/aws_hardening_guide.md):

1. Account provisioning with segregated billing, operations, and security contacts
2. Root account MFA and removal of root access keys
3. IAM least privilege with MFA condition enforcement
4. Multi-region CloudTrail with log file validation
5. CloudWatch and AWS Budgets billing alerts
6. Account-level S3 Block Public Access plus explicit IAM deny guardrails
7. Evidence and decision documentation

---

## Part 2: Web Workbench

### Requirements

- Node.js and npm

### Run Locally

```bash
npm install
npm run dev
```

The workbench starts on http://localhost:3000.

### Other Commands

```bash
npm run lint      # TypeScript type check
npm run build     # Production build to dist/
npm run preview   # Serve the production build
```

### Views

| View | Purpose |
| :--- | :--- |
| Command Dashboard | Summary of hardening status and detections |
| AWS Hardening | The seven-step hardening guide |
| Log Analysis Lab | CloudTrail events evaluated against rules `PAL-001` to `PAL-007` |
| Incident Report | Formal incident report built from the findings |
| Repo & Scripts | Browse the toolkit files and download them as a ZIP |

### Stack

React 19, TypeScript, Vite, Tailwind CSS.

---

## Testing

Unit tests use [pytest](https://docs.pytest.org) and live in `palisade/tests/`. Settings are in `pytest.ini`.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r palisade/requirements.txt
python3 -m pytest
```

`palisade/tests/test_analyze_logs.py` covers the detection rules, the CloudTrail loader, the sample-dataset summary, and the analyze-then-render pipeline. Run pytest from the repository root.

### Run/debug configurations

| IDE | Location | Configurations |
|---|---|---|
| VS Code / Cursor | `.vscode/launch.json` | Dev server, Open dashboard in Chrome, Tests (pytest), Analyze sample CloudTrail logs, Generate incident report |
| PyCharm / WebStorm | `.run/*.run.xml` | Dev server, Tests (pytest), Analyze sample logs, Generate incident report |

---

## Configuration

No environment variables are required. See [`.env.example`](.env.example).

---

## Scope and Limitations

- The dataset is a synthetic sample built for demonstration; it is not telemetry from a production account.
- The workbench evaluates the sample data in the browser. It does not connect to AWS.
- The IAM and S3 policies in `palisade/policies/` are reference examples. Review and adapt them before applying them to a real account.
