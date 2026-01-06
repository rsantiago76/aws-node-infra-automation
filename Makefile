SHELL := /bin/bash

.PHONY: help install lint run package clean terraform-init terraform-apply

help:
	@echo "Targets:"
	@echo "  install         Install Node dependencies"
	@echo "  lint            Quick Node syntax checks"
	@echo "  run             Run the local reporter (writes report to ./reports)"
	@echo "  package         Build a repo ZIP (excludes node_modules and state)"
	@echo "  clean           Remove local artifacts (node_modules, reports/*.json, ZIP)"
	@echo "  terraform-init  Terraform init (deploy scheduled Lambda)"
	@echo "  terraform-apply Terraform apply (deploy scheduled Lambda)"

install:
	npm ci || npm install

lint:
	npm run lint

run:
	npm start

package:
	npm run package

clean:
	rm -rf node_modules aws-node-infra-automation.zip reports/*.json terraform/.terraform terraform/.terraform.lock.hcl terraform/terraform.tfstate terraform/terraform.tfstate.backup || true

terraform-init:
	cd terraform && terraform init

terraform-apply:
	cd terraform && terraform apply
