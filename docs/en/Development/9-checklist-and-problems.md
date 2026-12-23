# Checklist and problems

Use the checklist before you start using your app. If something doesn't work, look at the problems below it.

---

## Checklist

Before you start using your app, check that:

- If you use your own headsets: the registration screen opens on a new headset, and you can press its buttons.
- The headset has the right name in the Watcher, and you see the live view.
- Your app shows the right student, language and modules.
- An exam result and a practice result of more than 30 seconds appear in the portal, with the right student, score and steps.
- A result you made without internet appears after you connect and restart the app.
- Your API key isn't in your code or in a public repository.

---

## Problems

| Problem | What to check |
| --- | --- |
| **"Invalid API key or Application ID"** | Copy both again from the portal, without spaces. The application ID is the **App code**, not a module code. |
| **"Setup Required" when you press Play** | There is no key file yet. See [Setting up Unity](3-setting-up-unity.md#enter-your-api-key-and-app-code). |
| **Nothing from the Watcher in Play mode** | It only starts when your project is set to Android. |
| **The registration screen doesn't open** | Turn on **Auto-Show Setup on Unregistered Devices** and build again. A headset that is already registered doesn't show it. |
| **The screen has no text** | Import the TextMesh Pro essentials, see [Setting up Unity](3-setting-up-unity.md#install-the-watcher-package). |
| **The buttons don't react** | Check the `PlayerHands` tag, the collider, the rigidbody and the layers, see [Setting up Unity](3-setting-up-unity.md#prepare-your-project). |
| **Your own headset isn't in the list** | Add it in the portal first. Headsets that are already registered aren't in the list. |
| **"Unknown application ID!"** | The app code is wrong, or the app was deleted in the portal. |
| **"Version missing."** | Fill in a **Version** in the player settings. |
| **Unity can't find `BackendService`** | Your scripts are in their own assembly definition. See [Using student data](5-using-student-data.md). |
| **A result isn't in the portal** | Check the module code, that a student is selected for the headset, that the student has the module, and that a practice lasted at least 30 seconds. |
| **A result has a score of 0** | Send the score that belongs to the score type of the module: `score` for **Points**, `scorePercentage` for **Percentage** and **Multiple choice**. See [Sending results](6-sending-results.md#what-to-send-for-each-score-type). |
| **The headset isn't in the Watcher** | Put the headset and the computer on the same network. Guest networks often block devices from seeing each other. |
| **The live view is blank** | Check that your VR camera has the **MainCamera** tag. |
