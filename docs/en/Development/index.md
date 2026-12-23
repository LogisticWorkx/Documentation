# Connecting your own VR app

This guide is for developers who make their own VR app and want to use it with the Training Workx portal, Launcher and Watcher. You will connect your app, show it live on the box and send training results to the portal.

At the moment we support apps made with **Unity**. Support for **Unreal Engine** is coming soon.

---

## How it fits together

| Part | What it does |
| --- | --- |
| **Portal** | You manage your apps, modules, students and headsets here, and see the results. |
| **Your app** | Runs on the VR headset. You build it, install it and update it yourself. |
| **Watcher package** | A package from us that you add to your app. It connects the headset to the portal, gets the current student, sends results and streams the view of the headset. |
| **Watcher** | The program on the box or computer that shows what the student sees. |
| **Launcher** | Shows your app on the box or computer, and installs and starts the Watcher for it. |

The Launcher never installs your app on the headset. You do that yourself.

---

## What you need

- A portal account with the **company administrator** role, for a company with a Development license. You then see the **Development** menu in the portal.
- An **API key** and the **Watcher package** (a `.unitypackage` file). You get both from us, see [Need support?](../Troubleshooting/5-need-support.md).
- **Unity 6** with Android Build Support. We use Unity 6.3.
- A headset from us, or your own standalone Android headset such as a Meta Quest or PICO. It has to be in **Developer Mode**.
- The headset and the box or computer on the **same network**, with internet.

We use the Watcher with Unity's **Built-in Render Pipeline**. We haven't tested it with URP or HDRP. If your app uses one of those, check the live view early in your project.

---

## The steps

1. [Create your app and modules in the portal](2-creating-your-app.md)
2. [Set up your Unity project](3-setting-up-unity.md)
3. [Install your app on a headset](4-registering-a-headset.md)
4. [Get the student, language and modules](5-using-student-data.md)
5. [Send results](6-sending-results.md)
6. [Watch the headset live](7-watching-live.md)

After that, see [Installing updates](8-installing-updates.md) and [Checklist and problems](9-checklist-and-problems.md).

---

## When your license ends

You can still see your apps, modules and results in the portal, but you can't add, change or delete apps and modules anymore. Your apps also disappear from the Launcher. Please contact us if you want to continue.

---

## Questions?

We're happy to help. See [Need support?](../Troubleshooting/5-need-support.md) for our contact details. Never send your API key along.
