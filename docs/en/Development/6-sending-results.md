# Sending results

The results your app sends are shown in the portal, just like those of our own training.

---

## Send a result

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

---

## Exam or practice

| | Exam (`isExam = true`) | Practice (`isExam = false`) |
| --- | --- | --- |
| **Score** | `scorePercentage`, from 0 to 100 | None |
| **Passed** | From 55%, unless your company has its own limit | Always |
| **Shortest duration** | None | 30 seconds, shorter ones aren't saved |

---

## Steps

Each item in `actions` is a step of the module. `Text` is the Dutch text and `TextEnglish` the English one; fill in both.

| In an exam | Shown as |
| --- | --- |
| `WasDone = true` | Done |
| `WasDone = true` and `IsWrongOrder = true` | Done in the wrong order |
| `WasDone = false` | Skipped |
| `IsExtraFeedback = true` | Extra feedback |

`CorrectOrderIndex` is the place of the step in the right order. In practice results, use `IsCorrect` to show that a step was done, and `Duration` for how long it took.

The texts in `feedback` are put behind each other without a space or new line, so add those yourself if you send more than one.

---

## Checking that it worked

`BackendService.OnDemoResultSubmitted` tells you if our server **received** the result. It doesn't tell you if the result was **saved**: it also reports success when, for example, the module code is wrong. While you're developing, always check in the portal that the result is there.

---

## Without internet

The Watcher package handles this for you:

- **Results** that can't be sent are kept on the headset, up to 200. They're sent the next time your app **starts** with internet. The portal shows the time they were sent, not the time of the training.
- **Student data** from the last time online is kept as well. The script in [Student data](5-using-student-data.md) uses it when there's no connection.

A headset has to be registered with internet. The live view works over the local network.
