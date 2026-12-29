# Escenarios de prueba – SauceDemo

- **Aplicación:** https://www.saucedemo.com/
- **Credenciales:** usuarios y contraseña de práctica publicados en la pantalla de inicio de sesión. La contraseña no se guarda en el repositorio; se configura en la variable de entorno `SAUCE_PASSWORD`.

## Resumen

| ID | Nombre | Tipo | Prioridad | Decisión |
|---|---|---|---|---|
| TC01 | Compra completa con cálculo correcto del total | Positivo, E2E | Alta | Automatizar |
| TC02 | Acceso denegado a un usuario bloqueado | Negativo, seguridad funcional | Alta | Automatizar |
| TC03 | Campos obligatorios en el checkout | Regla de validación | Media | Manual por ahora |

## Criterio de priorización y automatización

La prioridad considera el impacto en el negocio si el comportamiento falla. Para automatizar se evalúa: impacto, frecuencia de regresión, estabilidad del flujo, resultado verificable de forma objetiva y costo de mantenimiento.

---

## TC01 – Compra completa con cálculo correcto del total

**Objetivo:** verificar que un usuario válido puede comprar dos productos y que los importes son correctos.

**Riesgo cubierto:** el cliente no puede completar la compra o se le cobra un importe incorrecto.

**Precondiciones:** sesión no iniciada y carrito vacío.

**Datos:**

| Dato | Valor |
|---|---|
| Usuario | `standard_user` |
| Productos | Sauce Labs Backpack ($29.99), Sauce Labs Bike Light ($9.99) |
| Comprador (ficticio) | Nombre `Ana`, apellido `Prueba`, código postal `15001` |

**Pasos:**

1. Abrir la aplicación e iniciar sesión.
2. Agregar los dos productos al carrito.
3. Abrir el carrito.
4. Seleccionar **Checkout**.
5. Completar los datos del comprador y seleccionar **Continue**.
6. Revisar el resumen de la compra.
7. Seleccionar **Finish**.

**Resultado esperado:**

- El contador del carrito muestra `2`.
- El carrito contiene exactamente los dos productos elegidos, con sus precios.
- `Item total` es **$39.98**, igual a la suma de los productos.
- `Tax` es **$3.20** y `Total` es **$43.18** (`Item total + Tax`).
- Se muestra `Thank you for your order!`.
- El contador del carrito desaparece.

**Clasificación:** prioridad alta. Funcional, positivo, E2E, parte de smoke y regresión.

**Decisión: automatizar.** Es el flujo principal del negocio, se repite en cada regresión y su resultado se puede verificar con precisión.

---

## TC02 – Acceso denegado a un usuario bloqueado

**Objetivo:** verificar que un usuario bloqueado no puede ingresar, ni por el formulario ni por URL directa.

**Riesgo cubierto:** una cuenta deshabilitada accede a la tienda.

**Precondiciones:** sesión no iniciada.

**Datos:** usuario `locked_out_user` con la contraseña de práctica.

**Pasos:**

1. Abrir la aplicación.
2. Ingresar el usuario y la contraseña.
3. Seleccionar **Login**.
4. Navegar directamente a `/inventory.html`.

**Resultado esperado:**

- Después del paso 3 se muestra `Epic sadface: Sorry, this user has been locked out.` y el usuario permanece en la pantalla de inicio de sesión.
- Después del paso 4 no se muestra el inventario; se redirige al inicio de sesión con el mensaje `Epic sadface: You can only access '/inventory.html' when you are logged in.`

**Clasificación:** prioridad alta. Funcional, negativo, control de acceso, regresión.

**Decisión: automatizar.** Es rápido, determinista y protege una regla de acceso que no debe romperse.

---

## TC03 – Campos obligatorios en el checkout

**Objetivo:** verificar que no se puede continuar la compra sin los datos del comprador.

**Riesgo cubierto:** pedidos registrados con datos incompletos.

**Precondiciones:** sesión iniciada con `standard_user`, un producto en el carrito y formulario de checkout abierto.

**Datos:** nombre `Ana`, apellido `Prueba`, código postal `15001`.

**Pasos:**

1. Con los tres campos vacíos, seleccionar **Continue**.
2. Ingresar solo el nombre y seleccionar **Continue**.
3. Ingresar también el apellido y seleccionar **Continue**.
4. Ingresar el código postal y seleccionar **Continue**.

**Resultado esperado:**

| Paso | Resultado |
|---|---|
| 1 | `Error: First Name is required` |
| 2 | `Error: Last Name is required` |
| 3 | `Error: Postal Code is required` |
| 4 | Se muestra el resumen de la compra |

**Clasificación:** prioridad media. Funcional, validación de formulario, regresión.

**Decisión: mantener manual por ahora.** Es automatizable y es el siguiente candidato, con un enfoque de datos (una prueba parametrizada). Se deja fuera porque su impacto es menor que el de TC01 y TC02.
