output "network_name" {
  value = docker_network.lab.name
}

output "target_container_name" {
  value = docker_container.target.name
}

output "attack_box_container_name" {
  value = docker_container.attack_box.name
}

output "ttyd_host_port" {
  value = var.ttyd_host_port
}

output "ttyd_url_path" {
  value = "/lab-proxy/${var.ttyd_host_port}/"
}
