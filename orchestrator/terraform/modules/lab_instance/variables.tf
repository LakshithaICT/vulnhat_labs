variable "instance_label" {
  type        = string
  description = "Short unique suffix (user8-lab8) used to namespace container/network names"
}

variable "network_name" {
  type        = string
  description = "Docker network name for this instance, e.g. vlab-net-<user8>-<lab8>"
}

variable "attack_box_image" {
  type        = string
  description = "Toolbox image (ttyd + recon tools) the user gets a terminal on"
}

variable "target_image" {
  type        = string
  description = "The vulnerable challenge image. Never given a published host port."
}

variable "flag_value" {
  type        = string
  sensitive   = true
  description = "Per-instance VULNHAT{...} flag, injected into the target as $FLAG"
}

variable "ttyd_host_port" {
  type        = number
  description = "Host port (from the 28100-28199 pool) published for the attack-box's ttyd"
}

variable "memory_limit_mb" {
  type    = number
  default = 256
}

variable "cpu_shares" {
  type        = number
  default     = 512
  description = "Relative CPU weight (Docker default is 1024) — a soft cap, not a hard cpuset limit"
}
