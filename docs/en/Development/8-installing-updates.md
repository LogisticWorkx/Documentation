# Installing updates

You update your app yourself. We let you know when there is a new Watcher package.

---

## Update your app

Raise the **Version**, build it again and install it the same way on every headset. Use the same package name and signing key each time, otherwise the headset refuses the update. See [Installing your app](4-registering-a-headset.md#install-your-app).

---

## Update the Watcher

The package in your app and the Watcher on the box have to match. When we send you a new package:

1. Delete the old Watcher package folder from your project. Keep the folder `Assets/Resources`, because your key is in there.
2. Import the new package in Unity, see [Setting up Unity](3-setting-up-unity.md#install-the-watcher-package).
3. Build your app and install it on your headsets.
4. In the portal, open your app under **Development → My apps**, choose the matching **Watcher version** and save.
5. Install the new Watcher from the Launcher on each box or computer.

**Newer version available** in the portal means there is a newer Watcher. You don't have to update straight away.
