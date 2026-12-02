---
title: "Configuración del tema"
sourceRevision: "bf27925774e3a25244c80e7c755c8e8e8731ead247ee37c373f2458d35910492"
---

# Configurar el tema de iOS 27

La [guía de configuración](setup.md) utiliza una hoja de estilo incluida y `ios27ThemeConfig`. Esta guía describe los valores por defecto, las modificaciones aplicadas por el desarrollador y las API de CSS y animación individuales. Las aplicaciones existentes pueden simplificar su configuración utilizando la [migración opcional](migration.md#optional-simplify-the-setup).

## Modo oscuro

Elija una hoja de estilo y carguela de forma global después del CSS base de Ionic. Cada hoja de estilo incluye la paleta de colores correspondiente a Ionic, las variables de tema predeterminadas, los estilos de componentes, los estilos de compatibilidad con Material Design y la variante de tema oscuro.

| Política de apariencia | Hoja de estilos                                    | Activación                               |
| ----------------- | --------------------------------------------- | ---------------------------------------- |
| Sistema            | `@rdlabo/ionic-theme-ios27/styles/system.css` | Apariencia del sistema.                       |
| Manual de usuario            | `@rdlabo/ionic-theme-ios27/styles/class.css`  | `ion-palette-dark` en el raíz del documento. |
| Siempre oscuro       | `@rdlabo/ionic-theme-ios27/styles/always.css` | Siempre activo.                           |

Para una apariencia basada en clases, la aplicación es la responsable del cambio de clase.

```ts
document.documentElement.classList.toggle('ion-palette-dark', dark);
```

Sustituya las importaciones de temas individuales y la importación de Ionic dark-palette por la hoja de estilo seleccionada, de modo que cada hoja de estilo se cargue una sola vez. Coloque las sobreescrituras de la variable CSS de la aplicación después de la hoja de estilo. Los controles nativos heredarán el aspecto resultante. Consulte [heredad del aspecto nativo](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/appearance).

## Componer hojas de estilo individuales

Se sigue soportando las importaciones de hojas de estilo individuales. Por ejemplo, el modo oscuro del sistema utiliza el siguiente orden después del CSS base de Ionic.

```css
@import '@ionic/core/css/palettes/dark.system.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/default-variables.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/md-remove-ios-class-effect.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27-dark-system.css';
```

Empareje la paleta de colores de Ionic y la variante oscura del tema según la misma política.

| Política      | Paleta Ionic bajo `@ionic/core/css/palettes/` | Variante de tema en `@rdlabo/ionic-theme-ios27/dist/css/` |
| ----------- | ----------------------------------------------- | --------------------------------------------------------- |
| Sistema      | `dark.system.css`                               | `ionic-theme-ios27-dark-system.css`                       |
| Manual de usuario      | `dark.class.css`                                | `ionic-theme-ios27-dark-class.css`                        |
| Siempre oscuro | `dark.always.css`                               | `ionic-theme-ios27-dark-always.css`                       |

La hoja de estilo de compatibilidad evita que las clases de utilidad específicas de iOS afecten a los componentes del Diseño Material. Para el estilo condicional de iOS 26/27 y combinaciones MD3, utilice la [composición de tema adaptativa](adaptive-themes.md) existente.

## Valores por defecto y anulaciones de la configuración

`ios27ThemeConfig` es un objeto de configuración de Ionic con `mode: 'ios'`, `iosTransitionAnimation`, `popoverEnterAnimation` y `popoverLeaveAnimation`. Se debe extender este objeto en la configuración de Ionic de la aplicación antes de su renderización. Las propiedades añadidas después de la extensión anulan los valores de configuración correspondientes, incluyendo valores explícitos como `undefined`.

```ts
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...ios27ThemeConfig,
  animated: false, // Application preference overrides Ionic's default.
  popoverEnter: undefined, // Use Ionic's default popover enter animation.
};
```

Una transición personalizada puede reemplazar `navAnimation` después de la expansión, utilizando la función de animación de la aplicación. Cree un nuevo objeto de configuración para las opciones de la aplicación, de modo que otros usuarios de la configuración compartida mantengan los valores predeterminados.

Proporcione este objeto al inicializador Ionic existente de la aplicación. Utilice `provideIonicAngular`, `setupIonicReact` o `app.use(IonicVue, ionicConfig)` según el framework utilizado. La [guía de configuración](setup.md#3-pass-theme-configuration-to-ionic) enumera las importaciones necesarias para cada framework.

### Preservar la selección de modo basado en plataforma

La configuración incluye el modo iOS y las animaciones para iOS. Una aplicación que selecciona su apariencia según la plataforma debería seleccionar toda la configuración antes de que Ionic se inicialice. Por ejemplo, esta aplicación utiliza el tema iOS 27 en iOS y los ajustes predeterminados del diseño Material de Ionic en otros lugares.

```ts
import { isPlatform } from '@ionic/core';
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...(isPlatform('ios') ? ios27ThemeConfig : { mode: 'md' as const }),
  animated: false, // Optional application setting, applied on both platforms.
};
```

Utilice la política de selección de modo existente de la aplicación cuando difiere de este ejemplo. Al cambiar únicamente `mode` después de configurar la configuración, se conservarán las propiedades de animación de iOS. Seleccione la configuración adecuada como un todo cuando tanto el modo como las animaciones deben cambiar. Las condiciones de capacidad del navegador y la selección de múltiples temas pueden mantener su [configuración adaptativa](adaptive-themes.md).

## Animaciones de cable de forma individual

Las exportaciones de animaciones individuales siguen estando disponibles para configuración manual.

```ts
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  mode: 'ios' as const,
  navAnimation: iosTransitionAnimation,
  popoverEnter: popoverEnterAnimation,
  popoverLeave: popoverLeaveAnimation,
  // animated: false,
};
```

La transición del tema ya coordina la interfaz nativa cuando está activada. Las aplicaciones que utilizan una transición personalizada pueden seguir las instrucciones del [adaptador de transición](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/migration#native-ui-transition-adapter). Los efectos adicionales de pestaña, segmento y búsqueda se describen en [animaciones](animation.md).
