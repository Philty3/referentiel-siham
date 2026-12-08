import contractuels from "./workbooks/contractuels.xlsx?url";
import actes from "./workbooks/actes.xlsx?url";
import positions from "./workbooks/positions.xlsx?url";
import corps from "./workbooks/corps.xlsx?url";
import grades from "./workbooks/grades.xlsx?url";
import conges from "./workbooks/conges.xlsx?url";
import emplois from "./workbooks/emplois.xlsx?url";
import modalites from "./workbooks/modalites.xlsx?url";
import diplomes from "./workbooks/diplomes.xlsx?url";
import uo from "./workbooks/uo.xlsx?url";

export const workbookUrls: Record<string, string> = {
  "/data/contractuels.xlsx": contractuels,
  "/data/actes.xlsx": actes,
  "/data/positions.xlsx": positions,
  "/data/corps.xlsx": corps,
  "/data/grades.xlsx": grades,
  "/data/conges.xlsx": conges,
  "/data/emplois.xlsx": emplois,
  "/data/modalites.xlsx": modalites,
  "/data/diplomes.xlsx": diplomes,
  "/data/uo.xlsx": uo,
};
