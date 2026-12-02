---
title: "Migración"
sourceRevision: "9d19a05d8d1d58ccdb7b77346a83366ed4af95adae5c5d1b7320322b84b9c849"
---

# Migración

Revisar cada sección que sea más nueva que la versión que se está instalando actualmente, en orden ascendente. Por ejemplo, al actualizar de 1.x a 9.0.0, complete los pasos de migración de 2.0.0 antes de revisar 9.0.0.

Las secciones con versión listan los cambios que requieren actualizaciones en el código de la aplicación o en la configuración. La simplificación de la configuración a continuación es opcional.

## Opcional: simplifica la configuración.

La hoja de estilos del tema y `md3ThemeConfig` ofrecen una configuración más sencilla. Los componentes individuales ya existentes…
Los caminos de la hoja de estilo y las exportaciones de animaciones siguen siendo compatibles. Las aplicaciones pueden adoptar esto.
La hoja de estilo del tema y el objeto de configuración funcionan de forma independiente.

### Reemplaza las importaciones de la hoja de estilos del tema.

```diff
 @import '@ionic/core/css/palettes/dark.system.css';
- @import '@rdlabo/ionic-theme-md3/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
+ @import '@rdlabo/ionic-theme-md3/styles/theme.css';
```

Mantén la paleta de colores oscuros de Ionic que tu aplicación ya selecciona. El ejemplo utiliza
Apariencia del sistema; las aplicaciones controladas por clase y siempre en modo oscuro mantienen su...
La paleta correspondiente. Mantén los estilos base de Ionic antes de estas importaciones y
Se aplican sobre ellos. MD3 proporciona una hoja de estilo de tema compartida por estos modos.

### Sustituir la conexión de la animación

Para una aplicación que ya utiliza el modo Material Design, reemplace la configuración manual de la siguiente manera.

```diff
- import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

- const ionicConfig = {
-   mode: 'md' as const,
-   navAnimation: mdTransitionAnimation,
- };
+ const ionicConfig = {
+   ...md3ThemeConfig,
+   // animated: false,
+ };
```

Pase el objeto al iniciador de tu framework existente. Configuración de la temática.
Establece `mode: 'md'` y la transición MD3 correspondiente. Para una aplicación que elige
Por plataforma, elija la configuración para el modo seleccionado:

```ts
import { isPlatform } from '@ionic/core';
import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  ...(isPlatform('ios') ? { mode: 'ios' as const } : md3ThemeConfig),
  // animated: false,
};
```

La aplicación es la que determina el modo de selección. Se puede mantener un modo explícito existente seleccionando
La configuración del tema correspondiente. Coloque los ajustes de la aplicación después del texto, así que…
Las animaciones personalizadas tienen prioridad, incluyendo una indicación explícita.
`navAnimation: undefined` es la transición predeterminada de Ionic. Ver [setup](setup.md).
Para las importaciones de framework y la [configuración](configuration.md) de las API individuales.
Y la selección de temas combinados. Android Dynamic Color continúa utilizando Ionic.
[Paleta basada en clases](dynamic-colors.md).

## Migración a 9.2.0: Alineación de los ajustes de Android

No es necesaria la migración de plantillas. Revisa el CSS de la aplicación para compensar esto.
Dimensiones del tema anterior antes de adoptar esta actualización:

| Componente                   | Tema anterior                                | Tema actualizado                               |
| --------------------------- | --------------------------------------------- | ------------------------------------------- |
| Opción estándar             | Pista de 52×32px, pulgada de imagen de 24px                     | Pista de 52×28px, pulgada de pulgar                   |
| Título de la barra de herramientas regular       | 20px; 4px espacio a partir de los controles principales. | Línea de 22px / 28px; relleno inicial de 12px        |
| Título de elemento en inserción de dos líneas   | 18.4px, peso 500                            | 16px, peso 400; nota 14px                 |
| Altura mínima del elemento agrupado | 48px                                          | 56px; Las filas que contienen controles de radio son de 72px.   |
| Listas incrustadas con encabezados          | Margen/espaciado adicional para la lista                | Título de 56px; sin margen/espaciado adicional en el bloque. |

Estos son los valores por defecto de la temática, no las alturas del contenido fijas. Envoltorio y aplicación
Las sobrerreglas de tamaño siguen estando disponibles. Consulte [list size](using-ion-item-group.md#sizing-and-overrides).
Y [Configuraciones de Android para el aspecto](android-settings.md) para ejemplos.

La demostración ya no asocia automáticamente iconos de cruz/verificación. Aplicaciones que
Llamar explícitamente a `applyToggleStateIcons` para mantener ese comportamiento; eliminar la llamada y ejecutar.
Se trata de una opción de limpieza si se desea un cambio sin iconos. La función `enableOnOffLabels` de Ionic sigue activa.
Soportado.

El tema principal ahora incluye su fuente MD por defecto en CSS. Cargúelo después del núcleo de Ionic.
Estilos. Las opciones existentes `--ion-font-family` mantienen prioridad; cuando no hay aplicación
La fuente está configurada; el navegador utiliza la fuente Google Sans Flex local, si está disponible, y luego la fuente normal.
Pila de respaldo. No se requiere ningún ayudante de fuente de TypeScript ni ninguna hoja de estilo adicional. Compruebe
Soporte para el ajuste del texto en dispositivos y localizaciones compatibles; los fuentes no se incluyen en el paquete.

Los iconos de retroceso siguen siendo gestionados por Ionic. Los colores nombrados, la asignación a Material You y
Las sobreescrituras de iconos por botón conservan su significado.

## Migración a 9.0.0

La versión 9 alinea la versión principal del tema con Ionic Framework 9. No introduce cambios drásticos adicionales, aparte de los que están documentados en las secciones de migración anteriores.

Tanto Ionic 8 como Ionic 9 siguen siendo compatibles. La versión 9 requiere `@ionic/core >=8.8.0 <10`.

## Migración a 2.0.0

### Cambie el nombre de `.header-item-group` a `.item-group-header`.

La clase para un `ion-item-group`, utilizada como encabezado de sección, ha sido renombrada para mantener la coherencia con el elemento al que modifica. Reemplace toda ocurrencia de `.header-item-group` en los plantillas y estilos de la aplicación.

```diff
- <ion-item-group class="header-item-group">
+ <ion-item-group class="item-group-header">
    ...
  </ion-item-group>
```

La clase antigua ya no está estilizada por el tema. Este cambio de nombre también aplica a los marcadores compartidos con `@rdlabo/ionic-theme-ios26`.
