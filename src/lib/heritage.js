import { titleCase } from "./text";

// US07: Malay wedding heritage guide. Visitors only receive published
// sections (row-level security); admins also see drafts.
// The admin can type any topic; these four come first in the guide and are
// offered as suggestions. Any other topic follows, A to Z.
export const HERITAGE_CATEGORIES = ["Before The Wedding", "The Ceremony", "The Celebration", "Attire"];
export const MAX_TOPIC = 60;

const topicKey = (topic) => String(topic ?? "").trim().toLowerCase();
const topicRank = (topic) => {
  const i = HERITAGE_CATEGORIES.findIndex((c) => topicKey(c) === topicKey(topic));
  return i === -1 ? HERITAGE_CATEGORIES.length : i;
};

// Every topic in use, in guide order.
export function heritageTopics(sections) {
  const seen = new Map();
  for (const s of sections) {
    const key = topicKey(s.category);
    if (key && !seen.has(key)) seen.set(key, titleCase(String(s.category).trim()));
  }
  return [...seen.values()].sort((a, b) => topicRank(a) - topicRank(b) || a.localeCompare(b));
}

const required = (result) => {
  if (result.error) throw result.error;
  return result.data;
};

export async function listHeritage(client, { includeDrafts = false } = {}) {
  let query = client
    .from("heritage_sections")
    .select(
      "id, category, title, summary, body, image_url, sort_order, source, reviewed_by, reviewed_at, published"
    );

  if (!includeDrafts) {
    query = query.eq("published", true);
  }

  return required(
    await query.order("category").order("sort_order")
  );
}

// Sections grouped in the guide's order; empty categories are left out.
export function groupHeritage(sections) {
  return heritageTopics(sections).map((category) => ({
    category,
    sections: sections
      .filter((s) => topicKey(s.category) === topicKey(category))
      .sort((a, b) => a.sort_order - b.sort_order),
  }));
}


// Checks the admin's heritage form and returns the row to save. A section
// can only be published with a source and the name of who checked it (AC7);
// the review date is set when it is published and kept on later edits.
export function heritageValues(form, previous = null, now = new Date()) {
  const text = (value) => String(value ?? "").trim();
  const values = {
    category: titleCase(text(form.category)),
    title: titleCase(text(form.title)),
    summary: text(form.summary),
    body: text(form.body),
    image_url: text(form.image_url) || null,
    sort_order: Number(form.sort_order) || 0,
    source: text(form.source),
    reviewed_by: text(form.reviewed_by) || null,
    published: Boolean(form.published),
  };
  if (!values.category) throw new Error("Add a topic.");
  if (values.category.length > MAX_TOPIC) throw new Error(`Keep the topic under ${MAX_TOPIC} characters.`);
  if (!values.title) throw new Error("Add a title.");
  if (values.title.length > 120) throw new Error("Keep the title under 120 characters.");
  if (!values.summary) throw new Error("Add a short summary.");
  if (values.summary.length > 300) throw new Error("Keep the summary under 300 characters.");
  if (values.body.length > 3000) throw new Error("Keep the full description under 3000 characters.");
  if (values.image_url && !values.image_url.startsWith("https://"))
    throw new Error("The image link must start with https://");
  if (values.published && (!values.source || !values.reviewed_by))
    throw new Error("Add the source and who checked it before publishing.");
  values.reviewed_at = values.reviewed_by
    ? previous?.reviewed_at && previous.reviewed_by === values.reviewed_by
      ? previous.reviewed_at
      : now.toISOString()
    : null;
  return values;
}

export async function saveHeritage(client, values, id) {
  const table = client.from("heritage_sections");
  return required(await (id ? table.update(values).eq("id", id) : table.insert(values)).select().single());
}

export async function deleteHeritage(client, id) {
  return required(await client.from("heritage_sections").delete().eq("id", id));
}
