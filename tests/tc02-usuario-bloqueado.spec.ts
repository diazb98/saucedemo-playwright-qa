import { getPassword, users } from '../data/users';
import { expect, test } from '../fixtures/test';

test('TC02 - acceso denegado a un usuario bloqueado', { tag: '@regresion' }, async ({
  page,
  loginPage,
  inventoryPage,
}) => {
  await test.step('Intentar iniciar sesión', async () => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut, getPassword());
    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.',
    );
    await expect(loginPage.loginButton).toBeVisible();
  });

  await test.step('Intentar entrar al inventario por URL directa', async () => {
    await inventoryPage.goto();
    await expect(loginPage.errorMessage).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toBeHidden();
  });
});
