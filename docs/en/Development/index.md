---
title: Connecting your own VR app
hidden: true
search:
  exclude: true
---

# Connecting your own VR app

This guide is for Unity developers who make their own VR app and want to use it with the Training Workx portal, Launcher and Watcher. You will connect your app, show it live on the box and send training results to the portal.

---

## How it fits together

| Part | What it does |
| --- | --- |
| **Portal** | You manage your apps, modules, students and headsets here, and see the results. |
| **Your app** | Runs on the VR headset. You build it, install it and update it yourself. |
| **Watcher package** | A Unity package in your app. It registers the headset, gets the current student, sends results and streams the view of the headset. |
| **Watcher** | The program on the box or computer that shows what the student sees. |
| **Launcher** | Shows your app on the box or computer, and installs and starts the Watcher for it. |

The Launcher never installs your app on the headset. You do that yourself.

---

## What you need

- A portal account with the **company administrator** role, for a company with a Development license. You then see the **Development** menu in the portal.
- An **API key** and the **Watcher package file** (`.tgz`). You get both from us, see [Need support?](../Troubleshooting/5-need-support.md).
- **Unity 6** with Android Build Support. We use Unity 6.3.
- A standalone Android headset, such as a Meta Quest or PICO, in **Developer Mode**.
- The headset and the box or computer on the **same network**, with internet.

We use the Watcher with Unity's **Built-in Render Pipeline**. We haven't tested it with URP or HDRP. If your app uses one of those, check the live view early in your project.

---

## 1. Create your app and modules in the portal

### Your app

1. Log in to the portal and go to **Development → My apps**.
2. Click **New app**.
3. Enter a **Name** and **Description**.
4. Choose the **Watcher version** that belongs to the package file you received. If you're not sure which one that is, ask us.
5. Optionally add an **Image link**, **Features** and translations. The image has to be on your own website, with a link that starts with `https://`.
6. Save the app.

The portal creates an **App code** for your app. You need it in Unity.

### Your modules

A module is one training in your app. Results are always saved for a module.

1. Go to **Development → My modules** and click **New module**.
2. Enter a **Name** and choose the **App** it belongs to.
3. Set the **Score for silver** and **Score for gold**, from 1 to 100.
4. Save the module.

Each module gets its own **Module code**, which never changes. You use it in your app to send results.

### Give students the module

Students can only save results for modules they have. Open **View modules** for a student, click **Manage modules** and add your module. Students who have all modules get new ones automatically.

---

## 2. Your API key

Your app uses an API key to connect. You find it in the portal under **Development → API key**, where you can show and copy it. One key works for all your apps, but every app also has its own app code.

We create the key for you. Do you need a new one, for example because someone else has seen it? Please contact us.

**Keep the key secret.** It gives access to the headsets, students and results of your company:

- Don't put it in your code, and don't send it by e-mail or chat.
- Don't add the key file that Unity makes (step 4) to a public repository. The key in it is only scrambled, not safely locked away.

---

## 3. Install the Watcher package

1. Save the `.tgz` file in a fixed place, for example in a folder inside your Unity project. Unity keeps using the file, so don't delete it.
2. In Unity, open **Window → Package Manager** (in newer versions: **Window → Package Management → Package Manager**).
3. Click the **+** button and choose **Install package from tarball**.
4. Select the `.tgz` file.
5. Import the TextMesh Pro essentials with **Window → TextMeshPro → Import TMP Essential Resources**. Without them, the texts on the registration screen are missing.

You now have a **TrainingWorkx** menu in Unity.

---

## 4. Enter your API key and app code

1. Switch your project to **Android** in the build settings.
2. Go to **TrainingWorkx → Watcher → Advanced → API Key Setup**.
3. Paste your key in **API Key**.
4. Paste your **App code** from the portal in **Application ID**.
5. Click **Setup API Key**.

Unity checks both with our server and then creates the file `Assets/Resources/watcher_api.bytes`. Until that file exists, you can't enter Play mode.

Did you get a new key? Do these steps again, build your app again and install it on all your headsets.

---

## 5. Prepare your project

