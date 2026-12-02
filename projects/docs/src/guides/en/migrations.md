# Migrations

Version-specific steps for upgrading an existing Native UI app.

## Upgrade from Capacitor 8 to 9

Replace the old Native UI plugin with its Capacitor 9 release in your app:

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@next
```

In imports, replace `@rdlabo/capacitor-native-ui` with `@webview-native-ui/capacitor-plugin`. Keep any subpath, such as `/core` or `/integration`.
