import { expect, test } from "@sharadox/sharadox-web-application/app/_settled-page";

test("the license page shows the Portuguese original and the English translation", async ({ page, request }) => {
  await page.goto("/pt");
  // The header's Legal dropdown leads there (the footer holds only what the header doesn't).
  // On a phone, in the menu.
  const menu = page.getByRole("button", { name: "Abrir o Menu" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("banner").getByRole("button", { name: "Legal", exact: true }).click();
  await page.getByRole("link", { name: "Licença" }).first().click();
  await expect(page).toHaveURL(/\/pt\/license$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Licença de Código Verificável Sharadox");
  await page.getByRole("banner").getByRole("button", { name: "Definições" }).click();
  await page.getByRole("combobox", { name: "Idioma" }).click();
  await page.getByRole("option", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/license$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sharadox Verifiable Source License");
  // The raw texts, read from source/license/: the binding Portuguese and the English translation.
  for (const [path, name] of [
    ["/LICENCA.md", "# Licença de Código Verificável Sharadox\n\nVersão 0.3.0"],
    ["/LICENSE.md", "# Sharadox Verifiable Source License\n\nVersion 0.3.0"],
  ] as const) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text()).toContain(name);
  }
});
