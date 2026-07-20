import { useEffect, useState } from "react";
import { api, ApiError } from "../../lib/api";
import type { Category, ChallengeAdmin, Tag } from "../../lib/types";

export interface ChallengeFormValues {
  slug: string;
  title: string;
  description_md: string;
  category_id: number;
  difficulty: string;
  points_base: number;
  flag_type: string;
  static_flag_plain: string;
  grading_method: string;
  checkov_check_ids: string;
  docker_config_ref: string;
  terraform_module_ref: string;
  requires_lab: boolean;
  lab_ttl_minutes: number;
  is_enabled: boolean;
  is_coming_soon: boolean;
  is_featured: boolean;
  tag_ids: number[];
}

function toFormValues(c?: ChallengeAdmin): ChallengeFormValues {
  return {
    slug: c?.slug ?? "",
    title: c?.title ?? "",
    description_md: c?.description_md ?? "",
    category_id: c?.category_id ?? 1,
    difficulty: c?.difficulty ?? "easy",
    points_base: c?.points_base ?? 100,
    flag_type: c?.flag_type ?? "dynamic",
    static_flag_plain: "",
    grading_method: c?.grading_method ?? "flag",
    checkov_check_ids: c?.checkov_check_ids?.join(", ") ?? "",
    docker_config_ref: c?.docker_config_ref ?? "",
    terraform_module_ref: c?.terraform_module_ref ?? "",
    requires_lab: c?.requires_lab ?? false,
    lab_ttl_minutes: c?.lab_ttl_minutes ?? 45,
    is_enabled: c?.is_enabled ?? true,
    is_coming_soon: c?.is_coming_soon ?? false,
    is_featured: c?.is_featured ?? false,
    tag_ids: c?.tag_ids ?? [],
  };
}

interface Props {
  existing?: ChallengeAdmin;
  onDone: () => void;
  onCancel: () => void;
}