You don't have to add anything from the package to your scenes. The Watcher starts by itself with your app and stays active when you change scenes. Your project does need the following:

### Camera

The Watcher streams the main camera. Make sure your VR camera has the tag **MainCamera**, and that no other active camera has it.

### Hands

The student or trainer registers the headset by touching buttons in VR. These buttons only react to objects with the tag **PlayerHands**:

1. Add a tag named exactly `PlayerHands` under **Edit → Project Settings → Tags and Layers**.
2. Give both hands or controllers an object with this tag, a small **Collider** and a **Rigidbody** with **Is Kinematic** turned on.
3. Make sure the layer of the hands can collide with the **UI** layer. The buttons are on that layer.

### Registration screen

Turn on **TrainingWorkx → Watcher → Advanced → Auto-Show Setup on Unregistered Devices**. An unregistered headset then shows the registration screen when your app starts. If you leave it off, the screen only opens when someone selects the headset in the Watcher.

### Player settings

Under **Edit → Project Settings → Player → Android**:

- Fill in a **Version**. The portal shows which version is on each headset, and refuses an app without one.
- Set **Internet Access** to **Require**.
- Set **Write Permission** to **External (SDCard)**. The headset saves its registration in its Documents folder, so it's still there after you reinstall your app.
- Use **IL2CPP** as scripting backend and **ARM64** as target architecture.

Because of the package, Unity also adds the Android permissions for the camera, microphone and Bluetooth to your app, so the headset may ask for them. The live view doesn't need them.

---

## 6. Register a headset

1. In the portal, go to **Training → Devices** and click **Register own device** to add the headset.
2. Install and start your app on the headset.
3. Choose the name of the headset on the registration screen and confirm.

After you close the registration screen, the current scene is loaded again. Your other apps on the same headset use the same registration.

---

## 7. Get the student, language and modules

Put this script on an object in your lobby or menu:

```csharp
using System;
using System.Collections.Generic;
using UnityEngine;

public class StudentData : MonoBehaviour
{
    [Serializable]
    public class ModuleInfo
    {
        public string Key;          // the module code from the portal
        public bool HasPlayed;
        public float Highscore;
        public float SilverLimit;
        public float GoldLimit;
    }

    [Serializable]
    private class ModuleList
    {
        public List<ModuleInfo> Modules;
    }

    public string StudentNumber { get; private set; } = "";
    public string Language { get; private set; } = "";
    public List<ModuleInfo> Modules { get; private set; } = new List<ModuleInfo>();

    private void OnEnable()
    {
        BackendService.OnDeviceUserDataReceived += HandleUserData;

        // The Watcher asks for the data when the app starts. Ask again in scenes that open later.
        if (BackendService.SerialRecoveryComplete && !BackendService.SerialVerificationInProgress)
            Refresh();
    }

    private void OnDisable()
    {
        BackendService.OnDeviceUserDataReceived -= HandleUserData;
    }

    // Call this when you want to know the current student and modules, for example when your lobby opens
    public void Refresh()
    {
        BackendService.RequestDeviceUserData(DeviceIdentity.Serial, Application.version);
    }

    public bool HasModule(string moduleCode)
    {
        return Modules.Exists(module => module.Key == moduleCode);
    }

    private void HandleUserData(BackendService.SpectatorGetConnectIdResponse response)
    {
        // No answer: there is no internet. Use the data of the last time the headset was online.
        if (response == null && OfflineCacheManager.Singleton != null)
            response = OfflineCacheManager.Singleton.GetStoredUserInformation();

        if (response == null || !response.isSuccess || response.responseData == null)
        {
            Debug.LogWarning("No student data: " + (response != null ? response.foutmelding : "no connection"));
            return;
        }

        StudentNumber = response.responseData.currentUser;   // "Anonymous" when no student is selected
        Language = response.responseData.language;           // for example "Dutch" or "English"

        ModuleList list = JsonUtility.FromJson<ModuleList>(response.responseData.modulesString);
        Modules = list != null && list.Modules != null ? list.Modules : new List<ModuleInfo>();
    }
}
```

What to know about it:

