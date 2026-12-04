#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_KNOWLEDGE_DIR = path.join(ROOT_DIR, "public", "knowledge");
const DATA_FILE = path.join(ROOT_DIR, "data", "knowledge.json");
const LOCAL_SOURCES_FILE = path.join(ROOT_DIR, "knowledge.sources.local.json");

function printUsage() {
  console.log(`Usage:
  npm run sync:knowledge -- [options] [graph-dir ...]

Sources (checked in order):
  1. Positional graph directory arguments
  2. knowledge.sources.local.json in the repo root (gitignored)
  3. Immediate subdirectories of $QST_GRAPHS_DIR containing manifest.yaml

Options:
  --offline         Pass --offline to qst build (skip network vendor fetches)
  --skip-validate   Skip running qst validate before building
  --prune           Remove graphs from public/knowledge and data/knowledge.json
                    that are not in the current sync list
  -h, --help        Show this help message
`);
}

function expandHome(inputPath) {
  if (inputPath === "~") return os.homedir();
  if (inputPath.startsWith("~/")) {
    return path.join(os.homedir(), inputPath.slice(2));
  }
  return inputPath;
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stripInlineComment(line) {
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "\\" && inDouble) {
      i += 1;
      continue;
    }
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
    } else if (
      ch === "#" &&
      !inSingle &&
      !inDouble &&
      (i === 0 || /\s/.test(line[i - 1]))
    ) {
      return line.slice(0, i).trimEnd();
    }
  }

  return line;
}

function unquoteYamlScalar(raw) {
  const trimmed = raw.trim();
  if (trimmed.length >= 2) {
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      return trimmed
        .slice(1, -1)
        .replace(/\\(["\\ntr])/g, (_, esc) => {
          if (esc === "n") return "\n";
          if (esc === "t") return "\t";
          if (esc === "r") return "\r";
          return esc;
        });
    }
    if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
      return trimmed.slice(1, -1).replace(/''/g, "'");
    }
  }
  return trimmed;
}

function parseFlowSequence(raw) {
  const inner = raw.slice(1, -1).trim();
  if (!inner) return [];

  const items = [];
  let current = "";
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (ch === "\\" && inDouble && i + 1 < inner.length) {
      current += ch + inner[i + 1];
      i += 1;
      continue;
    }
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      current += ch;
    } else if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      current += ch;
    } else if (ch === "," && !inSingle && !inDouble) {
      const val = unquoteYamlScalar(current);
      if (val) items.push(val);
      current = "";
    } else {
      current += ch;
    }
  }

  const last = unquoteYamlScalar(current);
  if (last) items.push(last);
  return items;
}

function parseManifestYaml(content) {
  const lines = content.split(/\r?\n/);
  const result = {
    title: "",
    description: "",
    scopes: [],
  };

  let currentListKey = null;
  let blockScalar = null;

  function flushBlockScalar() {
    if (!blockScalar) return;
    const { key, style, lines: blockLines } = blockScalar;
    const nonEmptyIndents = blockLines
      .filter((l) => l.trim().length > 0)
      .map((l) => l.match(/^(\s*)/)[1].length);
    const minIndent = nonEmptyIndents.length > 0 ? Math.min(...nonEmptyIndents) : 0;
    const dedented = blockLines.map((l) => l.slice(minIndent));

    const text =
      style === ">"
        ? dedented
            .map((l) => l.trim())
            .join("\n")
            .replace(/([^\n])\n([^\n])/g, "$1 $2")
            .trim()
        : dedented.join("\n").trim();

    result[key] = text;
    blockScalar = null;
  }

  for (const rawLine of lines) {
    if (blockScalar) {
      if (rawLine.trim() === "" || /^\s+/.test(rawLine)) {
        blockScalar.lines.push(rawLine);
        continue;
      }
      flushBlockScalar();
    }

    const line = stripInlineComment(rawLine);
    if (!line.trim()) continue;

    if (currentListKey && /^\s+-\s+/.test(line)) {
      const item = unquoteYamlScalar(line.replace(/^\s+-\s+/, ""));
      if (item) result[currentListKey].push(item);
      continue;
    }

    currentListKey = null;

    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!match) continue;

    const [, key, rawValue] = match;
    const trimmedValue = rawValue.trim();

    if (key === "title" || key === "description") {
      if (/^[|>][+-]?$/.test(trimmedValue)) {
        blockScalar = { key, style: trimmedValue[0], lines: [] };
      } else {
        result[key] = unquoteYamlScalar(trimmedValue);
      }
    } else if (key === "scopes") {
      if (trimmedValue.startsWith("[") && trimmedValue.endsWith("]")) {
        result.scopes = parseFlowSequence(trimmedValue);
      } else {
        currentListKey = "scopes";
      }
    }
  }

  flushBlockScalar();
  return result;
}

const NON_GUIDE_MARKDOWN_FILES = new Set([
  "readme.md",
  "contributing.md",
  "changelog.md",
  "code_of_conduct.md",
  "security.md",
  "license.md",
  "agents.md",
  "claude.md",
]);

function countGuides(dir) {
  let count = 0;

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "quizzes" || entry.name === "node_modules") continue;
        walk(fullPath);
      } else if (
        entry.isFile() &&
        entry.name.endsWith(".md") &&
        !NON_GUIDE_MARKDOWN_FILES.has(entry.name.toLowerCase())
      ) {
        count += 1;
      }
    }
  }

  walk(dir);
  return count;
}

