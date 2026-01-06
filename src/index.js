import { getInstances } from "./ec2Client.js";
import { getCpuUtilization } from "./cloudwatchClient.js";
import { analyzeUtilization } from "./utilizationAnalyzer.js";
import { generateReport } from "./reportGenerator.js";
import { notify } from "./notifier.js";

async function run() {
  console.log("Starting AWS infrastructure utilization analysis...");

  const threshold = Number(process.env.CPU_UNDERUTILIZED_THRESHOLD || 10);

  const instances = await getInstances();
  const metrics = [];

  for (const instance of instances) {
    const cpu = await getCpuUtilization(instance.InstanceId);
    metrics.push({
      instanceId: instance.InstanceId,
      instanceType: instance.InstanceType,
      state: instance.State?.Name,
      avgCpu: cpu
    });
  }

  const findings = analyzeUtilization(metrics, threshold);
  const result = await generateReport(findings);

  // Optional: Slack/SNS notifications
  const underutilized = findings.filter(f => (f.avgCpu ?? 0) < threshold);
  const summary = `Instances scanned: ${findings.length} | Underutilized (<${threshold}%): ${underutilized.length}`;
  const details = underutilized.slice(0, 20).map(u => `• ${u.instanceId} (${u.instanceType}) avgCPU=${u.avgCpu}%`).join("\n");
  await notify({ summary, details });

  console.log("Analysis complete.");
  console.log("Report location:", result.location);
}

run().catch((err) => {
  console.error("Execution failed:", err);
  process.exitCode = 1;
});
