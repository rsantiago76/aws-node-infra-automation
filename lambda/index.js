import { EC2Client, DescribeInstancesCommand } from "@aws-sdk/client-ec2";
import { CloudWatchClient, GetMetricStatisticsCommand } from "@aws-sdk/client-cloudwatch";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import https from "https";

const region = process.env.AWS_REGION || "us-east-1";
const threshold = Number(process.env.CPU_UNDERUTILIZED_THRESHOLD || 10);
const bucket = process.env.REPORT_BUCKET;
const slackUrl = process.env.SLACK_WEBHOOK_URL;
const snsTopicArn = process.env.SNS_TOPIC_ARN;

const ec2 = new EC2Client({ region });
const cw = new CloudWatchClient({ region });
const s3 = new S3Client({ region });
const sns = new SNSClient({ region });

async function getInstances() {
  const res = await ec2.send(new DescribeInstancesCommand({}));
  const out = [];
  for (const r of res.Reservations ?? []) for (const i of r.Instances ?? []) out.push(i);
  return out;
}

async function getCpu(instanceId) {
  const endTime = new Date();
  const startTime = new Date(endTime.getTime() - 24 * 60 * 60 * 1000);

  const res = await cw.send(new GetMetricStatisticsCommand({
    Namespace: "AWS/EC2",
    MetricName: "CPUUtilization",
    Dimensions: [{ Name: "InstanceId", Value: instanceId }],
    StartTime: startTime,
    EndTime: endTime,
    Period: 3600,
    Statistics: ["Average"]
  }));

  const points = res.Datapoints ?? [];
  if (points.length === 0) return 0;
  const avg = points.reduce((s, p) => s + (p.Average ?? 0), 0) / points.length;
  return Number(avg.toFixed(2));
}

function analyze(metrics) {
  return metrics.map(m => ({
    ...m,
    threshold,
    recommendation: (m.avgCpu ?? 0) < threshold
      ? "Underutilized – consider downsizing, scheduling, or stopping"
      : "Utilization within acceptable range"
  }));
}


async function notify(summary, details) {
  const tasks = [];
  if (slackUrl) tasks.push(sendSlack(summary, details));
  if (snsTopicArn) tasks.push(sendSns(summary, details));
  if (tasks.length === 0) return;
  await Promise.allSettled(tasks);
}

function sendSlack(summary, details) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      text: `AWS EC2 Utilization Report\n${summary}`,
      blocks: [
        { type: "section", text: { type: "mrkdwn", text: `*AWS EC2 Utilization Report*\n${summary}` } },
        details ? { type: "section", text: { type: "mrkdwn", text: details } } : null
      ].filter(Boolean)
    });

    const url = new URL(slackUrl);
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) }
      },
      (res) => {
        res.on("data", () => {});
        res.on("end", () => resolve());
      }
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function sendSns(summary, details) {
  const message = details ? `${summary}\n\n${details}` : summary;
  await sns.send(new PublishCommand({
    TopicArn: snsTopicArn,
    Subject: "AWS EC2 Utilization Report",
    Message: message
  }));
}
async function writeReport(findings) {
  const report = {
    generatedAt: new Date().toISOString(),
    findingsCount: findings.length,
    findings
  };
  const body = JSON.stringify(report, null, 2);

  if (!bucket) {
    return { location: "inline", report };
  }

  const key = `reports/ec2-utilization-report-${Date.now()}.json`;
  await s3.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: "application/json"
  }));

  return { location: `s3://${bucket}/${key}` };
}

export const handler = async () => {
  const instances = await getInstances();
  const metrics = [];

  for (const i of instances) {
    const avgCpu = await getCpu(i.InstanceId);
    metrics.push({
      instanceId: i.InstanceId,
      instanceType: i.InstanceType,
      state: i.State?.Name,
      avgCpu
    });
  }

  const findings = analyze(metrics);
  const result = await writeReport(findings);

  const underutilized = findings.filter(f => (f.avgCpu ?? 0) < threshold);
  const summary = `Instances scanned: ${findings.length} | Underutilized (<${threshold}%): ${underutilized.length}`;
  const details = underutilized.slice(0, 20).map(u => `• ${u.instanceId} (${u.instanceType}) avgCPU=${u.avgCpu}%`).join("\n");
  await notify(summary, details);

  return {
    statusCode: 200,
    body: JSON.stringify({ message: "ok", ...result })
  };
};
