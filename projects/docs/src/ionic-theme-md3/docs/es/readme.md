---
title: "Primeros pasos"
sourceRevision: "2b0b4fa387f8d9ab5df77a621f1011bb3f9559dc7a44037fdb5886cee9bd6b29"
---

# Ionic Theme Material Design 3

Aplique el estilo de Material Design 3 a los componentes de Ionic, utilizando el mismo marcado que los temas para iOS.

[Configurar el tema](https://webview-native-ui.com/projects/ionic-theme-md3/docs/setup) · [Pruebe la demostración en el navegador](https://ionic-theme-md3.rdlabo.dev/)

La guía de configuración muestra Ionic 9. En Ionic 8 (8.8.0 o posterior), las aplicaciones Angular importan `provideIonicAngular` desde `@ionic/angular/standalone`.

<!-- rdlabo-docs-pick -->

![Tema Ionic MD3 con la paleta predeterminada de Ionic en Android 17](https://raw.githubusercontent.com/webview-native-ui/ionic-theme-md3/v9.3.0/screenshots/md3.png)

<!-- /rdlabo-docs-pick -->

## Instalación

Utilice la [guía de configuración](https://webview-native-ui.com/projects/ionic-theme-md3/docs/setup) para instalar el paquete e importar.
`@rdlabo/ionic-theme-md3/styles/theme.css`, y extienda `md3ThemeConfig` a tu
Opciones del inicializador Ionic existente. Se admite Ionic `>=8.8.0 <10`. Aplicaciones en Ionic anteriores a esta versión.
Las versiones pueden utilizar `@rdlabo/ionic-theme-md3@1.0.2`.

Para aplicaciones existentes, siga la [simplificación opcional de la configuración](https://webview-native-ui.com/projects/ionic-theme-md3/docs/migration#optional-simplify-the-setup).
Para archivos CSS individuales y configuraciones de animación, utilice [configuración](https://webview-native-ui.com/projects/ionic-theme-md3/docs/configuration).

<a id="android-settings-appearance"></a>
<a id="optional%3A-use-the-md3-and-ios-27-themes-together"></a>
<a id="optional-use-the-md3-and-ios-27-themes-together"></a>

## Documentación

- [Combinar MD3 y iOS 27](https://webview-native-ui.com/projects/ionic-theme-md3/docs/configuration#use-md3-and-ios-27-together) — compartir marcado entre los diferentes modos de Ionic.
- [Configuración](https://webview-native-ui.com/projects/ionic-theme-md3/docs/configuration) — hojas de estilo individuales, animaciones y selección de modos existentes.
- [Android Dynamic Color](https://webview-native-ui.com/projects/ionic-theme-md3/docs/dynamic-colors) — configuración opcional de Material You, aspecto claro/oscuro, ciclo de vida y asignación de roles.
- [Sistema de colores](https://webview-native-ui.com/projects/ionic-theme-md3/docs/color-system) — Valores predeterminados de la paleta de colores de Ionic, roles opcionales de Material y asignaciones de colores para componentes.
- [Configuración de Android: apariencia](https://webview-native-ui.com/projects/ionic-theme-md3/docs/android-settings) — Geometría predeterminada, configuraciones de fuentes CSS y personalización con Ionic.
- [Uso de ion-item-group](https://webview-native-ui.com/projects/ionic-theme-md3/docs/using-ion-item-group) — Marca de lista compartida para iOS 27 y MD3.
- [Marcado especial](https://webview-native-ui.com/projects/ionic-theme-md3/docs/special-markup) — combinaciones de componentes que se utilizan en la demostración y que se activan por opción.
- [ESLint](https://webview-native-ui.com/projects/ionic-theme-md3/docs/eslint) — utilizado para verificar la estructura de listas con las reglas de ESLint.
- [Migración](https://webview-native-ui.com/projects/ionic-theme-md3/docs/migration) — pasos opcionales para simplificar la configuración y actualizaciones específicas de la versión.

## Proyectos relacionados

Si necesita una implementación más completa de Material Design 3, también podría estar interesado en:

- **[md3-for-ionic](https://github.com/danielkleebinder/md3-for-ionic)** por danielkleebinder

> **Nota:** Este tema está diseñado específicamente para ser compatible con el enfoque de diseño de Ionic y `@rdlabo/ionic-theme-ios27`; no tiene como objetivo ser una recreación estricta y completa del formato MD3.

<!-- rdlabo-docs-omit -->

**Documentación completa:** [https://webview-native-ui.com/projects/ionic-theme-md3](https://webview-native-ui.com/projects/ionic-theme-md3)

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

- [Demostración de Ionic 9](https://ionic-theme-md3.rdlabo.dev) — Estándar
- [Demostración de Ionic 8](https://ionic8-theme-md3.rdlabo.dev) — Compatibilidad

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

# For a PR, request baseline updates with a /update-screenshots comment.
# Review the CI-generated changes before accepting them.
```

### Canales de prelanzamiento

Una solicitud de pull abierta y no preliminar puede publicarse en la etiqueta de distribución `beta` de npm después de que sus flujos de trabajo `Lint`, `E2E Screenshot Tests Pull Request` y `Package Candidate` hayan pasado. El propietario o mantenedor del repositorio debe agregar un comentario cuyo cuerpo sea:

```text
/beta
```

La solicitud autoriza únicamente la SHA de la cabecera del pull request que existía en el momento en que se agregó el comentario. El flujo de trabajo vuelve a validar el permiso del propietario o mantenedor y la SHA de la cabecera inmediatamente antes de la publicación. Cualquier commit nuevo invalida la solicitud, independientemente de su autor; la nueva SHA debe pasar el proceso de prueba CI y recibir un nuevo comentario del propietario o mantenedor `/beta`. Se admiten pull requests con bifurcación. Los pull requests que cambien un flujo de trabajo de bloqueo de lanzamiento no pueden ser publicados en beta hasta que esos cambios en el flujo de trabajo se implementen en `main`.

Las versiones beta utilizan `<base>-beta.pr<PR number>.sha<12-character SHA>`. La solicitud de cambios recibe un comentario que contiene la versión imutable y la orden exacta `npm install`.

Cuando una solicitud de fusión se fusiona en `main`, se publica automáticamente en las etiquetas npm, `beta` solo después de que `Lint`, `E2E Screenshot Tests` y `Package Candidate` tengan éxito para esa commit de fusión exacta. Las push directas a `main` no publican un candidato. Los candidatos de fusión utilizan `<base>-beta.pr<PR number>.sha<12-character SHA>`, y la solicitud de fusión recibe la orden de instalación exacta.

El código candidato se construye en un flujo de trabajo de solo lectura, sin necesidad de publicar credenciales de npm. El flujo de trabajo de lanzamiento privilegiado nunca verifica ni ejecuta el código de las solicitudes de pull request; en cambio, vuelve a validar el flujo de trabajo de origen y la identidad del paquete, y luego publica únicamente el artefacto compactado e inmutable, con los scripts de ciclo de vida desactivados. El comentario de la commande install es una notificación de mejor esfuerzo independiente y no puede invalidar una publicación de npm exitosa.

Solo `npm run release` puede crear una etiqueta de lanzamiento. Las etiquetas estables de `vX.Y.Z` (lanzamientos principales, secundarios o de corrección) se publican en npm y `latest`; las etiquetas de revisión o antes del lanzamiento se publican en `next`. Ni `beta` ni `next` modifican la etiqueta de distribución npm o `latest`.

<!-- /rdlabo-docs-omit -->

<!-- rdlabo-docs-omit -->

## Maintainers: Personas encargadas de mantener y mejorar el software.

- [rdlabo](https://rdlabo.dev/)

<!-- /rdlabo-docs-omit -->