- `StudentNumber` is the staff number of the student. It's `Anonymous` when no student is selected for the headset.
- `Language` is the English name of the language set for the student, such as `Dutch` or `English`. Without a student it's `Dutch`.
- `Modules` has all modules of the student, including those of other apps. Use `HasModule` with your own module codes.
- `Highscore` only means something when `HasPlayed` is true.
- The app isn't told when someone chooses another student in the portal. Call `Refresh` each time the student returns to your lobby.

### Switching students in your app

If the headset is linked to a class, you can let students choose their own name:

```csharp
using System.Collections.Generic;
using UnityEngine;

public class StudentSwitcher : MonoBehaviour
{
    [SerializeField] private StudentData studentData;

    public void LoadStudents()
    {
        BackendService.RequestPossibleUsers(DeviceIdentity.Serial, response =>
        {
            if (response == null || !response.isSuccess)
            {
                Debug.LogWarning("This headset can't switch students right now.");
                return;
            }

            List<string> studentNumbers = response.responseData;
            // Show these in your own menu, and call SelectStudent with the chosen one
        });
    }

    public void SelectStudent(string studentNumber)
    {
        BackendService.PostUserChange(DeviceIdentity.Serial, studentNumber, response =>
        {
            if (response != null && response.isSuccess)
                studentData.Refresh();   // get the modules and language of the new student
        });
    }
}
```

`RequestPossibleUsers` fails when the headset isn't linked to a class. For more information, see [Setting up students](../TrainingPortal/1-setting-up-students.md).

---

## 8. Send results

Send one result each time a student finishes a module:

```csharp
using System.Collections.Generic;
using UnityEngine;
using static BackendService;

public class ResultSender : MonoBehaviour
{
    [SerializeField] private string moduleCode;     // copy it from My modules in the portal

    private float startTime;

    private void Start()
    {
        startTime = Time.realtimeSinceStartup;
    }

    // An exam with a score from 0 to 100
    public void SendExam(int scorePercentage)
    {
        var result = CreateResult(true);
        result.scorePercentage = Mathf.Clamp(scorePercentage, 0, 100);

        // The steps of the module, shown with the result in the portal
        result.actions.Add(new DemoActionTransfer
        {
            Text = "Veiligheidsbril opgezet",
            TextEnglish = "Put on safety glasses",
            WasDone = true,
            CorrectOrderIndex = 0
        });
        result.actions.Add(new DemoActionTransfer
        {
            Text = "Machine uitgeschakeld",
            TextEnglish = "Switched off the machine",
            WasDone = false,                        // skipped
            CorrectOrderIndex = 1
        });
        result.feedback.Add("Remember to switch off the machine first.");

        BackendService.PostDemoResult(result);
    }

    // Practice: no score, and only saved from 30 seconds
    public void SendPractice()
    {
        BackendService.PostDemoResult(CreateResult(false));
    }

    private TransferDemoResultInputData CreateResult(bool isExam)
    {
        return new TransferDemoResultInputData
        {
            apiKey = BackendService.API_KEY,
            deviceSerialNumber = DeviceIdentity.Serial,
            moduleUniqueId = moduleCode,
            isExam = isExam,
            durationSeconds = Mathf.RoundToInt(Time.realtimeSinceStartup - startTime),
            language = "English",
            actions = new List<DemoActionTransfer>(),
            feedback = new List<string>()
        };
    }
}
```

Always fill in `apiKey` and `deviceSerialNumber`, as in the example. The package doesn't do that for you.

### Exam or practice

| | Exam (`isExam = true`) | Practice (`isExam = false`) |
| --- | --- | --- |
| **Score** | `scorePercentage`, from 0 to 100 | None |
| **Passed** | From 55%, unless your company has its own limit | Always |
| **Shortest duration** | None | 30 seconds, shorter ones aren't saved |

### Steps

Each item in `actions` is a step of the module. `Text` is the Dutch text and `TextEnglish` the English one; fill in both.

| In an exam | Shown as |
| --- | --- |
| `WasDone = true` | Done |
| `WasDone = true` and `IsWrongOrder = true` | Done in the wrong order |
| `WasDone = false` | Skipped |
| `IsExtraFeedback = true` | Extra feedback |

