import { EC2Client, DescribeInstancesCommand } from "@aws-sdk/client-ec2";

const region = process.env.AWS_REGION || "us-east-1";
const client = new EC2Client({ region });

export async function getInstances() {
  const command = new DescribeInstancesCommand({});
  const response = await client.send(command);

  const instances = [];
  for (const reservation of response.Reservations ?? []) {
    for (const instance of reservation.Instances ?? []) {
      instances.push(instance);
    }
  }
  return instances;
}
