locals {
  project = "aws-node-infra-automation"
}

resource "random_id" "suffix" {
  byte_length = 4
}

locals {
  bucket_name = var.create_report_bucket ? (
    var.report_bucket_name != "" ? var.report_bucket_name : "${local.project}-reports-${random_id.suffix.hex}"
  ) : ""
}

resource "aws_s3_bucket" "reports" {
  count  = var.create_report_bucket ? 1 : 0
  bucket = local.bucket_name
}

resource "aws_s3_bucket_server_side_encryption_configuration" "reports" {
  count  = var.create_report_bucket ? 1 : 0
  bucket = aws_s3_bucket.reports[0].id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

data "archive_file" "lambda_zip" {
  type        = "zip"
  source_dir  = "${path.module}/../lambda"
  output_path = "${path.module}/lambda.zip"
}

resource "aws_iam_role" "lambda_role" {
  name = "${local.project}-lambda-role-${random_id.suffix.hex}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "lambda_policy" {
  name = "${local.project}-lambda-policy-${random_id.suffix.hex}"
  role = aws_iam_role.lambda_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat(
      [
        {
          Effect = "Allow"
          Action = [
            "ec2:DescribeInstances",
            "cloudwatch:GetMetricStatistics"
          ]
          Resource = "*"
        },
        {
          Effect = "Allow"
          Action = [
            "logs:CreateLogGroup",
            "logs:CreateLogStream",
            "logs:PutLogEvents"
          ]
          Resource = "*"
        }
      ],
      var.create_report_bucket ? [
        {
          Effect = "Allow"
          Action = ["s3:PutObject"]
          Resource = "${aws_s3_bucket.reports[0].arn}/*"
        }
      ] : [],
      var.sns_topic_arn != "" ? [
        {
          Effect = "Allow"
          Action = ["sns:Publish"]
          Resource = var.sns_topic_arn
        }
      ] : []
    )
  })
}

resource "aws_lambda_function" "reporter" {
  function_name = "${local.project}-lambda-${random_id.suffix.hex}"
  role          = aws_iam_role.lambda_role.arn
  handler       = "index.handler"
  runtime       = "nodejs20.x"
  filename      = data.archive_file.lambda_zip.output_path
  timeout       = 60
  memory_size   = 256

  environment {
    variables = {
      AWS_REGION                  = var.aws_region
      CPU_UNDERUTILIZED_THRESHOLD = tostring(var.cpu_underutilized_threshold)
      REPORT_BUCKET               = var.create_report_bucket ? aws_s3_bucket.reports[0].bucket : ""
      SLACK_WEBHOOK_URL             = var.slack_webhook_url
      SNS_TOPIC_ARN                 = var.sns_topic_arn
    }
  }
}

resource "aws_cloudwatch_event_rule" "schedule" {
  name                = "${local.project}-schedule-${random_id.suffix.hex}"
  schedule_expression = var.schedule_expression
}

resource "aws_cloudwatch_event_target" "lambda_target" {
  rule      = aws_cloudwatch_event_rule.schedule.name
  target_id = "lambda"
  arn       = aws_lambda_function.reporter.arn
}

resource "aws_lambda_permission" "allow_eventbridge" {
  statement_id  = "AllowExecutionFromEventBridge"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.reporter.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.schedule.arn
}
