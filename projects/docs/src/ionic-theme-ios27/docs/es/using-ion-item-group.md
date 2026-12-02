---
title: "Uso de ion-item-group"
sourceRevision: "f63ba00e34ee919ec1edda7334714afac1643584db875bcd4ea082da55660935"
---

# Uso de `ion-item-group` en listas inscritas

La mayoría de los marcadores de Ionic funcionan sin cambios. Cuando una `ion-list` utiliza `inset="true"`, envolver sus elementos en `ion-item-group` y mantener `ion-list-header` fuera del grupo.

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

[Ver estructura de la lista de comprobación con ESLint](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/eslint).

## ¿Por qué es necesario el wrapper?

Ionic normalmente le da al `ion-list` un fondo especial, lo que hace que el `ion-list-header` aparezca dentro de la misma superficie que los elementos. En el diseño de iOS 27, la cabecera y la superficie de los elementos se manejan por separado.

![Comparación de fondos de listas incrustadas que explica por qué es necesario usar ion-item-group](https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/c70beb9d1e5b39de696b2b2c47a3d9bc5ffcdfbe/screenshots/why-ion-list-inset.png)

Por lo tanto, el tema es:

- Hace que el fondo del `ion-list` sea transparente;
- applies the item surface to `ion-item-group`; and
- Deja `ion-list-header` fuera de esa superficie.

## Compartir el marcado con Material Design

`@rdlabo/ionic-theme-md3` admite el mismo marcado agrupado, por lo que se puede utilizar un mismo plantilla para ambos modos de Ionic.

Cuando una aplicación utiliza este paquete sin `@rdlabo/ionic-theme-md3`, es necesario importar el estilo de hoja de cálculo opcional para aplicar el mismo diseño agrupado en modo Material:

```css
@import '@rdlabo/ionic-theme-ios27/dist/css/md-ion-list-inset.css';
```

Para elementos de dos líneas y grupos de encabezados de secciones, consulte [Marcas y clases especiales](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/special-markup).
