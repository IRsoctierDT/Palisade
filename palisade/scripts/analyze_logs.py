#!/usr/bin/env python3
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
    severity: str  # Critical | High | Medium | Low | Info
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
    """Load CloudTrail events from standard JSON ({'Records': [...]}) or JSONL."""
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
        try:
            records.append(json.loads(stripped))
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON on line {line_num}: {exc}") from exc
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
    """Run all Palisade deterministic detection rules against a single event."""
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

    # PAL-001: Root Account Activity
    if identity_type == "Root":
        findings.append(
            SecurityFinding(
                rule_id="PAL-001",
                title="AWS Root Account Activity Detected",
                severity="Critical",
                mitre_technique="T1078.004",
                cis_control="CIS 1.7",
                event_id=event_id,
                event_time=event_time,
                event_source=event_source,
                event_name=event_name,
                principal=principal,
                source_ip=source_ip,
                aws_region=aws_region,
                summary=(
                    f"Root identity executed '{event_name}' from {source_ip}. "
                    "Routine operations must never use root credentials."
                ),
                recommended_action=(
                    "Verify hardware MFA binding on root, revoke active root sessions, "
                    "delete any root access keys, and migrate task to a least-privilege IAM role."
                ),
                raw_event=event,
            )
        )

    # PAL-002: Console Sign-In Without MFA
    if event_name == "ConsoleLogin" and additional.get("MFAUsed") == "No":
        login_status = (event.get("responseElements") or {}).get("ConsoleLogin", "Unknown")
        findings.append(
            SecurityFinding(
                rule_id="PAL-002",
                title="AWS Console Login Without MFA",
                severity="Critical" if identity_type == "Root" else "High",
                mitre_technique="T1078.004",
                cis_control="CIS 1.10",
                event_id=event_id,
                event_time=event_time,
                event_source=event_source,
                event_name=event_name,
                principal=principal,
                source_ip=source_ip,
                aws_region=aws_region,
                summary=(
                    f"Console sign-in ({login_status}) for {principal} occurred without MFA "
                    f"from {source_ip}."
                ),
                recommended_action=(
                    "Enforce IAM policy condition 'aws:MultiFactorAuthPresent: true' and "
                    "require immediate MFA enrollment before re-enabling console access."
                ),
                raw_event=event,
            )
        )

    # PAL-003: CloudTrail Defense Evasion / Tampering
    if event_name in {"StopLogging", "DeleteTrail", "UpdateTrail", "PutEventSelectors"}:
        if event_name in {"StopLogging", "DeleteTrail"}:
            findings.append(
                SecurityFinding(
                    rule_id="PAL-003",
                    title="CloudTrail Logging Tampering Attempt",
                    severity="Critical",
                    mitre_technique="T1562.008",
                    cis_control="CIS 3.1",
                    event_id=event_id,
                    event_time=event_time,
                    event_source=event_source,
                    event_name=event_name,
                    principal=principal,
                    source_ip=source_ip,
                    aws_region=aws_region,
                    summary=(
                        f"Principal {principal} invoked '{event_name}' on trail "
                        f"'{req_params.get('name', 'unspecified')}'."
                    ),
                    recommended_action=(
                        "Re-enable multi-region CloudTrail immediately via 'aws cloudtrail start-logging', "
                        "enable log file validation, and restrict CloudTrail modification via IAM/SCP."
                    ),
                    raw_event=event,
                )
            )

    # PAL-004: Public S3 Exposure Risk
    if event_name in {"PutBucketPolicy", "PutBucketAcl", "DeleteAccountPublicAccessBlock", "DeletePublicAccessBlock"}:
        policy_blob = json.dumps(req_params)
        is_public_attempt = (
            '"Principal":"*"' in policy_blob.replace(" ", "")
            or "AllUsers" in policy_blob
            or "public-read" in policy_blob
            or event_name in {"DeleteAccountPublicAccessBlock", "DeletePublicAccessBlock"}
        )
        if is_public_attempt:
            bucket = req_params.get("bucketName", "account-level")
            findings.append(
                SecurityFinding(
                    rule_id="PAL-004",
                    title="Public S3 Bucket Exposure Attempt",
                    severity="Critical",
                    mitre_technique="T1530",
                    cis_control="CIS 2.1.4",
                    event_id=event_id,
                    event_time=event_time,
                    event_source=event_source,
                    event_name=event_name,
                    principal=principal,
                    source_ip=source_ip,
                    aws_region=aws_region,
                    summary=(
                        f"Principal {principal} attempted '{event_name}' exposing S3 resource "
                        f"'{bucket}' publicly (errorCode: {error_code or 'None'})."
                    ),
                    recommended_action=(
                        "Apply Account-Level S3 Block Public Access (all 4 flags enabled) and attach "
                        "policies/deny_public_s3.json to prevent public bucket policies or ACLs."
                    ),
                    raw_event=event,
                )
            )

    # PAL-005: IAM Persistence & Privilege Escalation
    if event_name in {"CreateAccessKey", "AttachUserPolicy", "PutUserPolicy", "CreateLoginProfile", "AddUserToGroup"}:
        target_user = req_params.get("userName", "unspecified")
        policy_arn = req_params.get("policyArn", "")
        is_admin = "AdministratorAccess" in policy_arn or event_name == "CreateAccessKey"
        findings.append(
            SecurityFinding(
                rule_id="PAL-005",
                title="IAM Credential Creation or Privilege Escalation",
                severity="High" if is_admin else "Medium",
                mitre_technique="T1098.001",
                cis_control="CIS 1.16",
                event_id=event_id,
                event_time=event_time,
                event_source=event_source,
                event_name=event_name,
                principal=principal,
                source_ip=source_ip,
                aws_region=aws_region,
                summary=(
                    f"{principal} executed '{event_name}' targeting user '{target_user}'"
                    + (f" with policy '{policy_arn}'." if policy_arn else ".")
                ),
                recommended_action=(
                    "Deactivate and delete unauthorized IAM access keys, detach inline or over-permissive "
                    "managed policies, and rotate compromised credentials."
                ),
                raw_event=event,
            )
        )

    # PAL-006: Unauthorized API Reconnaissance
    if error_code in {"AccessDenied", "UnauthorizedOperation", "Client.UnauthorizedOperation"}:
        findings.append(
            SecurityFinding(
                rule_id="PAL-006",
                title="Unauthorized API Call / Permission Boundary Hit",
                severity="Medium",
                mitre_technique="T1580",
                cis_control="CIS 3.1",
                event_id=event_id,
                event_time=event_time,
                event_source=event_source,
                event_name=event_name,
                principal=principal,
                source_ip=source_ip,
                aws_region=aws_region,
                summary=(
                    f"Call '{event_name}' by {principal} from {source_ip} failed with '{error_code}'."
                ),
                recommended_action=(
                    "Correlate failed calls by source IP to distinguish reconnaissance from misconfigured automation."
                ),
                raw_event=event,
            )
        )

    # PAL-007: High-Cost Compute Provisioning Anomaly
    if event_name == "RunInstances":
        instance_type = str(req_params.get("instanceType", ""))
        if any(instance_type.startswith(prefix) for prefix in ("p4", "p3", "g5", "g4", "c6i.8xlarge", "m6i.8xlarge")):
            findings.append(
                SecurityFinding(
                    rule_id="PAL-007",
                    title="Anomalous High-Cost EC2 Instance Launch",
                    severity="High",
                    mitre_technique="T1496",
                    cis_control="Billing Guardrail",
                    event_id=event_id,
                    event_time=event_time,
                    event_source=event_source,
                    event_name=event_name,
                    principal=principal,
                    source_ip=source_ip,
                    aws_region=aws_region,
                    summary=(
                        f"{principal} requested high-cost instance type '{instance_type}' in {aws_region} "
                        f"(errorCode: {error_code or 'None'})."
                    ),
                    recommended_action=(
                        "Terminate unauthorized EC2 instances immediately, verify AWS Budgets alerts, "
                        "and restrict allowed instance families via IAM condition 'ec2:InstanceType'."
                    ),
                    raw_event=event,
                )
            )

    return findings


