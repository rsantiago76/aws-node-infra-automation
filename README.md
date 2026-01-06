# AWS Node.js Infrastructure Automation (EC2 Utilization Reporter)

![CI](https://github.com/<your-username>/aws-node-infra-automation/actions/workflows/ci.yml/badge.svg)

A recruiter-friendly, portfolio-ready **Node.js automation project** that demonstrates real-world AWS cloud operations:
- Inventory EC2 instances
- Pull CloudWatch CPU metrics
- Identify underutilized resources for **cost optimization**
- Produce a structured report (local JSON file **or** upload to S3)
- Deploy as a scheduled AWS Lambda via **Terraform**

This repo is intentionally aligned to the **AWS Well-Architected Framework** (Operational Excellence, Security, Reliability, Performance Efficiency, and Cost Optimization).

---

## Why this project matters (what hiring teams look for)
This project shows you can:
- Automate cloud operations using **Node.js + AWS SDK**
- Work with core AWS services: **EC2, CloudWatch, S3, IAM, Lambda, EventBridge**
- Apply **least-privilege IAM** and secure defaults
- Ship repeatable infrastructure using **Terraform (IaC)**
- Produce evidence-friendly, auditable outputs (structured JSON reports)

---

## Architecture (high level)
![Architecture Diagram](docs/architecture.png)

## Evidence / Sample Output
See `docs/SCREENSHOTS.md` for a one-page sample of the JSON report and console output.

**Flow:** EventBridge (schedule) ➜ Lambda (Node.js Reporter) ➜ EC2 + CloudWatch APIs ➜ Report ➜ S3 (optional)

When running locally, if `REPORT_BUCKET` is not set, the report is written to `reports/ec2-utilization-report.json`.

---

## Quick start (local)
### Makefile (one-command)
```bash
make install
make run
```

### Prereqs
- Node.js 18+
- AWS credentials configured (e.g., `aws configure`)
- Permission to `ec2:DescribeInstances` and `cloudwatch:GetMetricStatistics`

### Run
```bash
npm install
npm start
```

### Output
- `reports/ec2-utilization-report.json`

---

## Deploy to AWS with Terraform (scheduled Lambda)
### Prereqs
- Terraform 1.5+
- AWS permissions to create IAM, Lambda, EventBridge, and (optionally) S3

### Steps
```bash
cd terraform
terraform init
terraform apply
```

**What gets deployed**
- IAM role (least privilege)
- Lambda function (Node.js)
- EventBridge schedule (default: every 6 hours)
- Optional S3 bucket to store reports (enabled by default)

After deployment, the function runs on schedule and writes reports to S3.

---

## Security notes (interview-ready)
- Uses **least-privilege IAM** (read-only to EC2/CloudWatch; scoped write to one S3 bucket)
- Encrypts S3 objects using SSE-S3 by default
- Logs execution to CloudWatch Logs for operational visibility
- Safe-by-default: no mutation of EC2 resources

---

## Configuration
### Notifications (optional)
- **Slack:** set `SLACK_WEBHOOK_URL`
- **SNS:** set `SNS_TOPIC_ARN`

The report runner will send a short summary and up to 20 underutilized instance lines.

### Local
- `AWS_REGION` (optional; defaults to `us-east-1`)
- `CPU_UNDERUTILIZED_THRESHOLD` (optional; defaults to `10`)
- `REPORT_BUCKET` (optional; if set, uploads report to S3)

### Terraform
- `schedule_expression` (default `rate(6 hours)`)
- `create_report_bucket` (default `true`)

---

## Resume bullet (copy/paste)
> Developed a **Node.js automation tool using the AWS SDK** to analyze EC2 CPU utilization via CloudWatch metrics and generate cost-optimization reports, deployed as a scheduled Lambda using Terraform with least-privilege IAM.

---

## License
MIT

---

## GitHub Actions
This repo includes:
- **CI workflow** (`.github/workflows/ci.yml`) for dependency install + quick syntax checks + build artifact ZIP.
- **Release workflow** (`.github/workflows/release.yml`) that publishes a GitHub Release with an attached ZIP when you push a tag like `v1.2.0`.

Example:
```bash
git tag v1.2.0
git push origin v1.2.0
```
