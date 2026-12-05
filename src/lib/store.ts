import fs from "fs";
import path from "path";
import { KindredStore } from "./types";
import { createSeedStore } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

export function readStore(): KindredStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const seeded = createSeedStore();
      writeStore(seeded);
      return seeded;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    return JSON.parse(raw) as KindredStore;
  } catch {
    const seeded = createSeedStore();
    writeStore(seeded);
    return seeded;
  }
}

export function writeStore(store: KindredStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
}

export function resetStore(): KindredStore {
  const seeded = createSeedStore();
  writeStore(seeded);
  return seeded;
}
