import { useCallback, useEffect, useState } from "react";
import { Icon, Modal, Notice } from "./UI";
import { titleCase } from "../lib/text";
import {
  HERITAGE_CATEGORIES,
  MAX_TOPIC,
  deleteHeritage,
  heritageTopics,
  heritageValues,
  listHeritage,
  saveHeritage,
} from "../lib/heritage";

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

// US07: the studio adds, edits, publishes and deletes heritage sections.
// Built by Munif; a section is only published once it has a source and a
// checker, so the public guide stays accurate.
export function HeritageAdminPage({ client }) {
  const [sections, setSections] = useState([]),
    [form, setForm] = useState(emptyForm),
    [editing, setEditing] = useState(null),
    [removing, setRemoving] = useState(null),
    [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setSections(await listHeritage(client, { includeDrafts: true }));
  }, [client]);

  useEffect(() => {
    let alive = true;
    listHeritage(client, { includeDrafts: true })
      .then((rows) => alive && setSections(rows))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client]);

  function update(event) {
    const { name, value, type, checked } = event.target;
    const typed = name === "title" || name === "category" ? titleCase(value) : value;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : typed }));
  }

  function edit(section) {
    setEditing(section);
    setForm({
      ...emptyForm,
      ...section,
      body: section.body || "",
      image_url: section.image_url || "",
      source: section.source || "",
      reviewed_by: section.reviewed_by || "",
    });
    setError("");
    setMessage("");
  }

  function reset() {
    setEditing(null);
    setForm(emptyForm);
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const values = heritageValues(form, editing);
      await saveHeritage(client, values, editing?.id);
      setMessage(`${values.title} is saved${values.published ? " and published" : " as a draft"}.`);
      reset();
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setSaving(true);
    setError("");
    try {
      await deleteHeritage(client, removing.id);
      setMessage(`${removing.title} is deleted.`);
      if (editing?.id === removing.id) reset();
      setRemoving(null);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const published = sections.filter((s) => s.published).length;

  return (
    <>
      <Notice error>{error}</Notice>
      <Notice>{message}</Notice>
      <div className="heritage-admin">
        <section className="dashboard-card">
          <h2>{editing ? `Edit ${editing.title}` : "Add a heritage section"}</h2>
          <p>A section shows on the public guide only when it is published.</p>
          <form className="heritage-admin-form" onSubmit={submit}>
            <label>
              Topic
              <input
                name="category"
                value={form.category}
                onChange={update}
                required
                maxLength={MAX_TOPIC}
                list="heritage-topics"
                placeholder="e.g. Before The Wedding"
              />
              <datalist id="heritage-topics">
                {[...new Set([...HERITAGE_CATEGORIES, ...heritageTopics(sections)])].map((topic) => (
                  <option key={topic} value={topic} />
                ))}
              </datalist>
            </label>
            <label>
              Title
              <input name="title" value={form.title} onChange={update} required maxLength={120} />
            </label>
            <label>
              Summary
              <textarea name="summary" value={form.summary} onChange={update} required maxLength={300} rows={3} />
            </label>
            <label>
              Full description <small>(optional)</small>
              <textarea name="body" value={form.body} onChange={update} maxLength={3000} rows={4} />
            </label>
            <div className="heritage-admin-row">
              <label>
                Image link <small>(optional)</small>
                <input name="image_url" value={form.image_url} onChange={update} placeholder="https://…" />
              </label>
              <label>
                Order
                <input name="sort_order" type="number" min="0" value={form.sort_order} onChange={update} />
              </label>
            </div>
            <label>
              Source
              <input name="source" value={form.source} onChange={update} placeholder="Book, website or person" />
            </label>
            <label>
              Checked by
              <input name="reviewed_by" value={form.reviewed_by} onChange={update} />
            </label>
            <label className="heritage-admin-check">
              <input type="checkbox" name="published" checked={form.published} onChange={update} />
              Publish on the heritage guide
            </label>
            <div className="heritage-admin-actions">
              <button className="primary" disabled={saving}>
                {saving ? "Saving…" : editing ? "Save changes" : "Add section"}
              </button>
              {editing && (
                <button type="button" className="button-outline" onClick={reset} disabled={saving}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="dashboard-card">
          <h2>Sections</h2>
          <p>
            {loading ? "Loading…" : `${published} published · ${sections.length - published} drafts`}
          </p>
          {!loading && !sections.length ? (
            <p className="overview-empty">No heritage sections yet. Add the first one.</p>
          ) : (
            <ul className="heritage-admin-list">
              {sections.map((s) => (
                <li key={s.id} className={editing?.id === s.id ? "is-editing" : ""}>
                  <div>
                    <strong>{s.title}</strong>
                    <small>
                      {s.category} · <span className={`heritage-state ${s.published ? "live" : "draft"}`}>
                        {s.published ? "Published" : "Draft"}
                      </span>
                    </small>
                  </div>
                  <button type="button" className="button-outline small" onClick={() => edit(s)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="button-outline small danger"
                    aria-label={`Delete ${s.title}`}
                    onClick={() => setRemoving(s)}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {removing && (
        <Modal title="Delete this section?" onClose={() => !saving && setRemoving(null)}>
          <p>
            <strong>{removing.title}</strong> ({removing.category}) will be removed
            {removing.published ? " from the public guide" : ""}. This cannot be undone.
          </p>
          <div className="heritage-admin-actions">
            <button className="primary danger-fill" onClick={confirmDelete} disabled={saving}>
              {saving ? "Deleting…" : "Delete section"}
            </button>
            <button className="button-outline" onClick={() => setRemoving(null)} disabled={saving}>
              Keep it
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
