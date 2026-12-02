---
title: "Pruebas de capturas de pantalla de extremo a extremo"
sourceRevision: "36c551fdceca8117e6a2c28a49f3b0e573a461d91a526be517018f0727c235a1"
---

# Pruebas de capturas de pantalla de extremo a extremo

Esta guía para el mantenedor explica cómo ejecutar la suite de pruebas visuales de Playwright para la demostración iOS26. La suite cubre todas las entradas declaradas en `demo/e2e/screenshot.spec.ts`, tanto en modo claro como en modo oscuro. Las variantes de superposición se generan a partir de los arreglos compartidos en `demo/src/app/overlay-types.ts`.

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
npm run test:e2e:update   # Regenerate intentional baseline changes
```

Para reproducir el entorno Linux utilizado por el CI, ejecute las variantes de Docker desde `demo/`:

```bash
npm run test:e2e:docker
npm run test:e2e:docker:update
```

Los comandos de Docker utilizan la imagen Playwright fijada en `demo/package.json`.

## Revisar un fallo

La falta de coincidencia en la captura de pantalla puede ser una regresión o un cambio visual intencional. Antes de actualizar un límite base:

1. Inspeccione las imágenes reales, las esperadas y las diferencias en `demo/test-results/`.
2. Verifique la ruta afectada tanto en modo claro como en modo oscuro.
3. Confirme que el cambio en el componente es intencional.
4. Regenere la línea base con `npm run test:e2e:update`, o utilice la variante en Docker cuando se realice el rendimiento del CI.

El informe HTML se guarda en `demo/playwright-report/` y puede abrirse con:

```bash
npx playwright show-report
```

## Añadir cobertura

Al agregar una ruta de demostración o una variante de superposición, actualice `demo/e2e/screenshot.spec.ts` y regenere las líneas base relevantes. Comente los cambios en las líneas base solo después de revisar la diferencia visual.

Las solicitudes de pull request que apuntan a `main` o `ios26` ejecutan el flujo de trabajo E2E en `.github/workflows/e2e-pull_request.yml`; las push a cualquier rama ejecutan `.github/workflows/e2e-main.yml`. GitHub genera el ref de fusión de la solicitud de pull request en relación con la rama objetivo, por lo que una solicitud de pull request `ios26` comienza con las instantáneas de iOS 26. Los cambios en las instantáneas que se cometen intencionalmente en la solicitud de pull request se prueban como parte del resultado de la fusión. La orden `/update-screenshots` carga el procedimiento de actualización de la rama objetivo de la solicitud de pull request y comete las instantáneas regeneradas en la rama de la solicitud de pull request.
