---
title: "API"
sourceRevision: "20698e514a301ae6b7cdb44964a1f1a1fb6b1f4898ac452f64ec8f44c17da4e7"
---

Referencia para la API de JavaScript exportada por `@rdlabo/ionic-theme-ios26` v9.5.0. Los puntos de entrada para CSS y Sass siguen documentados en el README.

## Efectos

#### `function` registerTabBarEffect

`(targetElement: HTMLElement) => registeredEffect | undefined`

Registro del efecto de selección de liquid-glass para una barra de fichas Ionic.

#### `function` registerSegmentEffect

`(targetElement: HTMLElement) => registeredEffect | undefined`

Registro del efecto de selección de liquid-glass para un segmento Ionic.

#### `interface` registeredEffect

| Miembro        | Escribir         | Descripción:                                                    |
| ------------- | ------------ | -------------------------------------------------------------- |
| **`destroy`** | `() => void` | Elimina los escuchadores y los elementos de efecto creados durante el registro. |

#### `interface` EffectScales

| Propiedad         | Escribir     | Descripción:               |
| ------------ | -------- | ------------------------- |
| **`small`**  | `string` | Escala de efecto pequeña.       |
| **`medium`** | `string` | Escala de efecto medio.      |
| **`large`**  | `string` | Escala de efecto grande.       |
| **`xlarge`** | `string` | Escala de efecto extra grande. |

## Barra de pestañas buscables

#### `function` attachTabBarSearchable

`(ionTabBar: HTMLElement, ionFabButton: HTMLElement, ionFooter: HTMLElement) => TabBarSearchableFunction`

Se adjunta la transición de pestañas y barras que permite la búsqueda, y se devuelve su controlador de eventos.

#### `enum` TabBarSearchableType

| Miembro      | Valor     | Descripción:             |
| ----------- | --------- | ----------------------- |
| **`Enter`** | `"enter"` | Entra en modo de búsqueda. |
| **`Leave`** | `"leave"` | Deja el modo de búsqueda activo. |

#### `type alias` TabBarSearchableFunction

`(event: Event, type: TabBarSearchableType) => Promise<void>`

## Animaciones

#### `function` iosTransitionAnimation

`(navEl: HTMLElement, opts: TransitionOptions) => Animation`

Construye la transición de navegación para iOS del paquete.

#### `function` popoverEnterAnimation

`(baseEl: HTMLElement, opts?: any) => Animation`

Construye la animación de entrada del popover en iOS.

#### `function` popoverLeaveAnimation

`(baseEl: HTMLElement) => Animation`

Construye la animación de salida del popover de iOS.

## Preconfiguración de configuración del tema

#### `constant` ios26ThemeConfig

`IonicConfig`

Un objeto de configuración de Ionic listo para usar. Introduzca el `ios26ThemeConfig` en la inicialización de Ionic de su framework, y luego sobreescriba las propiedades individuales si es necesario. Consulte [Configuración de temas](/docs/setup) y [Configuración de temas](/docs/configuration).
