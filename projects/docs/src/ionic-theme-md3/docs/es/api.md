---
title: "API"
sourceRevision: "8b90aa3e684fdc511bdebd5cb5d359937b9e33a762e950c7cbca34010fae8df6"
---

Referencia para la API de JavaScript exportada por `@rdlabo/ionic-theme-md3` v9.3.0. Los puntos de entrada CSS se encuentran documentados en el README.

## Animación

#### `function` mdTransitionAnimation

`(_: HTMLElement, opts: TransitionOptions) => Animation`

Construye la transición de navegación de Material Design 3 para Ionic.

## Colores dinámicos

#### `function` enableDynamicColors

`(options: DynamicColorThemeOptions) => Promise<DynamicColorTheme>`

Se aplica el esquema seleccionado a la raíz del documento. Este esquema posee las propiedades inline generadas y la clase oscura hasta que se realice la limpieza. Para información sobre configuración, ciclo de vida y comportamiento de fallo, consulte [Colores dinámicos de Android](/docs/dynamic-colors).

#### `function` materialToIonicColors

`(scheme: MaterialColorScheme) => IonicColorVariables`

Asignar los colores de los materiales a las variables CSS de Ionic.

#### `function` materialToMd3Colors

`(scheme: Partial<Record<MaterialColorRole, string>>) => IonicColorVariables`

Los mapas asignaron los colores del material a las variables CSS MD3.

### Contratos de color públicos

El arrayo público `materialColorRoles` enumera los roles compatibles. `MaterialColorRole` es el tipo de elemento de este array. Una `MaterialColorScheme` requiere los seis roles siguientes; otros roles son opcionales.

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

## Alternar iconos de estado

#### `function` applyToggleStateIcons

`(toggle: HTMLElement) => Promise<() => void>`

Se agregan iconos de estado de Configuraciones de Android a una opción de toggle en Ionic. Las etiquetas de encendido/apagado de Ionic tienen prioridad. La función devuelta elimina esta mejoría. Consulte [Apariencia de Configuraciones de Android](/docs/android-settings).

## Preconfiguración de configuración del tema

#### `constant` md3ThemeConfig

`IonicConfig`

Un objeto de configuración de Ionic listo para ser utilizado. Incluya el `md3ThemeConfig` en la inicialización de Ionic de su framework, y luego sobreescriba las propiedades individuales si es necesario. Consulte [Configuración de temas](/docs/setup) y [Configuración de temas](/docs/configuration).
