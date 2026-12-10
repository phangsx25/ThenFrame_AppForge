// US07: Malay wedding heritage guide. Visitors only receive published
// sections (row-level security); admins also see drafts.
export const HERITAGE_CATEGORIES = ["Before the wedding", "The ceremony", "The celebration", "Attire"];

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
  return HERITAGE_CATEGORIES.map((category) => ({
    category,
    sections: sections
      .filter((s) => s.category === category)
      .sort((a, b) => a.sort_order - b.sort_order),
  })).filter((group) => group.sections.length);
}

