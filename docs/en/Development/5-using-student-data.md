# Using student data

Your app can ask which student is using the headset, in which language, and which modules that student has.

---

## Get the student, language and modules

Are your scripts in their own assembly definition? Then add **TrainingWorkx.Watcher.Runtime** to its **Assembly Definition References**. Otherwise Unity can't find `BackendService`.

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
- `HasPlayed` is also true when the student only practiced. `Highscore` is then 0.
- `Highscore`, `SilverLimit` and `GoldLimit` are percentages or points, depending on the [score type](2-creating-your-app.md#score-types) of the module. A module that is practice only has no score, so don't use them there.
- The app isn't told when someone chooses another student in the portal. Call `Refresh` each time the student returns to your lobby.

---

## Switching students in your app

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

`RequestPossibleUsers` fails when the headset isn't linked to a class or to all students. For more information, see [Setting up students](../TrainingPortal/1-setting-up-students.md).
