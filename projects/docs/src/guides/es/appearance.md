---
title: 'Añadir un selector de apariencia'
sourceRevision: '37887a9a5963416b81e624182183decdd98b715058a1c750da59a1194edbd2b2'
---

# Añadir un selector de apariencia

Añade dos interruptores, «Usar los colores del dispositivo» y «Modo oscuro», y aplica la apariencia elegida a toda la aplicación.

Comience con una aplicación que haya completado la configuración de [Ionic app](/standard-setup). Primero, prepare el comportamiento de apariencia compartida, y luego llévelo a cabo desde los cambios en la página de configuración.

## Configuraciones a añadir

Los toggles permiten elegir la fuente de la paleta y el aspecto claro/oscuro de forma independiente. Por ejemplo, los colores del dispositivo pueden utilizarse en modo claro, o los colores del tema predeterminado en modo oscuro.

| Configuración                  | En                                                                | Desactivado                               |
| ------------------------------ | ----------------------------------------------------------------- | ----------------------------------------- |
| Uso de colores en dispositivos | Utilizar los colores disponibles en el dispositivo en Android 12+ | Usar los ajustes predeterminados del tema |
| Modo oscuro                    | Oscuro                                                            | Light                                     |

## Haz que la aplicación elija el aspecto claro o oscuro.

Cambie a src/global.css y a src/native-ui.ts, que se crearon durante la configuración, en ese orden. Esto permite que la página de configuración cambie la apariencia de toda la aplicación.

### Cambie la hoja de estilo que controla el aspecto claro y oscuro.

El sistema.css instalado sigue el aspecto de OS. Reemplácelo por class.css para que la aplicación pueda elegir entre el modo claro o oscuro. class.css responde a la clase ion-palette-dark, que setMode añade o elimina según sea necesario.

Aplique la diferencia a su hoja de estilo global. Si Angular utiliza el archivo src/global.scss, cambie ese archivo.

<!-- prettier-ignore -->
```diff:src/global.css
@@
- @import '@rdlabo/ionic-theme-ios26/styles/system.css' supports(not (overflow-anchor: auto));
- @import '@rdlabo/ionic-theme-ios27/styles/system.css' supports(overflow-anchor: auto);
+ @import '@rdlabo/ionic-theme-ios26/styles/class.css' supports(not (overflow-anchor: auto));
+ @import '@rdlabo/ionic-theme-ios27/styles/class.css' supports(overflow-anchor: auto);
 @import '@rdlabo/ionic-theme-md3/styles/theme.css';
```

### Mantener los ajustes actuales en las variables.

En src/native-ui.ts, mantén las dos configuraciones en las preferencias. deviceColors controla los colores del dispositivo; dark controla el modo oscuro. El valor inicial de dark proviene de OS cuando la aplicación se inicia.

appearance almacena el objeto devuelto por enableDynamicColors. El siguiente cambio almacena ese resultado, de modo que los métodos setMode y refresh puedan utilizarse más adelante.

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
- import { Capacitor } from '@capacitor/core';
+ import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
@@
 import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';
+ import type { DynamicColorTheme } from '@rdlabo/ionic-theme-md3/dynamic-colors';
@@
 let startup: Promise<void> | undefined;
+ 
+ export type AppearancePreferences = {
+   deviceColors: boolean;
+   dark: boolean;
+ };
+ 
+ let appearance: DynamicColorTheme;
+ let preferences: AppearancePreferences = {
+   deviceColors: true,
+   dark: globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
+ };
```

### Aplique los ajustes cuando la aplicación se inicie.

Se pasa la opción inicial de luz/oscuro a enableDynamicColors y se almacena el resultado en appearance. Después del inicio, appearance.setMode cambia la apariencia de la aplicación entre luz y oscuridad, y appearance.refresh vuelve a seleccionar la paleta de colores.

Cuando los colores del dispositivo están desactivados, se debe rechazar la paleta de colores del dispositivo para que el tema utilice los valores predeterminados. En iOS, también se debe llamar a syncIOSSystemBars al inicio; está definido a continuación.

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
-   await enableDynamicColors({
-     getScheme: getDynamicColorScheme,
+   appearance = await enableDynamicColors({
+     mode: preferences.dark ? 'dark' : 'light',
+     getScheme: async () => {
+       const scheme = await getDynamicColorScheme();
+       return preferences.deviceColors
+         ? scheme
+         : { available: false as const, systemDark: scheme.systemDark };
+     },
     listen: addDynamicColorListener,
   });
@@
   if (Capacitor.getPlatform() === 'ios') {
+     await syncIOSSystemBars();
```

