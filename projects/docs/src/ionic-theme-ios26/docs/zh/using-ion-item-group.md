---
title: "使用 ion-item-group"
sourceRevision: "d39cfa1e477a2252908fbbbc5ee53263268f38421ee8e7c158490dc2302bc002"
---

# 在内嵌列表中使用`ion-item-group`

大多数Ionic标记无需修改即可使用。当`ion-list`使用`inset="true"`时，将其项包裹在`ion-item-group`中，并将`ion-list-header`放在该组之外。

这些示例使用了与框架无关的 Web 组件标记。在 React 或 Vue 中，请使用相应的组件和属性语法。

```html
<ion-list inset="true">
  <ion-list-header><ion-label>Connections</ion-label></ion-list-header>
  <ion-item-group>
    <ion-item>...</ion-item>
    <ion-item>...</ion-item>
  </ion-item-group>
</ion-list>
```

对于不使用`inset="true"`的列表，不需要使用包装器。

[使用 ESLint 的检查列表结构](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/eslint)。

## 为什么需要这个包装器

Ionic通常会给`ion-list`设置背景色，这使得`ion-list-header`能够出现在与列表项相同的界面内。而iOS 26的布局则将标题和列表项分别进行展示。

![插图列表背景对比，展示了为什么需要 ion-item-group](https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/ios26-v9.5.0/screenshots/why-ion-list-inset.png)

因此，这个主题就是：

- 使内嵌的`ion-list`背景透明；
- 将 item surface 应用于 `ion-item-group`；并且
- 将 `ion-list-header` 放在该表面之外。

## 将标记与Material Design共享

`@rdlabo/ionic-theme-md3`支持相同的分组标记，因此一个模板可以用于Ionic模式和其他模式。

当应用程序在没有`@rdlabo/ionic-theme-md3`的情况下使用此包时，需要导入可选的样式表，以在 Material 模式下应用相同的分组布局。

```css
@import '@rdlabo/ionic-theme-ios26/dist/css/md-ion-list-inset.css';
```

对于两行项目和部分标题组，请参见[特殊标记和类别](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/special-markup)。
