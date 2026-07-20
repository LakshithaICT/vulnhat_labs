terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

module "lab" {
  source = "/app/orchestrator/terraform/modules/lab_instance"

  instance_label   = var.instance_label
  network_name     = var.network_name
  attack_box_image = var.attack_box_image
  target_image     = var.target_image
  flag_value       = var.flag_value
  ttyd_host_port   = var.ttyd_host_port
}

variable "instance_label" { type = string }
variable "network_name" { type = string }
variable "attack_box_image" { type = string }
variable "target_image" { type = string }
variable "flag_value" { type = string }
variable "ttyd_host_port" { type = number }

output "ttyd_url_path" { value = module.lab.ttyd_url_path }
output "attack_box_container_name" { value = module.lab.attack_box_container_name }
output "target_container_name" { value = module.lab.target_container_name }
output "network_name" { value = module.lab.network_name }