def analyze_records(records: List[Dict[str, Any]]) -> Dict[str, Any]:
    all_findings: List[SecurityFinding] = []
    for event in records:
        all_findings.extend(evaluate_event(event))

    all_findings.sort(key=lambda f: (SEVERITY_ORDER.get(f.severity, 99), f.event_time))

    severity_counts = Counter(f.severity for f in all_findings)
    ip_counts = Counter(f.source_ip for f in all_findings)
    principal_counts = Counter(f.principal for f in all_findings)
    mitre_techniques = sorted({f.mitre_technique for f in all_findings})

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
            "mitre_techniques": mitre_techniques,
            "top_source_ips": [{"ip": ip, "finding_count": count} for ip, count in ip_counts.most_common(5)],
            "affected_principals": [{"principal": p, "finding_count": c} for p, c in principal_counts.most_common(5)],
        },
        "findings": [asdict(f) for f in all_findings],
    }


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Palisade CloudTrail Log Analysis Engine"
    )
    parser.add_argument(
        "--input",
        "-i",
        type=Path,
        required=True,
        help="Path to AWS CloudTrail JSON or JSONL log file.",
    )
    parser.add_argument(
        "--output",
        "-o",
        type=Path,
        default=Path("output/analysis_findings.json"),
        help="Destination path for structured JSON findings.",
    )
    args = parser.parse_args(argv)

    if not args.input.exists():
        print(f"[ERROR] Input dataset not found: {args.input}", file=sys.stderr)
        return 1

    records = load_cloudtrail_records(args.input)
    report = analyze_records(records)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2), encoding="utf-8")

    summary = report["dataset_summary"]
    sev = summary["severity_breakdown"]
    print(f"Palisade Analysis Complete: {summary['total_events_analyzed']} events inspected.")
    print(
        f"Findings: {summary['total_findings']} total "
        f"(Critical: {sev['Critical']}, High: {sev['High']}, Medium: {sev['Medium']})"
    )
    print(f"Structured output written to: {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
