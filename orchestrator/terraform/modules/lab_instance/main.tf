terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

resource "docker_network" "lab" {
  name = var.network_name
  # Deliberately not "internal = true": the attack-box's ttyd port must be
  # reachable from the host (published port below). Isolation instead comes
  # from (a) this being its own distinct bridge network per instance — Docker
  # never routes between separate bridge networks implicitly — and (b) the
  # target container never getting a published port at all, so it's only
  # reachable from the attack-box over this network.
}

resource "docker_container" "target" {
  name     = "vlab-target-${var.instance_label}"
  image    = var.target_image
  restart  = "no"
  must_run = true

  networks_advanced {
    name    = docker_network.lab.name
    aliases = ["target"] # stable DNS name so challenges can tell users "curl http://target:<port>/" without needing the generated container name
  }

  env = ["FLAG=${var.flag_value}"]

  memory      = var.memory_limit_mb
  memory_swap = var.memory_limit_mb # no swap beyond the hard memory limit
  cpu_shares  = var.cpu_shares

  capabilities {
    drop = ["ALL"]
  }
  security_opts = ["no-new-privileges:true"]

  # No `ports` block — intentionally unreachable from the host or any other
  # network. No `volumes` block — no host bind-mounts.
}

resource "docker_container" "attack_box" {
  name     = "vlab-attack-${var.instance_label}"
  image    = var.attack_box_image
  restart  = "no"
  must_run = true

  networks_advanced {
    name = docker_network.lab.name
  }

  env = ["TTYD_BASE_PATH=/lab-proxy/${var.ttyd_host_port}/"]

  ports {
    internal = 7681
    external = var.ttyd_host_port
  }

  memory      = var.memory_limit_mb
  memory_swap = var.memory_limit_mb
  cpu_shares  = var.cpu_shares

  capabilities {
    drop = ["ALL"]
  }
  security_opts = ["no-new-privileges:true"]

  depends_on = [docker_container.target]
}
