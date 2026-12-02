---
title: "Android Dynamic Color"
sourceRevision: "3d9cdf6921c1c187a0a76004aa608a2d818d1828b1bd1dd1c689b53da7492e8e"
---

# Android Dynamic Color

<a id="android-dynamic-colors"></a>

Android Dynamic Color es una API de selección voluntaria. Lea la paleta Material You del dispositivo.
sin activar la proyección Native UI, cambiar el tema de la actividad o solicitar
Permisos de papel tapiz/almacenamiento. No es necesario utilizar Ionic para leer los colores. Local en la aplicación.
Las extensiones de SwiftUI/Compose siguen siendo experimentales; su estado es separado.

## Instalar e importar

Instale el plugin como una dependencia directa de la aplicación, sincronice y luego reconstruya el archivo.
Aplicación para Android. Actualizar JavaScript por separado no puede añadir un método nativo a una APK instalada.

```sh
npm install @webview-native-ui/capacitor-plugin@next
npx cap sync android
npx cap run android
```

Utilice el paquete root para funciones y tipos:

```ts
import {
  getDynamicColorScheme,
  addDynamicColorListener,
  materialColorRoles,
  type DynamicColorScheme,
  type MaterialColorScheme,
  type MaterialColorRole,
} from '@webview-native-ui/capacitor-plugin';
```

Los getter nativos y las exportaciones raíz están incluidos en la versión 2.1.3. Instalaciones anteriores, por ejemplo…
Como 2.1.1 necesita una actualización y una reconstrucción nativa. Esta guía describe la fuente actual.
API; la eliminación de la designación experimental entrará en vigor en la versión de lanzamiento.
Esta cambio. No se utilice el antiguo subruta del plugin `/dynamic-colors`.

## Leer un esquema

```ts
const result = await getDynamicColorScheme();
if (result.available) {
  const colors = result.systemDark ? result.dark : result.light;
  console.log(colors.primary, colors.onPrimary);
}
```

`getDynamicColorScheme(): Promise<DynamicColorScheme>` lee ambas apariencias en
Una llamada nativa. Devuelve una instantánea, no la almacena en caché y no aplica CSS.

| Plataforma               | Resultado:                                                           |
| ---------------------- | ---------------------------------------------------------------- |
| Android 12+ (API 31+)  | `{ available: true, systemDark, light, dark }`                   |
| Android 11 y anteriores | `{ available: false, systemDark }`                               |
| iOS / Web              | `{ available: false, systemDark }`, sin una lectura de puente nativo. |

`systemDark` es la marca que indica el modo nocturno en la configuración de Android. En iOS/Web, se trata de…
Desde `prefers-color-scheme: dark`, o es falso cuando `matchMedia` no está disponible.
Cuando `available` es falso, no existen propiedades `light` o `dark`. Mantén tu
La paleta existente de la aplicación. Las fallas de lectura nativas rechazan la promesa; son
No se ha convertido a `available: false`.

### Contrato de color

Cada `MaterialColorScheme` contiene cadenas opacas de seis dígitos `#RRGGBB`. Hexadecimal.
El caso de las letras no es importante. `primary`, `secondary`, `tertiary`, `error`.
`surface` y `onSurface` son obligatorios; las demás funciones son opcionales en el público.
Se debe elegir un tipo de datos que permita que los consumidores acepten esquemas parciales. La implementación actual en Android…
Devuelve los 46 nombres en `materialColorRoles` para cada apariencia:

- Roles de acento y primer plano, incluyendo contenedores primarios/secundarios/terciarios.
- Pares de error y error-container.
- Niveles de Surface, Surface-Container y前景 de Surface.
- Contorno (outline), variante de contorno (outlineVariant), capa de oscurecimiento (scrim) y roles de color inversos y fijos.

Utilice `MaterialColorRole` para el nombre de la función y `materialColorRoles` para enumerar las
Nombres compatibles. Se deben preservar los pares de fondo/frente, como `primary` y
Se utiliza `onPrimary` al renderizarlos. Los valores provienen de AndroidX Material 3 dinámico.
Esquemas de luz/oscuro; el plugin no regenera una paleta a partir de un solo color de semilla.
O exponer paletas tonales sin procesar. Los valores dependen de la paleta de color del sistema del dispositivo.

