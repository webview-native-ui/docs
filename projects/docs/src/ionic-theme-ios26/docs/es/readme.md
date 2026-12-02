---
title: "Primeros pasos"
sourceRevision: "fe28a70dd3e5a307f1c8f967dd9abf34ad160f8ca54335f6c4913e5ef295d72c"
---

# Ionic Theme iOS26

Aplique el estilo de iOS 26 y las interacciones de Liquid Glass a los componentes Ionic.

[Configurar el tema](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/setup) · [Pruebe la demostración en el navegador](https://ionic-theme-ios26.rdlabo.dev/)

La guía de configuración muestra Ionic 9. En Ionic 8 (8.8.1 o posterior), las aplicaciones Angular importan `provideIonicAngular` desde `@ionic/angular/standalone`.

<!-- rdlabo-docs-pick -->

![Pantallas Ionic con tema iOS 26, con barra de tabuladores Liquid Glass, listas y controles](https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/ios26-v9.5.0/screenshots/ios26.png)

<!-- /rdlabo-docs-pick -->

## Instalación

```sh
npm install @rdlabo/ionic-theme-ios26
```

Siga la [guía de configuración](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/setup) para cargar la hoja de estilo y habilitar las animaciones de tema en su framework.

## Documentación

- [Configuración](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/configuration) — hojas de estilo individuales y opciones de animación.
- [Uso de ion-item-group](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/using-ion-item-group) — marcado necesario para listas inseridas.
- [Marcas y clases especiales](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/special-markup) — Marcas y clases de utilidad que se utilizan en el tema.
- [ESLint](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/eslint) — utilizado para verificar la estructura de listas con las reglas de ESLint.
- [Características](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/features) — Variables CSS, Liquid Glass, importes selectivos y modo oscuro.
- [Animación Experimental](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/experimental-animation) — barra de pestañas y efectos con búsqueda.
- [iOS 18](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/ios-18) — esta temática solo se carga en iOS 26.
- [Migración](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/migration) — Pasos opcionales para la adopción del envoltorio y actualizaciones específicas de la versión.

<!-- rdlabo-docs-omit -->

**Documentación completa:** [https://webview-native-ui.com/projects/ionic-theme-ios26](https://webview-native-ui.com/projects/ionic-theme-ios26)

## Desarrollo y Pruebas

### Construcción de módulos JavaScript

Mantener las importaciones relativas en la extensión de código de TypeScript sin necesidad de usar Ionic.
Estilo. La herramienta CLI `rdlabo-build-theme` compartida por `@rdlabo/ionic-theme-utils` utiliza
tsdown para resolver las importaciones al generar JavaScript ESM y declaraciones de tipo.
Las dependencias permanecen externas, y los archivos de origen no se reescriben.

Ejecute `npm run build && npm run test:esm` para compilar y verificar el archivo tarball de npm.
La herramienta CLI `rdlabo-check-esm` compartida. Se pueden importar puntos de entrada de JavaScript públicos.
En Node.js, sin un DOM; las operaciones UI todavía requieren un navegador o un entorno compatible.
Entorno nativo. El paquete solo incluye ESM.

### Aplicación de demostración

La misma demostración se implementa en ambas versiones de Ionic compatibles:

- [Demostración de Ionic 9](https://ionic-theme-ios26.rdlabo.dev) — Estándar
- [Demostración de Ionic 8](https://ionic8-theme-ios26.rdlabo.dev) — Compatibilidad

La carpeta `demo/` contiene la aplicación Angular que se utiliza en ambas implementaciones. Para ejecutarla localmente:

```bash
cd demo
npm install
npm start
```

### Pruebas de Regresión Visual

Utilizamos Playwright para el testing de regresión visual, a fin de asegurar un estilo consistente en todos los componentes. El conjunto de pruebas captura automáticamente capturas de pantalla de todas las rutas, tanto en modo claro como en modo oscuro.

#### Ejecución de Pruebas

```bash
cd demo

# Run all E2E tests
npm run test:e2e

# Run tests in UI mode (interactive)
npm run test:e2e:ui

# Debug tests
npm run test:e2e:debug

# Update baseline screenshots (when intentionally changing UI)
npm run test:e2e:update
```

### Canales de prelanzamiento

Una solicitud de pull abierta y no preliminar puede publicarse en la etiqueta de distribución `beta` de npm después de que sus flujos de trabajo `Lint`, `E2E Screenshot Tests Pull Request` y `Package Candidate` hayan pasado. El propietario o mantenedor del repositorio debe agregar un comentario cuyo cuerpo sea:

```text
/beta
```

La solicitud autoriza únicamente la SHA de la rama principal y la rama base que existían cuando se agregó el comentario. El flujo de trabajo vuelve a validar el permiso del propietario o mantenedor, la SHA de la rama principal y la rama base inmediatamente antes de la publicación. Cualquier nuevo commit o redirección invalida la solicitud; el nuevo estado debe pasar el proceso de prueba de CI y recibir un nuevo comentario del propietario o mantenedor en `/beta`. Se admiten pull requests que cambien un flujo de trabajo de bloqueo de lanzamiento. Los pull requests que cambien un flujo de trabajo de bloqueo de lanzamiento no pueden ser publicados en beta hasta que esos cambios en el flujo de trabajo se hayan implementado en la rama objetivo.

Las versiones beta utilizan `<base>-beta.pr<PR number>.sha<12-character SHA>`. La solicitud de cambios recibe un comentario que contiene la versión imutable y la orden exacta `npm install`.

Cuando una solicitud de fusión se fusiona en `main` o `ios26`, se publica automáticamente en las etiquetas npm y `beta` solo después de que `Lint`, `E2E Screenshot Tests` y `Package Candidate` tengan éxito para esa misma confirmación de fusión. Las push directas no publican un candidato. Los candidatos de fusión utilizan `<base>-beta.pr<PR number>.sha<12-character SHA>`, y la solicitud de fusión recibe la orden de instalación correspondiente.

El código candidato se construye en un flujo de trabajo de solo lectura, sin necesidad de publicar credenciales de npm. El flujo de trabajo de lanzamiento privilegiado nunca verifica ni ejecuta el código de las solicitudes de pull request; en cambio, vuelve a validar el flujo de trabajo de origen y la identidad del paquete, y luego publica únicamente el artefacto compactado e inmutable, con los scripts de ciclo de vida desactivados. El comentario de la commande install es una notificación de mejor esfuerzo independiente y no puede invalidar una publicación de npm exitosa.

Solo `npm run release` puede crear una etiqueta de lanzamiento. Las etiquetas estables de `ios26-vX.Y.Z` (lanzamientos principales, secundarios o de corrección) se publican en npm y `latest`; las etiquetas de revisión o antes del lanzamiento se publican en `next`. Ni `beta` ni `next` modifican la etiqueta de distribución npm o `latest`.

<!-- /rdlabo-docs-omit -->

<!-- rdlabo-docs-omit -->

## Maintainers: Personas encargadas de mantener y mejorar el software.

- [rdlabo](https://rdlabo.dev/)

<!-- /rdlabo-docs-omit -->