export default function ChallengeForm({ existing, onDone, onCancel }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [values, setValues] = useState<ChallengeFormValues>(toFormValues(existing));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get<Category[]>("/categories").then(setCategories).catch(() => {});
    api.get<Tag[]>("/tags").then(setTags).catch(() => {});
  }, []);

  function set<K extends keyof ChallengeFormValues>(key: K, val: ChallengeFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const payload = {
      slug: values.slug,
      title: values.title,
      description_md: values.description_md,
      category_id: values.category_id,
      difficulty: values.difficulty,
      points_base: values.points_base,
      flag_type: values.flag_type || null,
      static_flag_plain: values.static_flag_plain || null,
      grading_method: values.grading_method,
      checkov_check_ids: values.checkov_check_ids
        ? values.checkov_check_ids.split(",").map((s) => s.trim()).filter(Boolean)
        : null,
      docker_config_ref: values.docker_config_ref || null,
      terraform_module_ref: values.terraform_module_ref || null,
      requires_lab: values.requires_lab,
      lab_ttl_minutes: values.lab_ttl_minutes,
      hints_json: existing?.hints_json ?? [],
      attachments_json: existing?.attachments_json ?? [],
      is_enabled: values.is_enabled,
      is_coming_soon: values.is_coming_soon,
      is_featured: values.is_featured,
      tag_ids: values.tag_ids,
    };
    try {
      if (existing) {
        await api.patch(`/admin/challenges/${existing.id}`, payload);
      } else {
        await api.post("/admin/challenges", payload);
      }
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  const label = "flex flex-col gap-1 text-xs font-medium text-text-dim";

  return (
    <form onSubmit={handleSubmit} className="vh-card flex flex-col gap-3 p-4">
      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Slug
          <input className="vh-input" required value={values.slug} onChange={(e) => set("slug", e.target.value)} />
        </label>
        <label className={label}>
          Title
          <input className="vh-input" required value={values.title} onChange={(e) => set("title", e.target.value)} />
        </label>
      </div>

      <label className={label}>
        Description (Markdown)
        <textarea
          className="vh-input min-h-[120px]"
          value={values.description_md}
          onChange={(e) => set("description_md", e.target.value)}
        />
      </label>

      <div className="grid grid-cols-3 gap-3">
        <label className={label}>
          Category
          <select className="vh-input" value={values.category_id} onChange={(e) => set("category_id", Number(e.target.value))}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Difficulty
          <select className="vh-input" value={values.difficulty} onChange={(e) => set("difficulty", e.target.value)}>
            {["easy", "medium", "hard", "insane"].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Points
          <input
            type="number"
            className="vh-input"
            value={values.points_base}
            onChange={(e) => set("points_base", Number(e.target.value))}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Grading method
          <select className="vh-input" value={values.grading_method} onChange={(e) => set("grading_method", e.target.value)}>
            <option value="flag">flag</option>
            <option value="state">state</option>
            <option value="checkov">checkov</option>
          </select>
        </label>
        <label className={label}>
          Flag type
          <select className="vh-input" value={values.flag_type} onChange={(e) => set("flag_type", e.target.value)}>
            <option value="dynamic">dynamic</option>
            <option value="static">static</option>
            <option value="">n/a (checkov)</option>
          </select>
        </label>
      </div>

      {values.flag_type === "static" && (
        <label className={label}>
          Static flag (plaintext — hashed on save, leave blank to keep existing)
          <input className="vh-input font-mono" value={values.static_flag_plain} onChange={(e) => set("static_flag_plain", e.target.value)} />
        </label>
      )}

      {values.grading_method === "checkov" && (
        <label className={label}>
          Required checkov check IDs (comma-separated)
          <input className="vh-input font-mono" value={values.checkov_check_ids} onChange={(e) => set("checkov_check_ids", e.target.value)} />
        </label>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className={label}>
          Docker config ref
          <input className="vh-input font-mono" value={values.docker_config_ref} onChange={(e) => set("docker_config_ref", e.target.value)} placeholder="red/web-cmdi-01" />
        </label>
        <label className={label}>
          Terraform module ref
          <input className="vh-input font-mono" value={values.terraform_module_ref} onChange={(e) => set("terraform_module_ref", e.target.value)} placeholder="lab_instance" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-xs text-text-dim">
          <input type="checkbox" checked={values.requires_lab} onChange={(e) => set("requires_lab", e.target.checked)} />
          Requires lab
        </label>
        {values.requires_lab && (
          <label className="flex items-center gap-2 text-xs text-text-dim">
            TTL (min)
            <input
              type="number"
              className="vh-input w-20"
              value={values.lab_ttl_minutes}
              onChange={(e) => set("lab_ttl_minutes", Number(e.target.value))}
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-xs text-text-dim">
          <input type="checkbox" checked={values.is_enabled} onChange={(e) => set("is_enabled", e.target.checked)} />
          Enabled
        </label>
        <label className="flex items-center gap-2 text-xs text-text-dim">
          <input type="checkbox" checked={values.is_coming_soon} onChange={(e) => set("is_coming_soon", e.target.checked)} />
          Coming soon
        </label>
        <label className="flex items-center gap-2 text-xs text-text-dim">
          <input type="checkbox" checked={values.is_featured} onChange={(e) => set("is_featured", e.target.checked)} />
          Featured
        </label>
      </div>

      <div className={label}>
        Tags
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => {
            const checked = values.tag_ids.includes(t.id);
            return (
              <label key={t.id} className="flex items-center gap-1 rounded bg-surface px-2 py-1 text-xs text-text-dim">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    set("tag_ids", e.target.checked ? [...values.tag_ids, t.id] : values.tag_ids.filter((id) => id !== t.id))
                  }
                />
                {t.name}
              </label>
            );
          })}
        </div>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="flex gap-2">
        <button className="vh-btn-solid" type="submit" disabled={busy}>
          {busy ? "Saving…" : existing ? "Save changes" : "Create challenge"}
        </button>
        <button className="vh-btn" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
