# Screenshots / Evidence (Sample Output)

This project generates a structured JSON report identifying underutilized EC2 instances based on CloudWatch CPU metrics.

Use this page as quick evidence for recruiters/interviewers: **what the tool produces**, **what it flags**, and **what you can do with it**.

---

## Local run output (example)

Command:
```bash
npm start
```

Console output (example):
```text
Starting AWS infrastructure utilization analysis...
Analysis complete.
Report location: /.../aws-node-infra-automation/reports/ec2-utilization-report.json
```

---

## JSON report (example snippet)

File:
- `reports/ec2-utilization-report.json` (local)
- or `s3://<bucket>/reports/ec2-utilization-report-<timestamp>.json` (Lambda)

Example snippet:
```json
{
  "generatedAt": "2026-01-05T00:00:00.000Z",
  "findingsCount": 2,
  "findings": [
    {
      "instanceId": "i-0123456789abcdef0",
      "instanceType": "t3.micro",
      "state": "running",
      "avgCpu": 3.42,
      "threshold": 10,
      "recommendation": "Underutilized – consider downsizing, scheduling, or stopping"
    },
    {
      "instanceId": "i-0fedcba9876543210",
      "instanceType": "t3.small",
      "state": "running",
      "avgCpu": 22.18,
      "threshold": 10,
      "recommendation": "Utilization within acceptable range"
    }
  ]
}
```

---

## What “underutilized” means here
By default, an instance is flagged as **underutilized** when average CPU utilization is below:

- `CPU_UNDERUTILIZED_THRESHOLD` (default: **10%**) over the last 24 hours

You can tune the threshold:
```bash
CPU_UNDERUTILIZED_THRESHOLD=5 npm start
```

---

## Notifications (optional)
If configured, the tool sends a concise summary and a short list of flagged instances:

- Slack: `SLACK_WEBHOOK_URL`
- SNS: `SNS_TOPIC_ARN`
