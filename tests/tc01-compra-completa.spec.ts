import { buyer } from '../data/buyer';
import { products, TAX_RATE } from '../data/products';
import { expect, test } from '../fixtures/test';

const usd = (amount: number) => `$${amount.toFixed(2)}`;

test('TC01 - compra completa con cálculo correcto del total', { tag: ['@smoke', '@regresion'] }, async ({
  page,
  loggedInInventory,
  cartPage,
  checkoutPage,
}) => {
  const selected = [products.backpack, products.bikeLight];
  const subtotal = selected.reduce((sum, product) => sum + product.price, 0);
  const tax = Number((subtotal * TAX_RATE).toFixed(2));

  await test.step('Agregar los productos al carrito', async () => {
    for (const product of selected) {
      await loggedInInventory.addToCart(product.name);
    }
    await expect(loggedInInventory.cartBadge).toHaveText(String(selected.length));
  });

  await test.step('Verificar el contenido del carrito', async () => {
    await loggedInInventory.openCart();
    await expect(cartPage.itemNames).toHaveText(selected.map((p) => p.name));
    await expect(cartPage.itemPrices).toHaveText(selected.map((p) => usd(p.price)));
  });

  await test.step('Completar los datos y validar los importes', async () => {
    await cartPage.checkout();
    await checkoutPage.fillBuyer(buyer);
    await expect(checkoutPage.subtotalLabel).toHaveText(`Item total: ${usd(subtotal)}`);
    await expect(checkoutPage.taxLabel).toHaveText(`Tax: ${usd(tax)}`);
    await expect(checkoutPage.totalLabel).toHaveText(`Total: ${usd(subtotal + tax)}`);
  });

  await test.step('Finalizar la compra', async () => {
    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete\.html$/);
    await expect(checkoutPage.confirmationHeader).toHaveText('Thank you for your order!');
    await expect(loggedInInventory.cartBadge).toBeHidden();
  });
});
