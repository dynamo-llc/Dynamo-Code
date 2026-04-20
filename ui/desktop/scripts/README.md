# dynamoy

Put `dynamoy` in your $PATH if you want to launch via:

```
dynamoy .
```

This will open dynamo GUI from any path you specify

# Unregister Deeplink Protocols (macos only)

`unregister-deeplink-protocols.js` is a script to unregister the deeplink protocol used by dynamo like `dynamo://`.
This is handy when you want to test deeplinks with the development version of dynamo.

# Usage

To unregister the deeplink protocols, run the following command in your terminal:
Then launch dynamo again and your deeplinks should work from the latest launched dynamo application as it is registered on startup.

```bash
node scripts/unregister-deeplink-protocols.js
```


