import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';
import { BASEURL } from '../config';
import { pages } from '../hooks/hook';
import {
  firstNamePh,
  lastNamePh,
  emailPh,
  mobilePh,
  genderLabel,
  hobbyLabel,
  stateDiv,
  cityDiv,
  userFormSelector,
  submitBtn,
  thanksModalTitle,
  modalCloseBtn
} from '../locators/practiceFormLocators';

// ----------------- Helpers reutilizables -----------------

/** Intenta cerrar o neutralizar el banner fijo y cualquier safeframe. */
const killAds = async (page: any) => {
  try {
    // botón "x" si existe
    const adClose = page.locator('#close-fixedban');
    if (await adClose.isVisible()) await adClose.click({ timeout: 500 });

    // Forzar que el fixedban no intercepte eventos
    await page.evaluate(() => {
      const fixed = document.querySelector('#fixedban') as HTMLElement | null;
      if (fixed) {
        fixed.style.pointerEvents = 'none';
        fixed.style.display = 'none';
        fixed.style.opacity = '0';
      }
      // neutralizar cualquier iframe publicitario
      const iframes = Array.from(document.querySelectorAll('iframe[id^="google_ads_iframe"]')) as HTMLElement[];
      for (const f of iframes) {
        f.style.pointerEvents = 'none';
      }
    });
  } catch { /* ignore */ }
};

const goToForm = async (page: any) => {
  await page.goto(`${BASEURL}/automation-practice-form`);
  await page.waitForLoadState('domcontentloaded');
  await killAds(page);
};

const selectStateCity = async (page: any, estado: string, ciudad: string) => {
  // Estado (input interno react-select-3)
  await page.locator(stateDiv).scrollIntoViewIfNeeded();
  await page.locator(stateDiv).click();
  const stateInput = page.locator('input[id^="react-select-3-input"]');
  await stateInput.waitFor({ state: 'visible' });
  await stateInput.fill(estado);
  await page.keyboard.press('Enter');

  // Ciudad (input interno react-select-4)
  await page.locator(cityDiv).click();
  const cityInput = page.locator('input[id^="react-select-4-input"]');
  await cityInput.waitFor({ state: 'visible' });
  await cityInput.fill(ciudad);
  await page.keyboard.press('Enter');
};

/** Valida que no queden campos :invalid en el form. Si hay, los lista. */
const assertFormValid = async (page: any) => {
  const invalids = await page.evaluate((formSel) => {
    const form = document.querySelector(formSel) as HTMLFormElement | null;
    if (!form) return [];
    const bad = Array.from(form.querySelectorAll(':invalid')) as HTMLElement[];
    return bad.map(el =>
      (el.getAttribute('placeholder') ||
       el.getAttribute('id') ||
       el.getAttribute('name') ||
       el.tagName)
    );
  }, userFormSelector);
  if (invalids.length > 0) {
    throw new Error('Formulario inválido. Campos con error: ' + invalids.join(', '));
  }
};

// ================== Steps genéricos ==================

Given('El usuario navega al Practice Form', async function () {
  for (const page of pages) {
    await goToForm(page);
  }
});

// ---------- TC-01: Apellido obligatorio (Negativo)
When('El usuario completa el nombre con {string} y deja el apellido vacío', async function (nombre: string) {
  for (const page of pages) {
    await page.locator('#firstName').fill(nombre);
    await page.locator('#firstName').blur();
    await page.locator('#lastName').blur();
  }
});

When('El usuario intenta enviar el formulario', async function () {
  for (const page of pages) {
    await killAds(page);
    await page.locator(submitBtn).scrollIntoViewIfNeeded();
    await page.locator(submitBtn).click();
  }
});

Then('El usuario ve que el campo Apellido es inválido', async function () {
  for (const page of pages) {
    const invalid = await page.locator(`input[placeholder="${lastNamePh}"]:invalid`).count();
    expect(invalid).toBeGreaterThan(0);
  }
});

// ---------- TC-02: Teléfono inválido (Negativo)
When('El usuario completa el teléfono con {string}', async function (value: string) {
  for (const page of pages) {
    await page.locator('#userNumber').fill(value);
    await page.locator('#userNumber').blur();
  }
});

