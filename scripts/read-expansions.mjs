// Keep newly curated sources separate from the large generated legacy snapshot.
import { readFile } from "node:fs/promises";
const read = async (name) => JSON.parse(await readFile(new URL("../content/" + name, import.meta.url), "utf8"));
const count = (chapters, lang) => chapters.reduce((n, chapter) => n + chapter.html[lang].replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length, 0);
export async function readExpansions() {
  const [base, editorial] = await Promise.all([read("expansions.json"), read("editorial-new.json")]);
  const known = new Set(base.sources.map(source => source.id));
  for (const source of editorial) {
    if (known.has(source.id)) throw new Error("Duplicate expansion: " + source.id);
    source.wordCountByLanguage = {pt: count(source.chapters, "pt"), en: count(source.chapters, "en")};
    source.wordCount = source.wordCountByLanguage.en;
    known.add(source.id);
    base.sources.push(source);
  }
  return base;
}
