import fs from "node:fs";
import path from "node:path";

export interface KnowledgeGraph {
  slug: string;
  title: string;
  description: string;
  guideCount: number;
  scopes: string[];
  href: string;
  repoUrl?: string;
  updatedAt: string;
}

const DATA_FILE = path.join(process.cwd(), "data", "knowledge.json");

export function getKnowledgeGraphs(): KnowledgeGraph[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }

  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as KnowledgeGraph[];
  } catch (error) {
    console.error("Failed to read data/knowledge.json:", error);
    return [];
  }
}