Then('El usuario ve que el campo Teléfono es inválido', async function () {
  for (const page of pages) {
    const invalid = await page.locator(`input[placeholder="${mobilePh}"]:invalid`).count();
    expect(invalid).toBeGreaterThan(0);
  }
});

// ---------- TC-03: Email inválido (Negativo)
When('El usuario completa el email con {string}', async function (value: string) {
  for (const page of pages) {
    await page.locator('#userEmail').fill(value);
    await page.locator('#userEmail').blur();
  }
});

Then('El usuario ve que el campo Email es inválido', async function () {
  for (const page of pages) {
    const invalid = await page.locator(`input[placeholder="${emailPh}"]:invalid`).count();
    expect(invalid).toBeGreaterThan(0);
  }
});

// ---------- TC-04: Radio/Checkbox/Dropdown con faltantes (Negativo)
When('El usuario completa el nombre con {string} y el apellido con {string}', async function (nombre: string, apellido: string) {
  for (const page of pages) {
    await page.locator('#firstName').fill(nombre);
    await page.locator('#lastName').fill(apellido);
  }
});

When('El usuario selecciona el género {string}', async function (genero: string) {
  for (const page of pages) {
    await page.locator(genderLabel(genero)).click();
  }
});

When('El usuario marca el hobby {string}', async function (hobbie: string) {
  for (const page of pages) {
    await page.locator(hobbyLabel(hobbie)).click();
  }
});

When('El usuario selecciona el estado {string} y la ciudad {string}', async function (estado: string, ciudad: string) {
  for (const page of pages) {
    await selectStateCity(page, estado, ciudad);
  }
});

Then('El usuario permanece en la página hasta completar los campos obligatorios restantes', async function () {
  for (const page of pages) {
    await expect(page).toHaveURL(/automation-practice-form/);
    expect(await page.locator(thanksModalTitle).count()).toBe(0);
  }
});

// ---------- TC-05: Flujo completo (Positivo)
When('El usuario completa todos los campos obligatorios con datos válidos', async function () {
  for (const page of pages) {
    // Nombre/Apellido por IDs nativos y verificación
    await page.locator('#firstName').fill('Andreina');
    await page.locator('#lastName').fill('Bacirca');
    await expect(page.locator('#firstName')).toHaveValue('Andreina');
    await expect(page.locator('#lastName')).toHaveValue('Bacirca');

    // Email y Teléfono válidos
    await page.locator('#userEmail').fill('qa@underc0de.org');
    await page.locator('#userNumber').fill('1234567890');

    // Género y Hobby
    await page.locator(genderLabel('Female')).click();
    await page.locator(hobbyLabel('Music')).click();

    // Estado y Ciudad
    await selectStateCity(page, 'NCR', 'Delhi');
  }
});

When('El usuario envía el formulario', async function () {
  for (const page of pages) {
    await killAds(page);                               // quita banner que intercepta eventos
    await expect(page.locator('#firstName')).toHaveValue('Andreina'); // sanity
    await expect(page.locator('#lastName')).toHaveValue('Bacirca');   // sanity
    await assertFormValid(page);                       // no hay :invalid
    await page.locator(submitBtn).scrollIntoViewIfNeeded();
    await page.locator(submitBtn).click();
  }
});

Then('El usuario ve el modal de confirmación', async function () {
  for (const page of pages) {
    await expect(page.locator(thanksModalTitle)).toBeVisible({ timeout: 10000 });
  }
});

When('El usuario cierra el modal de confirmación', async function () {
  for (const page of pages) {
    await killAds(page); // asegurarnos que nada tape el botón Close
    // Intento 1: click directo
    try {
      await page.locator(modalCloseBtn).click({ timeout: 1000 });
      return;
    } catch { /* fallback */ }
    // Intento 2: centrar y reintentar
    await page.locator(modalCloseBtn).scrollIntoViewIfNeeded();
    await killAds(page);
    try {
      await page.locator(modalCloseBtn).click({ timeout: 1000 });
      return;
    } catch { /* fallback */ }
    // Intento 3: cerrar con Escape
    await page.keyboard.press('Escape');
  }
});

Then('El usuario permanece en el Practice Form', async function () {
  for (const page of pages) {
    await expect(page).toHaveURL(/automation-practice-form/);
  }
});
