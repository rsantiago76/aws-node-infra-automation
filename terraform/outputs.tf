output "lambda_function_name" {
  value = aws_lambda_function.reporter.function_name
}

output "schedule_rule_name" {
  value = aws_cloudwatch_event_rule.schedule.name
}

output "report_bucket" {
  value       = var.create_report_bucket ? aws_s3_bucket.reports[0].bucket : ""
  description = "S3 bucket where reports are written (if enabled)."
}
