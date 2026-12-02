# Migrations

Version-specific steps for upgrading an existing Native UI app.

## Upgrade from Capacitor 8 to 9

Check the versions installed in your app before upgrading. If the app will stay on Capacitor 8, keep the 2.x line of the legacy plugin.

```sh
npm ls @capacitor/core @rdlabo/capacitor-native-ui @webview-native-ui/capacitor-plugin
```

## Upgrade the native projects

Follow the [Capacitor 9 upgrade guide](https://capacitorjs.com/docs/updating/9-0) for each installed platform. Complete the platform upgrade before installing the preview packages.

## Replace the legacy plugin

For the plugin and the iOS 27 theme, use the npm next channel. Follow the [package migration steps](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package) to update dependencies, imports and any manually linked native projects.

## Sync and verify

Build the web assets, sync each installed platform and relaunch the app. Check that the sync output lists the new plugin once. To update an older stylesheet or layout handler, continue to [Recommended setup](/guides/migration).

```sh
npm run build
npx cap sync
```
