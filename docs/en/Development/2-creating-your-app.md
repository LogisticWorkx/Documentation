# Creating your app in the portal

Your app and its modules have to be in the portal before you can connect your Unity project.

---

## Your app

1. Log in to the portal and go to **Development → My apps**.
2. Click **New app**.
3. Enter a **Name** and **Description**.
4. Choose the **Watcher version** that belongs to the package file you received. If you're not sure which one that is, ask us.
5. Optionally add an **Image link**, **Features** and translations. The image has to be on your own website, with a link that starts with `https://`.
6. Save the app.

The portal creates an **App code** for your app. You need it in Unity.

---

## Your modules

A module is one training in your app. Results are always saved for a module.

1. Go to **Development → My modules** and click **New module**.
2. Enter a **Name** and choose the **App** it belongs to.
3. Set the **Score for silver** and **Score for gold**, from 1 to 100.
4. Save the module.

Each module gets its own **Module code**, which never changes. You use it in your app to send results.

---

## Give students the module

Students can only save results for modules they have. Open **View modules** for a student, click **Manage modules** and add your module. Students who have all modules get new ones automatically.

---

## Your API key

Your app uses an API key to connect. You find it in the portal under **Development → API key**, where you can show and copy it. One key works for all your apps, but every app also has its own app code.

We create the key for you. Do you need a new one, for example because someone else has seen it? Please contact us.

**Keep the key secret.** It gives access to the headsets, students and results of your company:

- Don't put it in your code, and don't send it by e-mail or chat.
- Don't add the key file that Unity makes in [Setting up Unity](3-setting-up-unity.md#enter-your-api-key-and-app-code) to a public repository. The key in it is only scrambled, not safely locked away.
