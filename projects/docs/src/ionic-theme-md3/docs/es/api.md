---
title: "API"
sourceRevision: "8868c3791565f6f13ccf4b4e622f4e8493fcccb751d251e3a2745d3725d93dee"
headingAliases:
  "colores-din%C3%A1micos": "android-dynamic-color"
  "alternar-iconos-de-estado": "iconos-de-estado-del-interruptor"
  "preconfiguraci%C3%B3n-de-configuraci%C3%B3n-del-tema": "configuraci%C3%B3n-predefinida-del-tema"
---

Referencia para la API de JavaScript exportada por `@rdlabo/ionic-theme-md3` v9.3.1. Los puntos de entrada CSS se encuentran documentados en el README.

## Animación

#### `function` mdTransitionAnimation

`(_: HTMLElement, opts: TransitionOptions) => Animation`

Construye la transición de navegación de Material Design 3 para Ionic.

## Android Dynamic Color

#### `function` enableDynamicColors

`(options: DynamicColorThemeOptions) => Promise<DynamicColorTheme>`

Aplica la paleta seleccionada al elemento raíz del documento. El controlador gestiona las propiedades de estilo en línea que genera y la clase del modo oscuro hasta que se liberan los recursos. Para la configuración, el ciclo de vida y el comportamiento de respaldo, consulte [Android Dynamic Color](/docs/dynamic-colors).

#### `function` materialToIonicColors

`(scheme: MaterialColorScheme) => IonicColorVariables`

Asigna los roles de color de Material a las variables CSS de Ionic.

#### `function` materialToMd3Colors

`(scheme: Partial<Record<MaterialColorRole, string>>) => IonicColorVariables`

Asigna los roles de color de Material que se hayan proporcionado a las variables CSS de MD3.

### Contratos de color públicos

El array público `materialColorRoles` enumera los roles compatibles. `MaterialColorRole` es el tipo de elemento de este array. El tipo `MaterialColorScheme` requiere los seis roles siguientes; otros roles son opcionales.

```ts
type MaterialColorRole = (typeof materialColorRoles)[number];
interface MaterialColorScheme extends Partial<Record<MaterialColorRole, string>> {
  primary: string;
  secondary: string;
  tertiary: string;
  error: string;
  surface: string;
  onSurface: string;
}
type DynamicColorScheme = {
  available: false;
  systemDark: boolean;
} | {
  available: true;
  systemDark: boolean;
  light: MaterialColorScheme;
  dark: MaterialColorScheme;
};
type ColorMode = 'system' | 'light' | 'dark';
type IonicColorVariables = Record<string, string>;
```

El controlador cambia el modo de color, actualiza el esquema y libera sus escuchadores y estilos asociados.

```ts
interface DynamicColorThemeOptions {
  getScheme: () => Promise<DynamicColorScheme>;
  listen?: (listener: () => void) => Promise<{
    remove(): Promise<void>;
  }>;
  mode?: ColorMode;
  document?: Document;
  onError?: (error: unknown) => void;
}
interface DynamicColorTheme {
  setMode(mode: ColorMode): void;
  refresh(): Promise<void>;
  destroy(): Promise<void>;
}
```

## Iconos de estado del interruptor

#### `function` applyToggleStateIcons

`(toggle: HTMLElement) => Promise<() => void>`

Añade los iconos de estado de Ajustes de Android a un interruptor de Ionic ya renderizado. Las etiquetas de encendido y apagado de Ionic tienen prioridad. La función devuelta retira los iconos añadidos. Consulte [Apariencia de Configuraciones de Android](/docs/android-settings).

## Configuración predefinida del tema

#### `constant` md3ThemeConfig

`IonicConfig`

Un objeto de configuración de Ionic listo para ser utilizado. Use la sintaxis de propagación con `md3ThemeConfig` en la inicialización de Ionic de su framework, y luego sobreescriba las propiedades individuales si es necesario. Consulte [Instalación del tema](/docs/setup) y [Configuración de temas](/docs/configuration).
