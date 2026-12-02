---
title: "Pruebas de capturas de pantalla de extremo a extremo"
sourceRevision: "3243fd490f863debf57d5e7974d310cfc70a9511efa4dc5b47186e978362703b"
---

# Pruebas de capturas de pantalla de extremo a extremo

Esta guía para el mantenedor explica cómo ejecutar la suite de pruebas visuales de Playwright para la demostración de Material Design 3. La suite cubre todas las entradas declaradas en `demo/e2e/screenshot.spec.ts`, tanto en modo claro como en modo oscuro. Las variantes de superposición se generan a partir de los arreglos compartidos en `demo/src/app/overlay-types.ts`.

## Ejecutar la suite

Primero, instale las dependencias de la demostración:

```bash
cd demo
npm install
```

Luego, elige la comandacon la que coincida con la tarea:

```bash
npm run test:e2e          # Run the suite
npm run test:e2e:ui       # Open Playwright UI mode
npm run test:e2e:debug    # Run with the Playwright debugger
# For accepted PR baseline changes, comment /update-screenshots on the PR.
```

Para reproducir el entorno Linux utilizado por el CI, ejecute las variantes de Docker desde `demo/`:

```bash
npm run test:e2e:docker
```

Los comandos de Docker utilizan la imagen Playwright fijada en `demo/package.json`.

## Revisar un fallo

La falta de coincidencia en la captura de pantalla puede ser una regresión o un cambio visual intencional. Antes de actualizar un límite base:

1. Inspeccione las imágenes reales, las esperadas y las diferencias en `demo/test-results/`.
2. Verifique la ruta afectada tanto en modo claro como en modo oscuro.
3. Confirme que el cambio en el componente es intencional.
4. Solicite `/update-screenshots` en el PR y revise el commit generado por el CI.
   Se pueden utilizar las operaciones locales `test:e2e:update` / `test:e2e:docker:update` para fines de investigación.
   En una sala de pago desechable; no cometa con esas imágenes locales como líneas base PR.

El informe HTML se guarda en `demo/playwright-report/` y puede abrirse con:

```bash
npx playwright show-report
```

## Añadir cobertura

Al agregar una ruta de demostración o una variante de superposición, actualice el archivo `demo/e2e/screenshot.spec.ts` y genere nuevamente las líneas base relevantes. Utilice el flujo de trabajo de actualización del CI y revise la diferencia visual comprometida.

Las solicitudes de pull ejecutan el flujo de trabajo E2E en `.github/workflows/e2e-pull_request.yml`; las push a `main` ejecutan `.github/workflows/e2e-main.yml`.

## Actualización de los límites de PR

Para un cambio intencional en la apariencia de la PR, envíe `/update-screenshots` en esa PR.
El flujo de trabajo verifica los permisos del colaborador y genera imágenes en el archivo fijo.
Conjunta el contenido del desarrollador y sella los cambios en la rama PR. Realiza la consulta de ese commit antes de continuar.
Continuando el trabajo. Revisar las imágenes modificadas en modo claro/oscuro y detectar cualquier cosa inesperada.
Cambios fuera del rango estándar. Las capturas de pantalla locales son artefactos de la investigación, no
Líneas de referencia de reemplazo para este flujo de trabajo.

## Vistas previas de la documentación del desarrollador

La página de documentación de la demostración se genera a partir de `docs/special-markup.md`. Después de editarla,
Ejecute `npm --prefix demo run docs:generate`, realice un commit con el contenido generado y verifique el resultado.
`/main/docs` está en ejecución en la demostración. `prestart` y `prebuild` también lo regeneran.
Guarde las instrucciones de configuración en las guías de usuario enlazadas y haga clic en el marcado de vista previa en la fuente.
Markdown; no edite `docs-content.generated.ts` a mano.
