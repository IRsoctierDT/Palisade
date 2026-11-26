#!/usr/bin/env python3
"""
Palisade — Security Audit & Incident Report Generator

Renders formal Markdown security incident reports and AWS hardening audit
summaries from structured JSON findings using Jinja2 templates.
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

try:
    from jinja2 import Environment, FileSystemLoader, StrictUndefined
except ImportError:
    Environment = None  # type: ignore


def render_report(
    findings_path: Path,
    template_path: Path,
    output_path: Path,
    incident_id: str,
    analyst: str,
    account_id: str,
    status: str,
) -> Path:
    if Environment is None:
        raise RuntimeError(
            "Jinja2 is required to render templates. Run: pip install -r requirements.txt"
        )

    payload = json.loads(findings_path.read_text(encoding="utf-8"))
    env = Environment(
        loader=FileSystemLoader(str(template_path.parent)),
        undefined=StrictUndefined,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    template = env.get_template(template_path.name)

    context = {
        "incident_id": incident_id,
        "analyst": analyst,
        "account_id": account_id,
        "status": status,
        "report_date_utc": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "summary": payload["dataset_summary"],
        "findings": payload["findings"],
    }

    rendered = template.render(**context)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(rendered, encoding="utf-8")
    return output_path


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Palisade Jinja2 Incident Report Generator"
    )
    parser.add_argument(
        "--findings",
        "-f",
        type=Path,
        required=True,
        help="Path to JSON output produced by scripts/analyze_logs.py",
    )
    parser.add_argument(
        "--template",
        "-t",
        type=Path,
        default=Path("templates/incident_report.md.j2"),
        help="Path to Jinja2 report template.",
    )
    parser.add_argument(
        "--output",
        "-o",
        type=Path,
        default=Path("output/incident_report.md"),
        help="Destination Markdown report path.",
    )
    parser.add_argument(
        "--incident-id",
        default="INC-2026-0412",
        help="Incident tracking identifier.",
    )
    parser.add_argument(
        "--analyst",
        default="Cloud Security Audit Team",
        help="Lead security analyst or auditor name.",
    )
    parser.add_argument(
        "--account-id",
        default="4829-1047-9312",
        help="Target AWS Account ID.",
    )
    parser.add_argument(
        "--status",
        default="Contained & Hardened",
        help="Current incident lifecycle status.",
    )
    args = parser.parse_args(argv)

    if not args.findings.exists():
        print(f"[ERROR] Findings file not found: {args.findings}", file=sys.stderr)
        return 1
    if not args.template.exists():
        print(f"[ERROR] Template file not found: {args.template}", file=sys.stderr)
        return 1

    out = render_report(
        findings_path=args.findings,
        template_path=args.template,
        output_path=args.output,
        incident_id=args.incident_id,
        analyst=args.analyst,
        account_id=args.account_id,
        status=args.status,
    )
    print(f"Palisade report generated successfully: {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