`CorrectOrderIndex` is the place of the step in the right order. In practice results, use `IsCorrect` to show that a step was done, and `Duration` for how long it took.

The texts in `feedback` are put behind each other without a space or new line, so add those yourself if you send more than one.

### Checking that it worked

`BackendService.OnDemoResultSubmitted` tells you if our server **received** the result. It doesn't tell you if the result was **saved**: it also reports success when, for example, the module code is wrong. While you're developing, always check in the portal that the result is there.

---

## 9. Without internet

The Watcher package handles this for you:

- **Results** that can't be sent are kept on the headset, up to 200. They're sent the next time your app **starts** with internet. The portal shows the time they were sent, not the time of the training.
- **Student data** from the last time online is kept as well. The script in step 7 uses it when there's no connection.

A headset has to be registered with internet. The live view works over the local network.

---

## 10. Watch the headset live

1. Start your app on the headset.
2. Open the **Launcher** on the box or computer and find your app.
3. Install the Watcher if the Launcher asks for it, and start it.
4. Select the headset and confirm.

The headset only streams while someone is watching it. You can change the quality in the settings of the Watcher.

The other controls in the Watcher, such as starting modules, skipping steps and changing the language, are made for our own training software. They don't work with your app, and you can't add your own.

---

## 11. Build and install your app

1. Build your app as an **APK** in Unity.
2. Connect the headset with a USB-C cable and allow USB debugging in the headset.
3. Install the APK, for example with **Build And Run** in Unity or with `adb`:

```
adb install -r YourApp.apk
```

To update your app, raise the **Version**, build it again and install it the same way on every headset. Use the same package name and signing key each time, otherwise the headset refuses the update.

---

## 12. Update the Watcher

The package in your app and the Watcher on the box have to match. When we send you a new package file:

1. Install the new file in Unity, as in step 3.
2. Build your app and install it on your headsets.
3. In the portal, open your app under **Development → My apps**, choose the matching **Watcher version** and save.
4. Install the new Watcher from the Launcher on each box or computer.

**Newer version available** in the portal means there is a newer Watcher. You don't have to update straight away.

---

## Checklist

Before you start using your app, check that:

- The registration screen opens on a new headset, and you can press its buttons.
- The headset has the right name in the Watcher, and you see the live view.
- Your app shows the right student, language and modules.
- An exam result and a practice result of more than 30 seconds appear in the portal, with the right student, score and steps.
- A result you made without internet appears after you connect and restart the app.
- Your API key isn't in your code or in a public repository.

---

## Troubleshooting

| Problem | What to check |
| --- | --- |
| **"Invalid API key or Application ID"** | Copy both again from the portal, without spaces. The application ID is the **App code**, not a module code. |
| **"Setup Required" when you press Play** | There is no key file yet. Do step 4 first. |
| **Nothing from the Watcher in Play mode** | It only starts when your project is set to Android. |
| **The registration screen doesn't open** | Turn on **Auto-Show Setup on Unregistered Devices** and build again. A headset that is already registered doesn't show it. |
| **The screen has no text** | Import the TextMesh Pro essentials (step 3). |
| **The buttons don't react** | Check the `PlayerHands` tag, the collider, the rigidbody and the layers (step 5). |
| **Your headset isn't in the list** | Add it in the portal first. Headsets that are already registered aren't in the list. |
| **"Unknown application ID!"** | The app code is wrong, or the app was deleted in the portal. |
| **"Version missing."** | Fill in a **Version** in the player settings. |
| **A result isn't in the portal** | Check the module code, that a student is selected for the headset, that the student has the module, and that a practice lasted at least 30 seconds. |
| **The headset isn't in the Watcher** | Put the headset and the computer on the same network. Guest networks often block devices from seeing each other. |
| **The live view is blank** | Check that your VR camera has the **MainCamera** tag. |

---

## When your license ends

You can still see your apps, modules and results in the portal, but you can't add, change or delete apps and modules anymore. Your apps also disappear from the Launcher. Please contact us if you want to continue.

---

## Questions?

We're happy to help. See [Need support?](../Troubleshooting/5-need-support.md) for our contact details. Never send your API key along.
