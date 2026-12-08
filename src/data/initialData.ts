import contractuels from "./json/contractuels.json";
import actes from "./json/actes.json";
import positions from "./json/positions.json";
import corps from "./json/corps.json";
import grades from "./json/grades.json";
import conges from "./json/conges.json";
import emplois from "./json/emplois.json";
import modalites from "./json/modalites.json";
import diplomes from "./json/diplomes.json";
import uo from "./json/uo.json";
import favorites from "./json/favorites.json";

export type LocalTableName =
  | "contractuels"
  | "actes"
  | "positions"
  | "corps"
  | "grades"
  | "conges"
  | "emplois"
  | "modalites"
  | "diplomes"
  | "uo"
  | "favorites";

export const localTableNames: LocalTableName[] = [
  "contractuels",
  "actes",
  "positions",
  "corps",
  "grades",
  "conges",
  "emplois",
  "modalites",
  "diplomes",
  "uo",
  "favorites",
];

export const initialData: Record<LocalTableName, Record<string, any>[]> = {
  contractuels,
  actes,
  positions,
  corps,
  grades,
  conges,
  emplois,
  modalites,
  diplomes,
  uo,
  favorites,
};
