import { createClient } from "@supabase/supabase-js";
const url =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://bchmgtfzofuoqlewedro.supabase.co";
const key =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_EMXrV9wE0T1iOwqI199frg_70_1Aecr";
export const cloud = url && key ? createClient(url, key) : null;
const db = new Promise((resolve, reject) => {
  const req = indexedDB.open("canvas-studio", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("sites");
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
async function local(id, value) {
  const database = await db;
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      "sites",
      value === undefined ? "readonly" : "readwrite",
    );
    const store = transaction.objectStore("sites");
    const req =
      value === undefined
        ? store.getAll()
        : value === null
          ? store.delete(id)
          : store.put(value, id);
    transaction.oncomplete = () => resolve(req.result);
    transaction.onabort = () => reject(transaction.error);
  });
}
export async function projects(user) {
  if (!user) return local();
  const { data, error } = await cloud
    .from("canvas_projects")
    .select("document")
    .eq("owner", user.id);
  if (error) throw error;
  return data.map((row) => row.document);
}
let queue = Promise.resolve();
export function save(user, id, document) {
  const write = async () => {
    if (!user) return local(id, document);
    const table = cloud.from("canvas_projects");
    const { error } = await (document
      ? table.upsert({ id, owner: user.id, document })
      : table.delete().eq("id", id).eq("owner", user.id));
    if (error) throw error;
  };
  queue = queue.catch(() => {}).then(write);
  return queue;
}
export async function api(path, body, stage, signal, personalKey) {
  const token = (await cloud?.auth.getSession())?.data.session?.access_token;
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(personalKey && path === "studio"
        ? { "X-Gemini-Key": personalKey }
        : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    signal,
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw Error(
      typeof problem.detail === "string"
        ? problem.detail
        : "Request failed (" + response.status + "). Try again.",
    );
  }
  if (path === "publish") return response.json();
  const stream = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { done, value } = await stream.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      const entry = JSON.parse(line);
      if (entry.error) throw Error(entry.error);
      if (entry.stage) stage(entry.stage);
      if (entry.data) return entry.data;
    }
  }
  throw Error("Generation stopped. Please retry.");
}
