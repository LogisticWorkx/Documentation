# Sending results

The results your app sends are shown in the portal, just like those of our own training.

---

## Send a result

Send one result each time a student finishes a module. Which method you use depends on the [score type](2-creating-your-app.md#score-types) of the module:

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

    // Score type Percentage: a score from 0 to 100, with the steps of the module
    public void SendPercentage(int scorePercentage)
    {
        var result = CreateResult(true);
        result.scorePercentage = Mathf.Clamp(scorePercentage, 0, 100);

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

    // Score type Points: the points the student collected, with what they were given for
    public void SendPoints(int points)
    {
        var result = CreateResult(true);
        result.score = points;

        result.actions.Add(new DemoActionTransfer
        {
            Text = "Brandblusser gevonden",
            TextEnglish = "Found the fire extinguisher",
            IsCorrect = true,
            Score = 250                             // the points for this item
        });

        BackendService.PostDemoResult(result);
    }

    // Score type Multiple choice: a score from 0 to 100, with the questions
    public void SendMultipleChoice(int scorePercentage)
    {
        var result = CreateResult(true);
        result.scorePercentage = Mathf.Clamp(scorePercentage, 0, 100);

        result.actions.Add(new DemoActionTransfer
        {
            Text = "Wat doe je als eerste bij brand?",
            TextEnglish = "What do you do first in case of fire?",
            WasDone = true                          // true = right, false = wrong
        });

        BackendService.PostDemoResult(result);
    }

    // Score type Practice only, and practicing a module of another type.
    // There is no score, and it's only saved from 30 seconds.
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
            language = "English",                   // the language the student trained in
            actions = new List<DemoActionTransfer>(),
            feedback = new List<string>()
        };
    }
}
```

Always fill in `apiKey` and `deviceSerialNumber`, as in the example. The package doesn't do that for you.

---

## What to send for each score type

| Score type | `isExam` | Score | Passed |
| --- | --- | --- | --- |
| **Percentage** | `true` | `scorePercentage`, from 0 to 100 | From 55%, or from the gold limit if your company set its own for the module |
| **Points** | `true` | `score`, in points | Always |
| **Multiple choice** | `true` | `scorePercentage`, from 0 to 100 | From 55%, or from the gold limit if your company set its own for the module |
| **Practice only** | `false` | None | Always |

Fill in the right field: with `scorePercentage` in a module with points, or `score` in a module with a percentage, the result is saved with a score of 0.

Students can also practice a module of the first three types. Send that result with `isExam = false`, just like **Practice only**.

Results with `isExam = false` are only saved if they lasted at least 30 seconds. An exam has no shortest duration.

---

## Steps, points and questions

The items in `actions` are shown with the result in the portal. `Text` is the Dutch text and `TextEnglish` the English one; fill in both.

What an item is depends on the score type.

**Percentage**: the steps of the module. `CorrectOrderIndex` is the place of the step in the right order.

| Fill in | Shown as |
| --- | --- |
| `WasDone = true` | Done, with its place in the right order in front of it |
| `WasDone = true` and `IsWrongOrder = true` | The same. Without `CorrectOrderIndex` it says **Wrong order** |
| `WasDone = false` | Forgotten, under **Other mistakes** |
| `IsExtraFeedback = true` | An extra mistake, under **Other mistakes** |

The portal shows the steps in the order in which you add them, so add them in the order the student did them.

![A result with a percentage, with the steps of the student](../assets/development/result-percentage.png)

**Points**: what the student got or lost points for.

| Fill in | Shown as |
| --- | --- |
| `Score = 250` | +250 |
| `Score = 0` | Only the text |
| `Score = -50` | -50, in red |

The portal shows -1 to -19 as lost seconds instead of points, so take off at least 20 points at a time. The items aren't added up: send the total in `score`.

![A result with points](../assets/development/result-points.png)

**Multiple choice**: the questions.

| Fill in | Shown as |
| --- | --- |
| `WasDone = true` | Correct |
| `WasDone = false` | Wrong |

**Practice**, for every score type: the steps the student practiced. Use `IsCorrect` to show that a step was done, and `Duration` for how many seconds it took.

### Feedback

The texts in `feedback` are put behind each other without a space or new line, so add those yourself if you send more than one.

---

## Checking that it worked

`BackendService.OnDemoResultSubmitted` tells you if our server **received** the result. It doesn't tell you if the result was **saved**: it also reports success when, for example, the module code is wrong. While you're developing, always check in the portal that the result is there.

Don't send a result again yourself when sending fails. The package keeps it and does that for you.

---

## Without internet

The Watcher package handles this for you:

- **Results** that can't be sent are kept on the headset, up to 200. They're sent the next time your app **starts** with internet. The portal shows the time they were sent, not the time of the training.
- **Student data** from the last time online is kept as well. The script in [Student data](5-using-student-data.md) uses it when there's no connection.

A headset has to be registered with internet. The live view works over the local network.
