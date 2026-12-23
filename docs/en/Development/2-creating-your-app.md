# Creating your app in the portal

Your app and its modules have to be in the portal before you can connect your app.

---

## Your app

1. Log in to the portal and go to **Development → My apps**.
2. Click **New app**.

    ![The My apps page, with the Development menu open](../assets/development/my-apps.png)

3. Enter a **Name** and **Description**.
4. Choose the **Watcher version** that belongs to the Watcher package you received. If you're not sure which one that is, ask us.
5. Optionally add an **Image link**, **Features** and translations. The image has to be on your own website, with a link that starts with `https://`.
6. Click **Create**.

![The form for a new app](../assets/development/new-app.png)

The portal creates an **App code** for your app. You need it to connect your app.

---

## Your modules

A module is one training in your app. Results are always saved for a module.

1. Go to **Development → My modules** and click **New module**.

    ![The My modules page, with the Development menu open](../assets/development/my-modules.png)

2. Enter a **Name** and choose the **App** it belongs to.
3. Choose the **Score type**, see below.
4. Set the **Score for silver** and **Score for gold**. Gold has to be higher than silver. A module that is practice only doesn't have these.
5. Click **Create**.

![The form for a new module](../assets/development/new-module.png)

Each module gets its own **Module code**, which never changes. You use it in your app to send results.

### Score types

The score type decides which score your app sends, and how the portal shows it:

| Score type | Use it for | Score | Silver and gold |
| --- | --- | --- | --- |
| **Percentage** | An exam in which students do the right steps | 0 to 100% | From 1 to 100 |
| **Points** | A game or exam in which students collect points | Points, without a maximum | In points, from 1 |
| **Multiple choice** | A test with questions that are right or wrong | 0 to 100% | From 1 to 100 |
| **Practice only** | A module without an exam | None | None |

Students can also practice modules of the first three types, without a score.

Choose the type before students use the module. You can change it later, but scores that were already saved aren't converted: 80% becomes 80 points. If your company set its own silver and gold limits for the module, those go back to the standard when you switch between percentages and points.

What your app has to send for each type is explained in [Sending results](6-sending-results.md#what-to-send-for-each-score-type).

---

## Give students the module

Students can only save results for modules they have. Open **View modules** for a student, click **Manage modules** and add your module. Students who have all modules get new ones automatically.

![Choosing the modules of a student](../assets/development/manage-modules.png)

---

## Your API key

Your app uses an API key to connect. You find it in the portal under **Development → API key**, where you can show it (3) and copy it (4). One key works for all your apps, but every app also has its own app code.

![The API key page, with the Development menu open](../assets/development/api-key.png)

We create the key for you. Do you need a new one, for example because someone else has seen it? Please contact us.

**Keep the key secret.** It gives access to the headsets, students and results of your company:

- Don't put it in your code, and don't send it by e-mail or chat.
- Don't add the key file that Unity makes in [Setting up Unity](3-setting-up-unity.md#enter-your-api-key-and-app-code) to a public repository. The key in it is only scrambled, not safely locked away.
