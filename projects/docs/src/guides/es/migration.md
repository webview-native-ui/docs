---
title: 'Configuración recomendada'
sourceRevision: '73f5c91d77893e7cdb46a9448e970d48829ac376534132fcaa88be5926cf3eca'
---

# Configuración recomendada

En versiones anteriores tenías que configurar cada paquete por separado. Esta guía explica cómo adoptar la configuración recomendada para los temas y las funciones nativas que ya utilizas en tu aplicación Ionic.

Para la actualización desde Capacitor 8, comience por [Migraciones](/guides/migrations).

## 1. Comprueba los paquetes instalados

Usa Node.js 24 o posterior y una [aplicación con Capacitor 9](https://capacitorjs.com/docs/updating/9-0) para iOS 16 o posterior, o Android API 26 o posterior (compileSdk 37). Instala el plugin y el tema de iOS 27 desde `next`. En aplicaciones existentes, sustituye el paquete anterior y actualiza las importaciones. Engine 1.0.11 declara Capacitor 8 como dependencia par. Si usas la resolución estricta de npm, configura primero la [sobrescritura en la aplicación](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package).

Para una aplicación basada en Ionic 9 y Capacitor 9, enumere los temas y plugins instalados para seleccionar los paquetes que se actualizarán en el paso 2. Para Cordova, consulte la [guía de plugins de Cordova](/projects/cordova-native-ui/docs/readme).

```sh
npm ls @rdlabo/capacitor-native-ui @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-ios27 @rdlabo/ionic-theme-md3 @webview-native-ui/capacitor-plugin @erkamyaman/capacitor-foldable
```

## 2. Actualiza los paquetes que utilizas

Utilizando ese inventario, actualice únicamente los paquetes que ya se han utilizado. La orden combined-install es solo para esa configuración. Este paso termina con las dependencias actualizadas y el archivo de bloqueo; la configuración de origen existente aún no ha cambiado.

Para la aplicación combinada Ionic + Capacitor, actualice estos paquetes juntos, manteniendo Foldable en la versión principal 9. Para una aplicación solo de tema, actualice únicamente su tema instalado. Mantenga el archivo de bloqueo producido por npm. No cambie el framework, el tema ni el comportamiento nativo copiando cada comando alternativo.

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @rdlabo/ionic-theme-ios26@latest @rdlabo/ionic-theme-ios27@next @rdlabo/ionic-theme-md3@latest @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

Si su aplicación utiliza la interfaz de usuario nativa incluida en un tema de iOS 27 anterior, siga la [guía de migración de paquetes](/projects/ionic-theme-ios27/docs/migration#native-ui-package-separation).

## 3. Simplifica las importaciones sin cambiar la apariencia

Aplique esta diferencia de hoja de estilo solo si su grupo de clases antiguo coincide con la aplicación de su app. Deje la política system/always en lugar de esa cuando sea la política instalada. La política seleccionada no ha cambiado; solo se ha simplificado su composición de importación.

Aplicaciones que ya utilizan la paleta de colores de iOS 27 pueden reemplazar el siguiente grupo de configuraciones por una sola preconfiguración. Guárdese system.css para aplicaciones con temas gestionados por el sistema, y siempre.css para aplicaciones con un color oscuro constante. En la configuración combinada de iOS 26/27 + MD3, mantenga las importaciones y la única preconfiguración de iOS de [configuración de aplicación](/standard-setup); no agregue esta importación exclusiva de iOS 27 junto con las demás.

La configuración combinada de la aplicación mantiene las importaciones del sistema para ambos temas de iOS por defecto, preservando el comportamiento de luz/oscuridad que sigue el sistema operativo. Estas importaciones se mantienen durante una actualización solo para el tema. Solo la [tarea de configuración de apariencia](/guides/appearance) las cambia a importaciones de clases al agregar override de luz/oscuridad controlados por la aplicación; ese cambio de política está separado de la elección de los colores del dispositivo. La diferencia en la paleta de clases heredada utiliza ya una política manual y la preserva.

<!-- prettier-ignore -->
```diff:src/global.css
@@
 @import '@ionic/core/css/core.css';
- @import '@ionic/core/css/palettes/dark.class.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27-dark-class.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/md-remove-ios-class-effect.css';
+ @import '@rdlabo/ionic-theme-ios27/styles/class.css';
```

## 4. Actualiza el manejador de diseño existente

Si existe una llamada de callback para un dispositivo antiguo, cambie solo la asignación de importación y resolver de dicha llamada con este cambio. El escuchador mostrado es el contexto existente. De lo contrario, salte este paso. Al final, una suscripción existente aplica el resultado del resolver.

Si la aplicación asigna directamente getBarPlacement a edge e inset, reemplaza esa asignación dentro de su actual gestor de layoutChange. El resolver también proporciona toolbarTop. No agregue otra suscripción, cambie el ajuste de apariencia definido por la generación de OS, ni modifique manualmente la animación de navegación del preestablecido compartido iOS. Mantenga el inicio normal de Native UI en el shell de la aplicación.

Omita este paso si la aplicación no cuenta con integración para dispositivos.

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
- import { enableNativeUI } from '@rdlabo/capacitor-native-ui';
+ import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
 import { Foldable } from '@erkamyaman/capacitor-foldable';
+ import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
 import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

 export async function startLegacyUI(): Promise<void> {
   await enableNativeUI();
   const updateLayout = async () => {
-     const placement = await Foldable.getBarPlacement();
-     setVerticalBarsLayout({ edge: placement.edge, inset: placement.inset });
+     setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
   };
   void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
     .then(updateLayout)
```

## 5. Vuelve a compilar y comprueba el funcionamiento

Los cambios en la fuente aplicables ya se han realizado. Se realiza la compilación desde el directorio de la aplicación y se ejecutan únicamente las órdenes de destino para las características nativas existentes. Las aplicaciones solo para navegador/tema se completan después de sus comprobaciones web. Las aplicaciones nativas se completan cuando las características utilizadas aún funcionan después de la reconstrucción, sincronización y reinicio; las opciones de Rails o extensiones no son nuevos requisitos previos.

Para una aplicación solo para navegador/tema, ejecute la compilación web y verifique el aspecto del tema seleccionado, la política de luz/oscuridad y la navegación. Eso completará la migración; puede saltar los pasos relacionados con Native UI y el diseño cuando esas funciones no estén disponibles. No se requiere ningún proyecto nativo ni dispositivo de tipo “rail”.

Para una aplicación con funcionalidades nativas, construya los recursos web y ejecute únicamente las órdenes para cada destino existente. Verifique las funcionalidades nativas que realmente utiliza la aplicación, los mismos gestores de contenido y navegación, incluyendo la cancelación. Pruebe los colores del dispositivo solo cuando esté instalado y sea compatible; de lo contrario, verifique el fallback en el dispositivo disponible. No se requieren extensiones personalizadas.

```sh
npm run build
```

### iOS

```sh
npx cap sync ios
npx cap open ios
```

### Android

```sh
npx cap sync android
npx cap open android
```

Para [Interfaz de usuario nativo con un tema existente](/projects/capacitor-native-ui/docs/ionic-vertical-bars), [HTML sin Ionic](/projects/capacitor-native-ui/docs/framework-independent), o [Cordova](/projects/cordova-native-ui/docs/readme), utilice esa integración en lugar de esta. [Elija otro ajuste](/#choose-setup) antes de cambiar la aplicación.