## Observa los cambios y realiza las correcciones necesarias.

`addDynamicColorListener(listener: () => void)` devuelve una promesa para un
`PluginListenerHandle` con `remove(): Promise<void>`.

Android notifica sobre cambios en el resumen de actividades y configuraciones. Una notificación
Significa **leer de nuevo**, no que los colores necesariamente hayan cambiado. No contiene nada
Es un esquema y no es una suscripción continua de cambio de fondo de pantalla. En iOS/Web…
La función devuelve un controlador no operativo y extraíble; observe la apariencia del navegador por separado.
Al implementar su propio controlador.

Regístrese antes de la lectura inicial para que cualquier cambio durante el inicio no se pierda:

```ts
const refresh = async () => {
  const result = await getDynamicColorScheme();
  // Apply or store result here, retaining your fallback when unavailable.
  console.log(result);
};
const handle = await addDynamicColorListener(() => {
  void refresh().catch(console.error);
});
try {
  await refresh();
} catch (error) {
  await handle.remove();
  throw error;
}

// During application teardown:
await handle.remove();
```

Para un controlador personalizado, coalesce las lecturas concurrentes y retiene el último dato válido.
Si falla la actualización, se utiliza la paleta. El controlador de Ionic a continuación se encarga de esos detalles.

## Aplique a Ionic

El plugin se encarga de adquirir los colores; el tema es responsable de la conversión y del ciclo de vida del CSS. No hay necesidad de llamar a nadie.
Es necesario utilizar `enableNativeUI()` u otra configuración de proyección.

```ts
import { getDynamicColorScheme, addDynamicColorListener } from '@webview-native-ui/capacitor-plugin';
import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';

const theme = await enableDynamicColors({
  getScheme: getDynamicColorScheme,
  listen: addDynamicColorListener,
  mode: 'system',
  onError: console.error,
});

// On a user appearance preference change:
theme.setMode('dark'); // 'light' and 'system' are also supported.

// During application teardown:
await theme.destroy();
```

Instale el tema MD3 e importe el archivo `dark.class.css` de Ionic en la hoja de estilos global.
No lo combine con `dark.system.css` ni `dark.always.css`. Inicialice uno de ellos.
Controlador por documento del navegador, una vez que el DOM esté disponible; no se debe ejecutar durante
Renderización en el servidor. Consulte la [guía de configuración y asignación de temas](/ionic-theme-md3/docs/dynamic-colors).
Para la configuración completa de la hoja de estilo, las reglas de reemplazo, los errores y el control de apariencia.

Las paletas de Ionic siguen siendo suficientes sin esta función. Las roles de Material enriquecen.
Tokenes opcionales, manteniendo las opciones de color de Ionic explícitas; por defecto, blanco.
Las superficies y las paletas de luz/media/oscuro separadas. Éxito y advertencia se mantienen.
Sus valores Ionic.

## Solución de problemas

- **Método nativo no implementado:** actualizar la dependencia del plugin, ejecutar Capacitor
  Sincronice, reconstruya e instale nuevamente la aplicación Android. Verifique también el binario nativo.
  La versión JavaScript.
- **Sin colores en iOS/Web/Android antiguo:** Se espera que aparezca `available: false`; mantén esto.
  Paleta existente. No se trata de una instalación fallida.
- **Los cambios en el papel tapiz no se reflejan de inmediato:** Lea de nuevo después de regresar.
  La aplicación, o se puede solicitar una actualización explícita. Las notificaciones están relacionadas con el ciclo de vida y la configuración.
  Las invalidaciones no son una garantía de que se produzca un evento inmediato de fondo de pantalla.
- **Los colores se han leído, pero el UI no ha cambiado:** Esta API no genera CSS. Conéctese.
  Un controlador de tema o aplicar los valores en tu propio renderizador.
