export interface ChallengeSummary {
  id: string;
  slug: string;
  title: string;
  category: "red" | "blue";
  difficulty: string;
  points_base: number;
  tags: string[];
  requires_lab: boolean;
  is_featured: boolean;
  is_coming_soon: boolean;
  solved: boolean;
}

export interface Hint {
  text: string;
  point_cost: number;
}

export interface Attachment {
  filename: string;
  url: string;
}

export interface ChallengeDetail extends ChallengeSummary {
  description_md: string | null;
  grading_method: "flag" | "state" | "checkov";
  flag_type: "dynamic" | "static" | null;
  lab_ttl_minutes: number;
  hints: Hint[];
  attachments: Attachment[];
  checkov_check_ids: string[] | null;
}

export interface ChallengeAdmin {
  id: string;
  slug: string;
  title: string;
  description_md: string | null;
  category_id: number;
  difficulty: string;
  points_base: number;
  flag_type: string | null;
  grading_method: string;
  checkov_check_ids: string[] | null;
  docker_config_ref: string | null;
  terraform_module_ref: string | null;
  requires_lab: boolean;
  lab_ttl_minutes: number;
  hints_json: Hint[];
  attachments_json: Attachment[];
  is_enabled: boolean;
  is_coming_soon: boolean;
  is_featured: boolean;
  tag_ids: number[];
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
}

export interface Tag {
  id: number;
  slug: string;
  name: string;
}

export interface LeaderboardRow {
  rank: number;
  user_id: string;
  display_name: string | null;
  email: string;
  total_points: number;
  solve_count: number;
  last_solve_at: string | null;
}

export interface SolvedChallenge {
  slug: string;
  title: string;
  category: string;
  points_awarded: number;
  solved_at: string;
}

export interface Profile {
  user_id: string;
  display_name: string | null;
  email: string;
  total_points: number;
  solve_count: number;
  solved: SolvedChallenge[];
}

export interface Writeup {
  id: string;
  user_id: string;
  challenge_id: string;
  content_md: string;
  is_published: boolean;
  created_at: string;
}

export interface ScoringConfig {
  first_blood_bonus_pct: number;
  decay_min_points_pct: number;
  decay_curve: string;
}

export interface Announcement {
  id: string;
  title: string;
  body_md: string;
  is_motd: boolean;
  is_active: boolean;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
  is_banned: boolean;
  created_at: string;
  last_login_at: string | null;
}

export interface AdminLabInstance {
  id: string;
  user_email: string;
  challenge_slug: string;
  status: string;
  ttyd_host_port: number | null;
  requested_at: string;
  started_at: string | null;
  expires_at: string | null;
  error_message: string | null;
}