### Añada funciones para la página de configuración que llamen a

Añada estas funciones al final del mismo archivo.

- getAppearancePreferences devuelve los ajustes actuales, de modo que la página de ajustes pueda mostrar los valores iniciales de las opciones.
- setAppearancePreferences acepta una configuración modificada y la aplica al tema. Al cambiar una opción, se conserva el valor de la otra.
- syncIOSSystemBars hace que el texto y las iconos de la barra de estado de iOS coincidan con la apariencia de la aplicación, permitiendo que el reloj y la batería sean legibles incluso en pantallas oscuras.

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
       .catch(console.error);
   }
 }
+ 
+ export function getAppearancePreferences(): AppearancePreferences {
+   return { ...preferences };
+ }
+ 
+ export async function setAppearancePreferences(patch: Partial<AppearancePreferences>): Promise<void> {
+   const paletteChanged = patch.deviceColors !== undefined && patch.deviceColors !== preferences.deviceColors;
+   preferences = { ...preferences, ...patch };
+   await startNativeUI();
+   appearance.setMode(preferences.dark ? 'dark' : 'light');
+   if (paletteChanged) await appearance.refresh();
+   await syncIOSSystemBars();
+ }
+ 
+ async function syncIOSSystemBars(): Promise<void> {
+   if (Capacitor.getPlatform() !== 'ios') return;
+   await SystemBars.setStyle({
+     style: preferences.dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
+   });
+ }
```

La página de configuración ahora puede leer los valores actuales y cambiar la apariencia de la aplicación. Conecte estas dos operaciones a sus opciones de configuración.

## 2. Agregar dos opciones de configuración en la página de ajustes.

Añada dos elementos ion-item a la página de configuraciones existente, cada uno conteniendo un ion-toggle. Lea los valores iniciales con getAppearancePreferences, y luego transmita los cambios de toggle a setAppearancePreferences.

Aplique el ejemplo a su framework.

### Angular / Ionic 9

Inicializa el modelo de Signal Forms a partir de las preferencias actuales. Cuando se realiza un cambio de configuración, los llamados a efectos utilizan setAppearancePreferences para aplicar el cambio en la aplicación.

<!-- prettier-ignore -->
```diff:src/app/appearance.page.ts
@@
- import { Component } from '@angular/core';
+ import { Component, effect, signal } from '@angular/core';
+ import { form, FormField } from '@angular/forms/signals';
+ import { IonItem, IonToggle } from '@ionic/angular';
+ import { getAppearancePreferences, setAppearancePreferences } from '../native-ui';

 @Component({
   selector: 'app-appearance',
+   imports: [FormField, IonItem, IonToggle],
   template: `
     <section aria-label="Appearance">
       <h1>Appearance</h1>
+       <ion-item>
+         <ion-toggle [formField]="fields.deviceColors"
+           helperText="Uses device colors on supported Android 12+ devices; otherwise uses theme colors.">
+           Use device colors
+         </ion-toggle>
+       </ion-item>
+       <ion-item>
+         <ion-toggle [formField]="fields.dark">Dark mode</ion-toggle>
+       </ion-item>
     </section>
   `,
 })
- export class AppearancePage {}
+ export class AppearancePage {
+   readonly model = signal(getAppearancePreferences());
+   readonly fields = form(this.model);
+ 
+   constructor() {
+     effect(() => {
+       void setAppearancePreferences(this.model()).catch(console.error);
+     });
+   }
+ }
```

### React

Se pasa el valor actual a “checked”. onIonChange proporciona el nuevo valor en event.detail.checked; se pasa ese valor a setAppearancePreferences. También se actualiza el estado de la página, de modo que su interruptor muestre el mismo valor.

<!-- prettier-ignore -->
```diff:src/Appearance.tsx
@@
+ import { useState } from 'react';
+ import { IonItem, IonToggle } from '@ionic/react';
+ import {
+   getAppearancePreferences,
+   setAppearancePreferences,
+   type AppearancePreferences,
+ } from './native-ui';
+ 
 export default function Appearance() {
+   const [preferences, setPreferences] = useState(getAppearancePreferences);
+ 
+   function apply(patch: Partial<AppearancePreferences>): void {
+     setPreferences((current) => ({ ...current, ...patch }));
+     void setAppearancePreferences(patch).catch(console.error);
+   }
+ 
   return (
     <section aria-label="Appearance">
       <h1>Appearance</h1>
+       <IonItem>
+         <IonToggle
+           checked={preferences.deviceColors}
+           onIonChange={(event) => apply({ deviceColors: event.detail.checked })}
+           helperText="Uses device colors on supported Android 12+ devices; otherwise uses theme colors."
+         >Use device colors</IonToggle>
+       </IonItem>
+       <IonItem>
+         <IonToggle checked={preferences.dark}
+           onIonChange={(event) => apply({ dark: event.detail.checked })}>Dark mode</IonToggle>
+       </IonItem>
     </section>
   );
 }
