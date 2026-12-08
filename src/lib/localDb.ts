import { initialData, localTableNames, type LocalTableName } from "@/data/initialData";

type Row = Record<string, any>;
type Database = Record<LocalTableName, Row[]>;
type Filter = { type: "eq" | "neq" | "in"; column: string; value: any };
type Result = { data: any; error: Error | null };

const DATABASE_NAME = "referentiel-siham-json";
const STORE_NAME = "tables";
const clone = <T,>(value: T): T => structuredClone(value);

let database: Database;
let initialization: Promise<void> | null = null;
let idbDatabase: IDBDatabase | null = null;

function openIndexedDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readSavedTable(table: LocalTableName): Promise<Row[] | undefined> {
  return new Promise((resolve) => {
    if (!idbDatabase) return resolve(undefined);
    try {
      const request = idbDatabase.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(table);
      request.onsuccess = () => resolve(request.result as Row[] | undefined);
      request.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function initialize() {
  database = clone(initialData);
  idbDatabase = await openIndexedDb();
  if (!idbDatabase) return;

  await Promise.all(
    localTableNames.map(async (table) => {
      const saved = await readSavedTable(table);
      if (Array.isArray(saved)) database[table] = saved;
    }),
  );
}

function ready() {
  if (!initialization) initialization = initialize();
  return initialization;
}

function persistTable(table: LocalTableName): Promise<void> {
  return new Promise((resolve) => {
    if (!idbDatabase) return resolve();
    try {
      const transaction = idbDatabase.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put(database[table], table);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => resolve();
      transaction.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

function matches(row: Row, filters: Filter[]) {
  return filters.every((filter) => {
    if (filter.type === "eq") return row[filter.column] === filter.value;
    if (filter.type === "neq") return row[filter.column] !== filter.value;
    return Array.isArray(filter.value) && filter.value.includes(row[filter.column]);
  });
}

function normalizeTable(table: string): LocalTableName {
  if (!localTableNames.includes(table as LocalTableName)) {
    throw new Error(`Collection JSON inconnue : ${table}`);
  }
  return table as LocalTableName;
}

class LocalQueryBuilder implements PromiseLike<Result> {
  private action: "select" | "insert" | "update" | "delete" | "upsert" = "select";
  private filters: Filter[] = [];
  private payload: any;
  private sortColumn?: string;
  private sortAscending = true;
  private rangeFrom?: number;
  private rangeTo?: number;
  private conflictColumns: string[] = [];

  constructor(private tableName: string) {}

  select(_columns = "*") {
    this.action = "select";
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.sortColumn = column;
    this.sortAscending = options?.ascending !== false;
    return this;
  }

  range(from: number, to: number) {
    this.rangeFrom = from;
    this.rangeTo = to;
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ type: "eq", column, value });
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push({ type: "neq", column, value });
    return this;
  }

  in(column: string, values: any[]) {
    this.filters.push({ type: "in", column, value: values });
    return this;
  }

  insert(payload: Row | Row[]) {
    this.action = "insert";
    this.payload = payload;
    return this;
  }

  update(payload: Row) {
    this.action = "update";
    this.payload = payload;
    return this;
  }

  delete() {
    this.action = "delete";
    return this;
  }

  upsert(payload: Row | Row[], options?: { onConflict?: string }) {
    this.action = "upsert";
    this.payload = payload;
    this.conflictColumns = (options?.onConflict || "id").split(",").map((column) => column.trim());
    return this;
  }

  private newRow(row: Row): Row {
    return {
      ...row,
      id: row.id || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
      created_at: row.created_at || new Date().toISOString(),
    };
  }

  private async execute(): Promise<Result> {
    try {
      await ready();
      const table = normalizeTable(this.tableName);
      const rows = database[table];

      if (this.action === "select") {
        let result = rows.filter((row) => matches(row, this.filters)).map(clone);
        if (this.sortColumn) {
          const column = this.sortColumn;
          result.sort((a, b) => {
            const comparison = String(a[column] ?? "").localeCompare(String(b[column] ?? ""), "fr", { numeric: true });
            return this.sortAscending ? comparison : -comparison;
          });
        }
        if (this.rangeFrom !== undefined && this.rangeTo !== undefined) {
          result = result.slice(this.rangeFrom, this.rangeTo + 1);
        }
        return { data: result, error: null };
      }

      if (this.action === "insert") {
        const inserted = (Array.isArray(this.payload) ? this.payload : [this.payload]).map((row) => this.newRow(row));
        database[table] = [...rows, ...clone(inserted)];
      }

      if (this.action === "update") {
        database[table] = rows.map((row) => matches(row, this.filters) ? { ...row, ...clone(this.payload) } : row);
      }

      if (this.action === "delete") {
        database[table] = rows.filter((row) => !matches(row, this.filters));
      }

      if (this.action === "upsert") {
        const incoming = (Array.isArray(this.payload) ? this.payload : [this.payload]).map((row) => this.newRow(row));
        const next = [...rows];
        incoming.forEach((item) => {
          const index = next.findIndex((row) => this.conflictColumns.every((column) => row[column] === item[column]));
          if (index >= 0) next[index] = { ...next[index], ...item, id: next[index].id, created_at: next[index].created_at };
          else next.push(item);
        });
        database[table] = next;
      }

      await persistTable(table);
      return { data: null, error: null };
    } catch (error) {
      return { data: null, error: error instanceof Error ? error : new Error(String(error)) };
    }
  }

  then<TResult1 = Result, TResult2 = never>(
    onfulfilled?: ((value: Result) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

export const supabase = {
  from(table: string) {
    return new LocalQueryBuilder(table);
  },
};

export async function createJsonBackup(): Promise<Blob> {
  await ready();
  const backup = {
    format: "referentiel-siham-json",
    version: 1,
    exported_at: new Date().toISOString(),
    data: clone(database),
  };
  return new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
}

export async function restoreJsonBackup(content: string): Promise<number> {
  const parsed = JSON.parse(content);
  const source = parsed?.data || parsed;
  if (!source || typeof source !== "object" || Array.isArray(source)) {
    throw new Error("Le fichier ne contient pas une sauvegarde JSON valide.");
  }

  const tables = localTableNames.filter((table) => Array.isArray(source[table]));
  if (tables.length === 0) throw new Error("Aucune donnée SIHAM reconnue dans ce fichier JSON.");

  await ready();
  for (const table of tables) {
    database[table] = clone(source[table]);
    await persistTable(table);
  }
  return tables.length;
}
