import https from "https";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const region = process.env.AWS_REGION || "us-east-1";

/**
 * Optional notifications:
 * - Slack: set SLACK_WEBHOOK_URL
 * - SNS: set SNS_TOPIC_ARN
 */
export async function notify({ summary, details }) {
  const slackUrl = process.env.SLACK_WEBHOOK_URL;
  const snsTopicArn = process.env.SNS_TOPIC_ARN;

  const tasks = [];
  if (slackUrl) tasks.push(sendSlack(slackUrl, summary, details));
  if (snsTopicArn) tasks.push(publishSns(snsTopicArn, summary, details));

  if (tasks.length === 0) return { sent: false };
  await Promise.allSettled(tasks);
  return { sent: true, channels: { slack: Boolean(slackUrl), sns: Boolean(snsTopicArn) } };
}

function sendSlack(webhookUrl, summary, details) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      text: `AWS EC2 Utilization Report\n${summary}`,
      blocks: [
        { type: "section", text: { type: "mrkdwn", text: `*AWS EC2 Utilization Report*\n${summary}` } },
        details ? { type: "section", text: { type: "mrkdwn", text: details } } : null
      ].filter(Boolean)
    });

    const url = new URL(webhookUrl);
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) }
      },
      (res) => {
        res.on("data", () => {});
        res.on("end", () => resolve({ ok: res.statusCode }));
      }
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function publishSns(topicArn, summary, details) {
  const client = new SNSClient({ region });
  const message = details ? `${summary}\n\n${details}` : summary;
  await client.send(new PublishCommand({ TopicArn: topicArn, Subject: "AWS EC2 Utilization Report", Message: message }));
  return { ok: true };
}
