---
title: "Uso de ion-item-group"
sourceRevision: "cf42c4c83670a9128eafecfa9ec8f91412ddc4b83902958f5ab7c1d75ceee683"
---

# Uso de `ion-item-group` en listas inscritas

El tema MD3 utiliza la misma estructura de lista inserida que `@rdlabo/ionic-theme-ios27`, lo que permite que un mismo plantilla funcione en todos los modos de Ionic. Cuando una `ion-list` utiliza `inset="true"`, encierre sus elementos dentro de `ion-item-group` y mantenga `ion-list-header` fuera del grupo.

Los ejemplos utilizan marcado de componentes web neutrales con respecto al framework. En React o Vue, utilice la sintaxis equivalente de componentes y propiedades.

```html
<ion-list inset="true">
  <ion-list-header><ion-label>Connections</ion-label></ion-list-header>
  <ion-item-group>
    <ion-item>...</ion-item>
    <ion-item>...</ion-item>
  </ion-item-group>
</ion-list>
```

No se requiere un envoltorio para las listas que no utilizan `inset="true"`.

[Ver estructura de la lista de comprobación con ESLint](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/eslint).

## ¿Por qué es necesario el wrapper?

La estructura compartida mantiene `ion-list-header` separado de la superficie de los elementos. Esto coincide con el diseño de iOS 27, mientras que permite a MD3 estilizar el mismo marcado sin necesidad de utilizar plantillas específicas para cada plataforma.

Por lo tanto, el tema es:

- Hace que el fondo del `ion-list` sea transparente;
- applies the item surface to `ion-item-group`; and
- Deja `ion-list-header` fuera de esa superficie.

Para elementos de dos líneas y grupos de encabezados de secciones, consulte [Marcado especial](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/special-markup).

## Dimensionamiento y sobreescrituras

Las filas agrupadas en MD tienen una altura mínima de 56px, o 72px si contienen un radio.
Control. Los elementos de dos líneas utilizan un título de 16px, una nota de 14px y un relleno de bloque de 16px; sus
La altura crece con el contenido. Los títulos utilizan la misma altura de línea que los textos normales.
Items, por lo que una nota de apoyo no aumenta el espacio entre las líneas de título envueltas. Las listas de inserción con encabezado utilizan un encabezado de sección de 56px y
Hay espacios de 2px entre las filas agrupadas. Mantén el encabezado fuera de `ion-item-group`.

Utilice las variables CSS públicas de Ionic en la hoja de estilo de su aplicación, después del tema:

```css
ion-item.app-setting {
  --min-height: 64px;
}
```

Una altura mínima no corta el texto largo. Evite usar alturas fijas de filas o posiciones específicas.
Las transformaciones tienen como objetivo compensar el tipo de letra de un dispositivo específico. El tipo de letra estándar de Ionic.
La nota de pie de página (`slot="end"`) y la etiqueta de radio/selector APIs conservan su significado.
El [estilo de fuente predeterminado en CSS](android-settings.md#default-font-css-only) se respeta en la aplicación.
Sobreescrituras de fuentes. El texto de la fila sigue las métricas normales del navegador, sin compensación por píxeles de dispositivo.
