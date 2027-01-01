# Wing Bar

https://github.com/user-attachments/assets/326f98da-8509-459b-be1f-2339151b0e3e

[Open the MP4](promo/promo.mp4)

Wing Bar is a Chrome extension that shows a rough left–right reading of the political positions expressed in a page's main text. The marker moves along a bar at the top of the page. Click **i** to see the policy signals it found, or **×** to hide it until the next full page load.

![Screenshot](docs/screenshot.png)

## Install in desktop Chrome

1. Download this repository using **Code → Download ZIP**, then unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the extracted folder containing `manifest.json`.
4. Reload any HTTP or HTTPS page you already had open. Chrome internal pages and the Chrome Web Store do not allow injection. This is not a Chrome Web Store release.

## What the score means

- The rule set is a fixed, readable list of 37 policy positions covering tax, health, welfare, labour, housing, transport, climate and energy, immigration, guns, education, defence, borders and voting, for English text in a mainly US/Anglophone political context. It looks for apparent support for a position, not just words like "left" or "conservative". It tries to skip quotes, attribution, questions and negations. It does not score an author's identity, a site or its readers.
- It counts distinct positions, not keyword repetitions. At least two distinct signals are required. When the evidence is thin the marker is hidden; when signals pull both ways it can say **Mixed signals**. The marker shows a relative balance, not a confidence percentage.
- It can miss or misread sarcasm, paraphrase, reported speech, neutral reporting and political contexts outside the rules. The score is not a fact check, an assessment of neutrality or a verified label.
- The extension runs in your browser on regular websites, which is why Chrome asks to read page content. It looks at up to 50,000 characters of visible main text, doesn't read input values, and has no data uploads, tracking, API key, dependencies, or storage. Use Chrome's site access controls to limit which sites it can read.

## Test the rules

```sh
node --test leaning.test.cjs
```

## Licence

MIT. See [LICENSE](LICENSE).


## Code architecture

```mermaid
flowchart TD
    Manifest["Chrome Manifest V3"] --> Content["content.js: read visible page text"]
    Content --> Rules["leaning.js: apply local policy-signal rules"]
    Rules --> Content
    Content --> Overlay["In-page bar and signal details"]
    Tests["leaning.test.cjs"] --> Rules
```

## Setup

```mermaid
flowchart TD
    Repo["Download and extract the repository"] --> Chrome["Open chrome://extensions in desktop Chrome"]
    Chrome --> Unpacked["Enable Developer mode and load the folder unpacked"]
    Unpacked --> TestPage["Reload an ordinary web page"]
    Repo --> TestRules["Optional: node --test leaning.test.cjs"]
```

