export interface Product {
  name: string;
  price: number;
}

export const products = {
  backpack: { name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99 },
} satisfies Record<string, Product>;

// Impuesto observado en el resumen de compra de SauceDemo (supuesto documentado).
export const TAX_RATE = 0.08;
