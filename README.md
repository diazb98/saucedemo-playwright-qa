# Automatización E2E de SauceDemo con Playwright

Reto técnico de QA Automation: diseño de tres escenarios de prueba sobre [SauceDemo](https://www.saucedemo.com/) y automatización de dos de ellos.

## Alcance

| ID | Escenario | Tipo | Estado |
|---|---|---|---|
| TC01 | Compra completa con cálculo correcto del total | Positivo, E2E | Automatizado |
| TC02 | Acceso denegado a un usuario bloqueado | Negativo | Automatizado |
| TC03 | Campos obligatorios en el checkout | Regla de validación | Manual |

El detalle de cada uno está en [documentacion/escenarios-de-prueba.md](documentacion/escenarios-de-prueba.md).

Fuera de alcance: pruebas de API, rendimiento, seguridad del servidor, accesibilidad, regresión visual y otros navegadores.

## Herramientas y versiones

| Herramienta | Versión usada |
|---|---|
| Node.js | 26.13.1 (`package.json` pide 22 o superior; solo se probó con 26) |
| npm | 11.20.0 |
| Playwright Test | 1.66.1 |
| TypeScript | 7.1.2 |
| dotenv | 18.0.10 |
| Navegador | Chromium 161.0.8219.4 |

Las pruebas se ejecutaron en Windows 10.

## Prerrequisitos

- Node.js y npm.
- Git.
- Acceso a internet, porque se prueba la aplicación pública.

## Instalación

Desde la carpeta del repositorio clonado:

```bash
npm ci
npx playwright install chromium
```

Crear el archivo de variables de entorno:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Editar `.env` y completar `SAUCE_PASSWORD` con la contraseña que aparece en la pantalla de inicio de sesión de SauceDemo, bajo *Password for all users*.

| Variable | Obligatoria | Descripción |
|---|---|---|
| `SAUCE_PASSWORD` | Sí | Contraseña de práctica |
| `BASE_URL` | No | Ambiente a probar. Por defecto, `https://www.saucedemo.com` |

## Ejecución

| Comando | Qué hace |
|---|---|
| `npm test` | Ejecuta las pruebas sin mostrar el navegador |
| `npm run test:headed` | Ejecuta mostrando el navegador |
| `npm run test:ui` | Abre el modo interactivo de Playwright |
| `npx playwright test --grep "@smoke"` | Ejecuta solo las pruebas de smoke |
| `npm run typecheck` | Revisa los tipos de TypeScript |

## Reporte y evidencia

```bash
npm run report
```

Abre el reporte HTML de la última ejecución (se cierra con `Ctrl+C`). Cuando una prueba falla, se guardan además captura, video y traza en `test-results/`.

El reporte y las trazas muestran los valores escritos en los formularios, incluida la contraseña. Con credenciales reales no deben publicarse.

Ejemplo de una ejecución correcta:

![Reporte con dos pruebas aprobadas](documentacion/evidencia/reporte-ejecucion.png)

## Integración continua

[El flujo de GitHub Actions](.github/workflows/e2e.yml) instala las dependencias, revisa los tipos y ejecuta las pruebas en Ubuntu con Node.js 24. Se activa con cada push a `main`, en los pull requests y manualmente.

- Requiere el secreto `SAUCE_PASSWORD` en el repositorio. Los pull requests desde forks no reciben secretos.
- Publica como artefacto el resumen JUnit, no el reporte HTML ni las trazas, para no exponer los datos escritos.

## Arquitectura

```text
├── documentacion/          Escenarios y evidencia
├── data/                   Usuarios, productos y comprador
├── fixtures/test.ts        Page Objects y sesión iniciada
├── pages/                  Page Objects
├── tests/                  TC01 y TC02
├── playwright.config.ts    Configuración de ejecución
├── .env.example            Plantilla de variables
└── package.json            Dependencias y comandos
```

## Decisiones técnicas

- **Page Object Model:** concentra los locators y las acciones. Las aserciones quedan en las pruebas.
- **Fixtures:** cada prueba recibe solo lo que necesita. `loggedInInventory` entrega la sesión iniciada.
- **Locators:** por rol y placeholder, o por `data-test` con `getByTestId`. No se usa XPath ni clases CSS.
- **Sincronización:** se usan las esperas automáticas de Playwright y aserciones que reintentan. No hay esperas fijas.
- **Aislamiento:** cada prueba tiene su propio contexto de navegador, por lo que pueden ejecutarse en paralelo.
- **Datos:** separados de las pruebas. La contraseña no está en el código.
- **Reintentos:** ninguno en local y uno cuando existe la variable `CI`.

## Escenarios automatizados

Se eligieron por impacto, estabilidad y resultado verificable.

- **TC01** ([código](tests/tc01-compra-completa.spec.ts)): valida contador, productos y precios del carrito, subtotal, impuesto, total y confirmación.
- **TC02** ([código](tests/tc02-usuario-bloqueado.spec.ts)): valida el mensaje de bloqueo y que tampoco se puede entrar al inventario por URL directa.

TC03 queda como siguiente candidato por tener menor impacto.

## Supuestos

- El impuesto es del 8 %. Se dedujo del resumen de compra; no hay una regla de negocio documentada.
- Los nombres y precios de los productos se mantienen estables.
- Los datos del comprador son ficticios.

## Limitaciones

- Depende de una aplicación pública: una caída o un cambio en ella afecta los resultados.
- Solo se ejecuta en Chromium.
- La integración continua depende de la aplicación pública, así que una caída externa la hace fallar.
- Los locators por texto fallarían si la interfaz cambiara de idioma.

## Mejoras futuras

- Automatizar TC03 como prueba parametrizada.
- Publicar en CI un reporte navegable que no exponga los datos escritos.
- Añadir Firefox y WebKit.
- Reutilizar la sesión con `storageState` si la suite crece.
- Añadir lint y formato automático.

## Recursos externos e inteligencia artificial

- [Documentación de Playwright](https://playwright.dev/docs/intro)
- [SauceDemo](https://www.saucedemo.com/)

**IA utilizada:** Claude Code (modelo Claude Sonnet 5.6, de Anthropic). Se usó para analizar el reto, proponer los escenarios, generar el código y la documentación, y ejecutar verificaciones.

**Validación:** compilación con TypeScript, ejecución repetida de las pruebas (5 veces cada una) y un fallo provocado para comprobar que TC01 detecta un precio incorrecto.
