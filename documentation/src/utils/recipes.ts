import type { vector } from "@site/src/components/vector-card";

// Load all YAML files from your vectors folder
const vectorFiles = require.context(
  "@site/src/pages/vectors/data/vectors",
  false,
  /\.ya?ml$/
);

export function getvectorById(id: string): vector | null {
  const allvectors = loadAllvectors();
  return allvectors.find((vector) => vector.id === id) || null;
}

export async function searchvectors(query: string): Promise<vector[]> {
  const allvectors = loadAllvectors();

  if (!query) return allvectors;

  return allvectors.filter((r) =>
    r.title?.toLowerCase().includes(query.toLowerCase()) ||
    r.description?.toLowerCase().includes(query.toLowerCase()) ||
    r.action?.toLowerCase().includes(query.toLowerCase()) ||
    r.activities?.some((a) => a.toLowerCase().includes(query.toLowerCase()))
  );
}

function loadAllvectors(): vector[] {
  return vectorFiles.keys().map((key: string) => {
    const parsed = vectorFiles(key).default || vectorFiles(key);
    const id = key.replace(/^.*[\\/]/, "").replace(/\.(yaml|yml)$/, "");
    return normalizevector({ ...parsed, id });
  });
}

function normalizevector(vector: any): vector {
  const cleaned: vector = {
    id: vector.id || vector.title?.toLowerCase().replace(/\s+/g, "-") || "untitled-vector",
    title: vector.title || "Untitled vector",
    description: vector.description || "No description provided.",
    instructions: vector.instructions,
    prompt: vector.prompt,
    extensions: Array.isArray(vector.extensions)
      ? vector.extensions.map((ext: any) =>
          typeof ext === "string" ? { type: "builtin", name: ext } : ext
        )
      : [],
    activities: Array.isArray(vector.activities) ? vector.activities : [],
    version: vector.version || "1.0.0",
    author:
      typeof vector.author === "string"
        ? { contact: vector.author }
        : vector.author || undefined,
    action: vector.action || undefined,
    persona: vector.persona || undefined,
    tags: vector.tags || [],
    vectorUrl: "",
    localPath: `documentation/src/pages/vectors/data/vectors/${vector.id}.yaml`,
  };

  // Add parameters and populate missing required values
  if (Array.isArray(vector.parameters)) {
    for (const param of vector.parameters) {
      if (param.requirement === "required" && !param.value) {
        param.value = `{{${param.key}}}`;
      }
    }
    (cleaned as any).parameters = vector.parameters;
  }

  const configFordynamo = {
    title: cleaned.title,
    description: cleaned.description,
    instructions: cleaned.instructions,
    prompt: cleaned.prompt,
    activities: cleaned.activities,
    extensions: cleaned.extensions,
    parameters: (cleaned as any).parameters || []
  };
  
  const encoded = toBase64(JSON.stringify(configFordynamo));
  cleaned.vectorUrl = `dynamo://vector?config=${encoded}`;

  return cleaned;
}


function toBase64(str: string): string {
  if (typeof window !== "undefined" && window.btoa) {
    return window.btoa(unescape(encodeURIComponent(str)));
  }
  return Buffer.from(str).toString("base64");
}

