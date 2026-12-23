# Registering a headset

Install your app on a headset and register that headset in the portal. You only register a headset once.

---

## Install your app

1. Build your app as an **APK** in Unity.
2. Connect the headset with a USB-C cable and allow USB debugging in the headset.
3. Install the APK, for example with **Build And Run** in Unity or with `adb`:

```
adb install -r YourApp.apk
```

---

## Register the headset

1. In the portal, go to **Training → Devices** and click **Register own device** to add the headset.
2. Start your app on the headset.
3. Choose the name of the headset on the registration screen and confirm.

After you close the registration screen, the current scene is loaded again. Your other apps on the same headset use the same registration.