function parseArgs(argv) {
  const options = {
    offline: false,
    skipValidate: false,
    prune: false,
    help: false,
    paths: [],
  };

  for (const arg of argv) {
    if (arg === "--offline") {
      options.offline = true;
    } else if (arg === "--skip-validate") {
      options.skipValidate = true;
    } else if (arg === "--prune") {
      options.prune = true;
    } else if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      options.paths.push(arg);
    }
  }

  return options;
}

function resolveSources(options) {
  if (options.paths.length > 0) {
    return options.paths.map((p) => ({
      path: path.resolve(expandHome(p)),
    }));
  }

  if (fs.existsSync(LOCAL_SOURCES_FILE)) {
    const raw = JSON.parse(fs.readFileSync(LOCAL_SOURCES_FILE, "utf8"));
    if (!Array.isArray(raw)) {
      throw new Error("knowledge.sources.local.json must export a JSON array.");
    }
    return raw.map((entry) => {
      if (typeof entry === "string") {
        return { path: path.resolve(expandHome(entry)) };
      }
      if (!entry || typeof entry.path !== "string") {
        throw new Error(
          'Each entry in knowledge.sources.local.json must be a path string or { "path": "..." }.'
        );
      }
      return {
        path: path.resolve(expandHome(entry.path)),
        slug: entry.slug,
        title: entry.title,
        description: entry.description,
        repoUrl: entry.repoUrl,
        offline: entry.offline,
      };
    });
  }

  if (process.env.QST_GRAPHS_DIR) {
    const baseDir = path.resolve(expandHome(process.env.QST_GRAPHS_DIR));
    if (!fs.existsSync(baseDir)) {
      throw new Error(`QST_GRAPHS_DIR does not exist: ${baseDir}`);
    }
    const entries = fs.readdirSync(baseDir, { withFileTypes: true });
    const discovered = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      const candidate = path.join(baseDir, entry.name);
      if (fs.existsSync(path.join(candidate, "manifest.yaml"))) {
        discovered.push({ path: candidate });
      }
    }
    return discovered;
  }

  return [];
}

function readExistingCatalog() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function runQst(args) {
  execFileSync("qst", args, { stdio: "inherit" });
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return;
  }

  const sources = resolveSources(options);
  if (sources.length === 0) {
    console.error("No knowledge graph sources found.\n");
    printUsage();
    process.exit(1);
  }

  fs.mkdirSync(PUBLIC_KNOWLEDGE_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

  const existing = readExistingCatalog();
  const catalogBySlug = new Map(
    options.prune ? [] : existing.map((item) => [item.slug, item])
  );
  const syncedSlugs = new Set();

  for (const source of sources) {
    const graphDir = source.path;
    const manifestPath = path.join(graphDir, "manifest.yaml");

    if (!fs.existsSync(manifestPath)) {
      throw new Error(`Missing manifest.yaml in ${graphDir}`);
    }

    const manifest = parseManifestYaml(fs.readFileSync(manifestPath, "utf8"));
    const title = source.title || manifest.title || path.basename(graphDir);
    const slug = source.slug ? slugify(source.slug) : slugify(path.basename(graphDir));

    if (!slug) {
      throw new Error(`Could not derive a valid slug for ${graphDir}`);
    }

    if (syncedSlugs.has(slug)) {
      throw new Error(`Duplicate slug "${slug}" in sync list.`);
    }

    console.log(`\n==> Syncing "${title}" (${slug}) from ${graphDir}`);

    if (!options.skipValidate) {
      runQst(["validate", graphDir]);
    }

    const outDir = path.join(PUBLIC_KNOWLEDGE_DIR, slug);
    const tmpOutDir = path.join(
      PUBLIC_KNOWLEDGE_DIR,
      `.${slug}.tmp-${process.pid}-${Date.now()}`
    );
    fs.mkdirSync(tmpOutDir, { recursive: true });

    try {
      const buildArgs = ["build", graphDir, "--out", tmpOutDir];
      if (options.offline || source.offline) {
        buildArgs.push("--offline");
      }
      runQst(buildArgs);

      fs.rmSync(outDir, { recursive: true, force: true });
      fs.renameSync(tmpOutDir, outDir);
    } finally {
      fs.rmSync(tmpOutDir, { recursive: true, force: true });
    }

    const guideCount = countGuides(graphDir);
    const entry = {
      slug,
      title,
      description: source.description || manifest.description || "",
      guideCount,
      scopes: manifest.scopes,
      href: `/knowledge/${slug}/index.html`,
      updatedAt: new Date().toISOString(),
    };

    if (source.repoUrl) {
      entry.repoUrl = source.repoUrl;
    }

    catalogBySlug.set(slug, entry);
    syncedSlugs.add(slug);
  }

  if (options.prune && fs.existsSync(PUBLIC_KNOWLEDGE_DIR)) {
    for (const entry of fs.readdirSync(PUBLIC_KNOWLEDGE_DIR, {
      withFileTypes: true,
    })) {
      if (
        entry.isDirectory() &&
        !entry.name.startsWith(".") &&
        !syncedSlugs.has(entry.name)
      ) {
        fs.rmSync(path.join(PUBLIC_KNOWLEDGE_DIR, entry.name), {
          recursive: true,
          force: true,
        });
        console.log(`Pruned stale graph directory: public/knowledge/${entry.name}`);
      }
    }
  }

  const nextCatalog = Array.from(catalogBySlug.values()).sort((a, b) =>
    a.title.localeCompare(b.title)
  );

  fs.writeFileSync(DATA_FILE, `${JSON.stringify(nextCatalog, null, 2)}\n`);
  console.log(
    `\nSynced ${syncedSlugs.size} graph(s). Updated ${path.relative(ROOT_DIR, DATA_FILE)}.`
  );
}

try {
  main();
} catch (error) {
  console.error(`\nError: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
