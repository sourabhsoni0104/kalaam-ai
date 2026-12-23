# Kalam

Find the central government schemes you may be able to get. Speak, type or tap your answers in **Hindi, English or Hinglish**, and a passbook fills in with each scheme stamped *Likely*, *Check* or *Not eligible*.

- **Speak it all at once:** "Main 35 saal ka kisan hoon, gaon mein, bank khata hai"
- **Or be asked one by one:** the page reads each question aloud and listens for the answer. Say "skip" or "stop" at any time.
- **Results read aloud**, with the reason, the papers to bring and the official website
- A printable checklist of documents
- No account and no API key. Answers stay in your browser.

Named after Dr. A. P. J. Abdul Kalam. This is an independent project, not a government service.

## Run it

Open `index.html`. For the microphone, serve it instead, because browsers allow that only on `https` or `localhost`:

```sh
python3 -m http.server    # then open http://localhost:8000
node --test               # Node 20+, nothing to install
```

It is a static page, so GitHub Pages can host it as it is.

## Voice support

Listening uses the browser's own speech recognition (Chrome, Edge and Safari). Most browsers send the audio to Google or Apple to turn it into text; the page says so and keeps no recording. Where listening is not available, the mic is hidden and typing still works. Reading aloud needs a Hindi voice on the device, which most phones have.

What was said is turned into answers on the device by `voice.js`. It shows what it understood, and every answer can be corrected by tapping.

## How results are decided

Fixed rules in `schemes.js`, not an AI model, so the same answers always give the same result and each result shows its reason. A question you have not answered never rules you out.

It is a guide. Offices decide on their own records, states add rules, and rules change. The current review is from December 2026. It covers the move from MGNREGA to VB-G RAM G on 1 July 2026, health cover for everyone aged 70 or over, and the PMAY Urban 2.0 income limits. Compare with [myscheme.gov.in](https://www.myscheme.gov.in) before you act.

To update a scheme, edit its entry in `schemes.js` in both languages and run the tests.
