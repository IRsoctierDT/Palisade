"""Tests for palisade/scripts/analyze_logs.py and generate_report.py."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

import analyze_logs
import generate_report

TOOLKIT_DIR = Path(__file__).resolve().parents[1]
SAMPLE_LOGS = TOOLKIT_DIR / "data" / "sample_cloudtrail_logs.json"
INCIDENT_TEMPLATE = TOOLKIT_DIR / "templates" / "incident_report.md.j2"


def make_event(**overrides):
    event = {
        "eventID": "evt-0001",
        "eventTime": "2026-04-12T03:14:00Z",
        "eventSource": "iam.amazonaws.com",
        "eventName": "ListUsers",
        "awsRegion": "us-east-1",
        "sourceIPAddress": "198.51.100.23",
        "userIdentity": {"type": "IAMUser", "arn": "arn:aws:iam::123456789012:user/analyst"},
    }
    event.update(overrides)
    return event


def rule_ids(event):
    return [finding.rule_id for finding in analyze_logs.evaluate_event(event)]


def test_benign_event_has_no_findings():
    assert rule_ids(make_event()) == []


def test_root_activity_is_critical():
    findings = analyze_logs.evaluate_event(make_event(userIdentity={"type": "Root"}))
    assert [f.rule_id for f in findings] == ["PAL-001"]
    assert findings[0].severity == "Critical"


def test_console_login_without_mfa():
    event = make_event(eventName="ConsoleLogin", additionalEventData={"MFAUsed": "No"})
    assert rule_ids(event) == ["PAL-002"]
    event["additionalEventData"]["MFAUsed"] = "Yes"
    assert rule_ids(event) == []


@pytest.mark.parametrize(
    ("event_name", "expected"),
    [("StopLogging", ["PAL-003"]), ("DeleteTrail", ["PAL-003"]), ("UpdateTrail", [])],
)
def test_cloudtrail_tampering(event_name, expected):
    assert rule_ids(make_event(eventName=event_name)) == expected


def test_public_bucket_policy_is_flagged_and_private_one_is_not():
    public = make_event(
        eventName="PutBucketPolicy",
        requestParameters={"bucketName": "reports", "bucketPolicy": {"Statement": [{"Principal": "*"}]}},
    )
    private = make_event(
        eventName="PutBucketPolicy",
        requestParameters={
            "bucketName": "reports",
            "bucketPolicy": {"Statement": [{"Principal": {"AWS": "arn:aws:iam::123456789012:root"}}]},
        },
    )
    assert rule_ids(public) == ["PAL-004"]
    assert rule_ids(private) == []


def test_access_denied_is_reported_as_reconnaissance():
    assert rule_ids(make_event(errorCode="AccessDenied")) == ["PAL-006"]


def test_gpu_instance_launch_is_flagged_but_small_instance_is_not():
    gpu = make_event(eventName="RunInstances", requestParameters={"instanceType": "p4d.24xlarge"})
    small = make_event(eventName="RunInstances", requestParameters={"instanceType": "t3.micro"})
    assert rule_ids(gpu) == ["PAL-007"]
    assert rule_ids(small) == []


def test_loader_accepts_records_object_and_jsonl(tmp_path):
    events = [make_event(eventID="a"), make_event(eventID="b")]
    wrapped = tmp_path / "wrapped.json"
    wrapped.write_text(json.dumps({"Records": events}), encoding="utf-8")
    jsonl = tmp_path / "events.jsonl"
    jsonl.write_text("\n".join(json.dumps(e) for e in events), encoding="utf-8")
    empty = tmp_path / "empty.json"
    empty.write_text("", encoding="utf-8")

    assert analyze_logs.load_cloudtrail_records(wrapped) == events
    assert analyze_logs.load_cloudtrail_records(jsonl) == events
    assert analyze_logs.load_cloudtrail_records(empty) == []


def test_loader_rejects_invalid_json_with_line_number(tmp_path):
    bad = tmp_path / "bad.jsonl"
    bad.write_text(json.dumps(make_event()) + "\n{not json}\n", encoding="utf-8")
    with pytest.raises(ValueError, match="line 2"):
        analyze_logs.load_cloudtrail_records(bad)


def test_sample_dataset_summary_and_ordering():
    report = analyze_logs.analyze_records(analyze_logs.load_cloudtrail_records(SAMPLE_LOGS))
    summary = report["dataset_summary"]

    assert summary["total_events_analyzed"] == 20
    assert summary["total_findings"] == 15
    assert summary["severity_breakdown"] == {"Critical": 5, "High": 5, "Medium": 5, "Low": 0, "Info": 0}

    ranks = [analyze_logs.SEVERITY_ORDER[f["severity"]] for f in report["findings"]]
    assert ranks == sorted(ranks)


def test_cli_returns_error_for_missing_input(tmp_path, capsys):
    exit_code = analyze_logs.main(["--input", str(tmp_path / "missing.json"), "--output", str(tmp_path / "out.json")])
    assert exit_code == 1
    assert "not found" in capsys.readouterr().err


def test_pipeline_renders_incident_report(tmp_path):
    pytest.importorskip("jinja2")
    findings_path = tmp_path / "findings.json"
    report_path = tmp_path / "incident_report.md"

    assert analyze_logs.main(["--input", str(SAMPLE_LOGS), "--output", str(findings_path)]) == 0
    exit_code = generate_report.main(
        [
            "--findings", str(findings_path),
            "--template", str(INCIDENT_TEMPLATE),
            "--output", str(report_path),
            "--incident-id", "INC-TEST-0001",
        ]
    )

    assert exit_code == 0
    rendered = report_path.read_text(encoding="utf-8")
    assert "INC-TEST-0001" in rendered
    assert "PAL-001" in rendered