```

### Vue

Se pasa el valor actual como “checked”. ionChange proporciona el nuevo valor en event.detail.checked; se pasa este valor a setAppearancePreferences y se actualiza el estado de la página almacenado por reactive.

<!-- prettier-ignore -->
```diff:src/Appearance.vue
@@
 <script setup lang="ts">
+ import { reactive } from 'vue';
+ import { IonItem, IonToggle } from '@ionic/vue';
+ import {
+   getAppearancePreferences,
+   setAppearancePreferences,
+   type AppearancePreferences,
+ } from './native-ui';
+ 
+ const preferences = reactive(getAppearancePreferences());
+ 
+ function apply(patch: Partial<AppearancePreferences>): void {
+   Object.assign(preferences, patch);
+   void setAppearancePreferences(patch).catch(console.error);
+ }
+ 
+ function updateDeviceColors(event: CustomEvent<{ checked: boolean }>): void {
+   apply({ deviceColors: event.detail.checked });
+ }
+ 
+ function updateDark(event: CustomEvent<{ checked: boolean }>): void {
+   apply({ dark: event.detail.checked });
+ }
 </script>

 <template>
   <section aria-label="Appearance">
     <h1>Appearance</h1>
+     <ion-item>
+       <ion-toggle :checked="preferences.deviceColors" @ionChange="updateDeviceColors"
+         helper-text="Uses device colors on supported Android 12+ devices; otherwise uses theme colors.">
+         Use device colors
+       </ion-toggle>
+     </ion-item>
+     <ion-item>
+       <ion-toggle :checked="preferences.dark" @ionChange="updateDark">Dark mode</ion-toggle>
+     </ion-item>
   </section>
 </template>
```

La aplicación comparte estos valores, por lo que volver a abrir la página de configuraciones los mantiene. Este ejemplo no los conserva. Reiniciar la aplicación o cargar completamente el navegador activa los colores del dispositivo e inicializa el modo oscuro según la configuración actual de OS. Mientras la aplicación está en ejecución, sigue el valor de conmutación, incluso si el aspecto de OS cambia.

## 3. Cambie los ajustes y verifique el resultado.

En el navegador, inicie el servidor de desarrollo y recargue la página. Para las aplicaciones nativas, ejecute npm run build y npx cap sync ios o npx cap sync android según el target, luego vuelva a compilar y lance la aplicación.

Primero, active y desactive el modo oscuro. El fondo y el texto en toda la aplicación deben cambiar entre el modo oscuro y el claro.

En dispositivos Android 12+ compatibles, también cambie a la opción “Usar colores del dispositivo”. Cuando esta opción está activada, se utilizan los colores del dispositivo; cuando está desactivada, se utilizan los valores predeterminados del tema. Cambie la fondo de pantalla y vuelva a la aplicación para verificar que los colores se actualicen mientras la opción está activada. En iOS, navegadores y dispositivos Android no compatibles, se utilizan los valores predeterminados del tema para ambas opciones.

Intente todas las cuatro combinaciones: al cambiar la fuente de la paleta debe preservarse el modo claro/oscuro, y al cambiar el modo claro/oscuro debe preservarse la fuente de la paleta. Vuelva a abrir la página de configuraciones y verifique que ambas opciones todavía estén visibles.

En iOS, verifique la luz de OS con la aplicación oscura y la combinación opuesta; el reloj y la batería deben seguir siendo legibles. Si se está conectando una persistencia existente, actualice SystemBars al restablecer las preferencias y verifique nuevamente después de reiniciar.

Para las aplicaciones que imprimen o exportan PDFs, verifique si los cambios en la paleta de colores o en el modo claro/oscuro afectan los colores de salida. Utilice una paleta de impresión separada cuando sea necesario. Verifique los ajustes reales y las pantallas principales de la aplicación.

Consulte la [referencia de colores dinámicos](/projects/capacitor-native-ui/docs/dynamic-colors) para conocer los mapas de colores.
