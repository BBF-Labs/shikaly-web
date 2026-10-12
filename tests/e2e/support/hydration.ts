import type { Page } from "@playwright/test";

/**
 * `page.goto`, then waits until React has hydrated the page's `<form>`.
 *
 * Before hydration a form has no `onSubmit`, so a click on its submit button is a native form
 * submission: the browser reloads the page with the fields in the query string
 * (`/auth/login?email=…&password=…`) and the test's next assertion sees the wrong URL. `next dev`
 * hydrates late when it has to compile the page first, so a test that fills and submits straight
 * after `goto` races it. React marks each node it has hydrated with a `__reactProps$…` key, which is
 * what this waits for.
 */
export async function gotoHydrated(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await page.waitForFunction(() => {
    const form = document.querySelector("form");
    return form !== null && Object.keys(form).some((key) => key.startsWith("__reactProps$"));
  });
}
