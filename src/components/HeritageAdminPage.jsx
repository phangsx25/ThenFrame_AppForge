
import { useEffect, useState } from "react";
import { HERITAGE_CATEGORIES } from "../lib/heritage";

const emptyForm = {
  category: HERITAGE_CATEGORIES[0],
  title: "",
  summary: "",
  body: "",
  image_url: "",
  sort_order: 1,
  source: "",
  reviewed_by: "",
  published: false,
};

export function HeritageAdminPage({ client }) {
  const [sections, setSections] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadSections() {
    setLoading(true);
    const { data, error } = await client
      .from("heritage_sections")
      .select("*")
      .order("category")
      .order("sort_order");

    if (error) setError(error.message);
    else setSections(data || []);

    setLoading(false);
  }

  useEffect(() => {
    loadSections();
  }, [client]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function editSection(section) {
    setEditingId(section.id);
    setForm({
      ...emptyForm,
      ...section,
      image_url: section.image_url || "",
      reviewed_by: section.reviewed_by || "",
    });
    setError("");
    setMessage("");
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.published && (!form.source.trim() || !form.reviewed_by.trim())) {
      setError("A source and reviewer are required before publishing.");
      return;
    }

    if (form.image_url && !form.image_url.startsWith("https://")) {
      setError("Image URL must begin with https://");
      return;
    }

    setSaving(true);

    const payload = {
      ...form,
      title: form.title.trim(),
      summary: form.summary.trim(),
      body: form.body.trim(),
      image_url: form.image_url.trim() || null,
      sort_order: Number(form.sort_order),
      source: form.source.trim(),
      reviewed_by: form.reviewed_by.trim() || null,
      reviewed_at: form.published ? new Date().toISOString() : null,
    };

    const result = editingId
      ? await client.from("heritage_sections").update(payload).eq("id", editingId)
      : await client.from("heritage_sections").insert(payload);

    if (result.error) {
      setError(result.error.message);
    } else {
      setMessage("Heritage section saved successfully.");
      resetForm();
      await loadSections();
    }

    setSaving(false);
  }

  async function deleteSection(id) {
    if (!window.confirm("Delete this heritage section?")) return;

    const { error } = await client
      .from("heritage_sections")
      .delete()
      .eq("id", id);

    if (error) setError(error.message);
    else {
      setMessage("Heritage section deleted.");
      await loadSections();
    }
  }

  return (
    <div className="heritage-admin">
      <section className="heritage-admin-form">
        <h2>{editingId ? "Edit section" : "Add a heritage section"}</h2>

        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}

        <form onSubmit={handleSubmit}>
          <label>
            Category
            <select name="category" value={form.category} onChange={updateField}>
              {HERITAGE_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label>
            Title
            <input name="title" value={form.title} onChange={updateField} required />
          </label>

          <label>
            Summary
            <textarea name="summary" value={form.summary} onChange={updateField} required maxLength={300} />
          </label>

          <label>
            Full description
            <textarea name="body" value={form.body} onChange={updateField} maxLength={3000} />
          </label>

          <label>
            Image URL (optional)
            <input name="image_url" value={form.image_url} onChange={updateField} placeholder="https://..." />
          </label>

          <label>
            Display order
            <input name="sort_order" type="number" value={form.sort_order} onChange={updateField} />
          </label>

          <label>
            Information source
            <input name="source" value={form.source} onChange={updateField} required={form.published} />
          </label>

          <label>
            Checked by
            <input name="reviewed_by" value={form.reviewed_by} onChange={updateField} required={form.published} />
          </label>

          <label>
            <input type="checkbox" name="published" checked={form.published} onChange={updateField} />
            Publish this section
          </label>

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update section" : "Add section"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel editing
            </button>
          )}
        </form>
      </section>

      <section className="heritage-admin-list">
        <h2>Existing sections</h2>

        {loading ? (
          <p>Loading sections...</p>
        ) : sections.length === 0 ? (
          <p>No heritage sections found.</p>
        ) : (
          sections.map((section) => (
            <article key={section.id} className="heritage-admin-item">
              <div>
                <strong>{section.title}</strong>
                <p>{section.category} · {section.published ? "Published" : "Draft"}</p>
              </div>

              <button type="button" onClick={() => editSection(section)}>
                Edit
              </button>

              <button type="button" onClick={() => deleteSection(section.id)}>
                Delete
              </button>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
