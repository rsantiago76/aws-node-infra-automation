import { CloudWatchClient, GetMetricStatisticsCommand } from "@aws-sdk/client-cloudwatch";

const region = process.env.AWS_REGION || "us-east-1";
const client = new CloudWatchClient({ region });

export async function getCpuUtilization(instanceId) {
  const endTime = new Date();
  const startTime = new Date(endTime.getTime() - 24 * 60 * 60 * 1000);

  const command = new GetMetricStatisticsCommand({
    Namespace: "AWS/EC2",
    MetricName: "CPUUtilization",
    Dimensions: [{ Name: "InstanceId", Value: instanceId }],
    StartTime: startTime,
    EndTime: endTime,
    Period: 3600,
    Statistics: ["Average"]
  });

  const response = await client.send(command);
  const datapoints = response.Datapoints ?? [];
  if (datapoints.length === 0) return 0;

  const avg = datapoints.reduce((sum, d) => sum + (d.Average ?? 0), 0) / datapoints.length;
  return Number(avg.toFixed(2));
}
