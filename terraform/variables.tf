variable "aws_region" {
  type        = string
  description = "AWS region for deployment."
  default     = "us-east-1"
}

variable "schedule_expression" {
  type        = string
  description = "EventBridge schedule expression."
  default     = "rate(6 hours)"
}

variable "cpu_underutilized_threshold" {
  type        = number
  description = "CPU utilization threshold for underutilized classification."
  default     = 10
}

variable "create_report_bucket" {
  type        = bool
  description = "Whether to create an S3 bucket for reports."
  default     = true
}

variable "report_bucket_name" {
  type        = string
  description = "Optional: provide a bucket name. If empty, a random suffix will be used."
  default     = ""
}

variable "slack_webhook_url" {
  type        = string
  description = "Optional: Slack Incoming Webhook URL for notifications."
  default     = ""
}

variable "sns_topic_arn" {
  type        = string
  description = "Optional: SNS topic ARN to publish notifications."
  default     = ""
}
