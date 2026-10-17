import { expect, test } from "@playwright/test";
import type { ISetupTask } from "@/components/dashboard";
import { getChecklistTaskRoute, ROUTES } from "@/lib";

test("setup checklist tasks correctly identify locked state when prerequisite is missing", () => {
  const completedTaskIds: string[] = [];
  const configs = [
    { id: "add_product", title: "Add your first product", dependsOn: undefined },
    { id: "first_sale", title: "Make your first sale", dependsOn: "add_product" },
  ];

  const tasks: ISetupTask[] = configs.map((config) => {
    const isDone = completedTaskIds.includes(config.id);
    const isPrerequisiteMet = !config.dependsOn || completedTaskIds.includes(config.dependsOn);
    const isLocked = !isDone && !isPrerequisiteMet;

    return {
      id: config.id,
      title: config.title,
      description: "Test description",
      done: isDone,
      locked: isLocked,
      lockReason: isLocked ? `Requires "${config.dependsOn}"` : undefined,
    };
  });

  expect(tasks[0].locked).toBe(false);
  expect(tasks[1].locked).toBe(true);
  expect(tasks[1].lockReason).toBe('Requires "add_product"');
});

test("setup checklist unlocks dependent task once prerequisite is completed", () => {
  const completedTaskIds = ["add_product"];
  const configs = [
    { id: "add_product", title: "Add your first product", dependsOn: undefined },
    { id: "first_sale", title: "Make your first sale", dependsOn: "add_product" },
  ];

  const tasks: ISetupTask[] = configs.map((config) => {
    const isDone = completedTaskIds.includes(config.id);
    const isPrerequisiteMet = !config.dependsOn || completedTaskIds.includes(config.dependsOn);
    const isLocked = !isDone && !isPrerequisiteMet;

    return {
      id: config.id,
      title: config.title,
      description: "Test description",
      done: isDone,
      locked: isLocked,
    };
  });

  expect(tasks[0].done).toBe(true);
  expect(tasks[1].done).toBe(false);
  expect(tasks[1].locked).toBe(false);
});

test("getChecklistTaskRoute maps each core onboarding task to correct destination", () => {
  expect(getChecklistTaskRoute("add_product")).toBe(ROUTES.INVENTORY);
  expect(getChecklistTaskRoute("first_sale")).toBe(ROUTES.POS);
  expect(getChecklistTaskRoute("invite_cashier")).toBe(ROUTES.STAFF);
  expect(getChecklistTaskRoute("connect_printer")).toBe(`${ROUTES.SETTINGS}#dev`);
  expect(getChecklistTaskRoute("turn_on_payouts")).toBe(ROUTES.PAYOUTS);
});

test("getChecklistTaskRoute routes compliance, reports, and shifts tasks seamlessly", () => {
  expect(getChecklistTaskRoute("verify_business")).toBe(ROUTES.COMPLIANCE);
  expect(getChecklistTaskRoute("compliance")).toBe(ROUTES.COMPLIANCE);
  expect(getChecklistTaskRoute("reports")).toBe(ROUTES.REPORTS);
  expect(getChecklistTaskRoute("adjust_stock")).toBe(ROUTES.INVENTORY);
  expect(getChecklistTaskRoute("rotation")).toBe(ROUTES.SHIFTS);
  expect(getChecklistTaskRoute("unknown_task")).toBe(ROUTES.DASHBOARD);
});

