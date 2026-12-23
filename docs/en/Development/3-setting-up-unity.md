# Setting up Unity

Install the Watcher package in your Unity project, connect it to your app in the portal and prepare your project.

---

## Install the Watcher package

1. Open your project in Unity.
2. Go to **Assets → Import Package → Custom Package** and select the `.unitypackage` file you received from us. You can also drag the file into the **Project** window.
3. Leave everything selected and click **Import**.
4. Import the TextMesh Pro essentials with **Window → TextMeshPro → Import TMP Essential Resources**. Without them, the texts on the registration screen are missing.

You now have a **TrainingWorkx** menu in Unity. Do you get errors after importing? Check in the Package Manager that **Unity UI** and Unity's built-in modules are turned on.

Are your scripts in their own assembly definition? Then add **TrainingWorkx.Watcher.Runtime** to its **Assembly Definition References**. Otherwise Unity can't find `BackendService`.

---

## Enter your API key and app code

1. Switch your project to **Android** in the build settings.
2. Go to **TrainingWorkx → Watcher → Advanced → API Key Setup**.
3. Paste your key in **API Key**. You find it in the portal under **Development → API key**.
4. Paste your **App code** from the portal in **Application ID**.
5. Click **Setup API Key**.

Unity checks both with our server and then creates the file `Assets/Resources/watcher_api.bytes`. Until that file exists, you can't enter Play mode.

Did you get a new key? Do these steps again, build your app again and install it on all your headsets.

---

## Prepare your project

You don't have to add anything from the package to your scenes. The Watcher starts by itself with your app and stays active when you change scenes. Your project does need the following:

### Camera

The Watcher streams the main camera. Make sure your VR camera has the tag **MainCamera**, and that no other active camera has it.

### Hands

You only need this if you [register your own headsets](4-registering-a-headset.md#register-your-own-headset). That is done by touching buttons in VR. These buttons only react to objects with the tag **PlayerHands**:

1. Add a tag named exactly `PlayerHands` under **Edit → Project Settings → Tags and Layers**.
2. Give both hands or controllers an object with this tag, a small **Collider** and a **Rigidbody** with **Is Kinematic** turned on.
3. Make sure the layer of the hands can collide with the **UI** layer. The buttons are on that layer.

### Registration screen

This is also only for your own headsets. Turn on **TrainingWorkx → Watcher → Advanced → Auto-Show Setup on Unregistered Devices**. An unregistered headset then shows the registration screen when your app starts. If you leave it off, the screen only opens when someone selects the headset in the Watcher.

### Player settings

Under **Edit → Project Settings → Player → Android**:

- Fill in a **Version**. The portal shows which version is on each headset, and refuses an app without one.
- Set **Internet Access** to **Require**.
- Set **Write Permission** to **External (SDCard)**. The headset saves its registration in its Documents folder, so it's still there after you reinstall your app.
- Use **IL2CPP** as scripting backend and **ARM64** as target architecture.

Because of the package, Unity also adds the Android permissions for the camera, microphone and Bluetooth to your app, so the headset may ask for them. The live view doesn't need them.
