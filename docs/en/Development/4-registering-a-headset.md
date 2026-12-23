# Installing your app

Install your app on a headset. Do you use a headset from us? Then you can start using your app right away. You only have to register a headset if it's your own.

---

## Install your app

The easiest way is with **SideQuest**, a free program for your computer:

1. Build your app as an **APK**.
2. Install the desktop app of [SideQuest](https://sidequestvr.com/) on your computer and open it.
3. Connect the headset with a USB-C cable and allow USB debugging in the headset. SideQuest shows that the headset is connected.
4. Drag the APK into the SideQuest window and wait until it's installed.

While you're developing, you can also use **Build And Run** in Unity, or `adb`:

```
adb install -r YourApp.apk
```

---

## Register your own headset

Skip this step for headsets from us. You register your own headset once:

1. In the portal, go to **Training → Devices**, click **•••** and choose **Register own device**.

    ![The Devices page, with Register own device in the menu](../assets/development/register-device.png)

2. Enter a **Name**, choose the **Type** of headset and click **Create**.
3. Start your app on the headset.
4. Choose the name of the headset on the registration screen and confirm.

After you close the registration screen, the current scene is loaded again. Your other apps on the same headset use the same registration.

A new headset gets one of your students automatically. Choose the right student in the portal before you test, otherwise the results are saved for someone else.

To register a headset again, choose **Register device again** for it under **Training → Devices** and choose its name again on the headset.

---

## Testing in Unity

In Play mode, your computer counts as a headset too. Add a separate device for it in the portal, and register it once in Play mode by touching the buttons with your hands in VR. Until then, your app gets no student data and results aren't saved.
