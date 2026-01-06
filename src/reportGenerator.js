import fs from "fs";
import path from "path";
import { putJsonToS3 } from "./s3Client.js";

export async function generateReport(findings) {
  const report = {
    generatedAt: new Date().toISOString(),
    findingsCount: findings.length,
    findings
  };

  const jsonBody = JSON.stringify(report, null, 2);
  const bucket = process.env.REPORT_BUCKET;

  if (bucket) {
    const key = `reports/ec2-utilization-report-${Date.now()}.json`;
    await putJsonToS3({ bucket, key, body: jsonBody });
    return { location: `s3://${bucket}/${key}` };
  }

  const reportsDir = path.join(process.cwd(), "reports");
  if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

  const outPath = path.join(reportsDir, "ec2-utilization-report.json");
  fs.writeFileSync(outPath, jsonBody);
  return { location: outPath };
}
