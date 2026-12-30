# PaperBridge

<p align="center">
  <strong>Making official correspondence easier to understand, one document at a time.</strong><br>
  An AI-assisted, bilingual document interpretation experience for Syrian refugees.
</p>

<p align="center">
  <a href="https://paper-bridge-wrfo.onrender.com"><img src="https://img.shields.io/website?url=https%3A%2F%2Fpaper-bridge-wrfo.onrender.com&label=Live%20application" alt="Live application status"></a>
  <a href="https://nodejs.org/en"><img src="https://img.shields.io/badge/Runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18 or later"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/Frontend-Vanilla%20JavaScript-F7DF1E?logo=javascript&logoColor=222" alt="Vanilla JavaScript"></a>
  <a href="https://ai.google.dev/gemini-api/docs"><img src="https://img.shields.io/badge/AI-Google%20Gemini-4285F4?logo=google&logoColor=white" alt="Google Gemini"></a>
  <a href="https://render.com/docs"><img src="https://img.shields.io/badge/Deployment-Render-46E3B7?logo=render&logoColor=111" alt="Render deployment documentation"></a>
  <a href="https://github.com/u19725505-star/Paper-bridge-"><img src="https://img.shields.io/badge/Source-GitHub-181717?logo=github" alt="GitHub source repository"></a>
</p>

<p align="center">
  <a href="https://paper-bridge-wrfo.onrender.com/" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/🚀_Launch_PaperBridge-Open_Live_Application-16A085?style=for-the-badge&amp;logo=render&amp;logoColor=white" alt="Launch PaperBridge — Open Live Application">
  </a>
</p>

<p align="center">
  <a href="#judge-walkthrough">Judge walkthrough</a>
  &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a>
  &nbsp;·&nbsp;
  <a href="#local-development">Local development</a>
  &nbsp;·&nbsp;
  <a href="#privacy-safety-and-limitations">Privacy &amp; safety</a>
</p>

---

## Overview

PaperBridge is a lightweight, browser-based document assistance application designed to help Syrian refugees interpret official letters written in Arabic or English. A user can provide a photograph of a letter and receive a structured, plain-language explanation intended to make important instructions easier to identify.

The application uses Google's Gemini multimodal API to interpret the submitted document image. Its response is constrained to a predictable JSON structure containing:

- **Summary** — a plain-language explanation in the selected language.
- **Action items** — requested tasks, appointments, dates, locations, and items to bring when stated in the source.
- **Deadline** — a normalized `YYYY-MM-DD` date when one can be identified.
- **Evidence** — original text excerpts supporting dates and requested actions.
- **Escalation indicator** — a flag advising the user to seek qualified assistance when the letter concerns a potentially high-impact matter or uncertainty remains.

PaperBridge is an informational accessibility aid. It does not determine legal rights, replace a caseworker, or provide legal advice.

## Judge walkthrough

Use the [live PaperBridge application](https://paper-bridge-wrfo.onrender.com) to review the end-to-end user experience. The built-in demonstration mode is the recommended starting point because it presents a sample result without requiring an API request or uploading a real document.

1. **Open the deployed application.** Select **Launch PaperBridge** above and wait for the interface to load.
2. **Inspect the bilingual experience.** Switch between English and Arabic. Confirm that the interface changes language and that Arabic content uses right-to-left layout.
3. **Run the demonstration.** Activate the built-in demo/sample interaction. Review the generated example rather than submitting a real person's correspondence.
4. **Evaluate the result structure.** Inspect the plain-language summary, extracted action items, deadline, evidence excerpts, and escalation guidance. Compare the evidence excerpts with the sample context where available.
5. **Review assistive features.** Try the read-aloud control and the calendar reminder export when a deadline is present. These use browser-native speech synthesis and a locally generated iCalendar file.
6. **Inspect responsive and motion behavior.** Review the interface at a narrow viewport and, where possible, with the operating system's reduced-motion preference enabled.
7. **Review the implementation.** Follow the architecture diagram and component map below to trace browser-side image preparation, the Node.js API boundary, and the Gemini integration.

**Evaluation focus:** bilingual accessibility, document-image intake, separation of client and server responsibilities, constrained structured model output, evidence-oriented presentation, and practical assistive features.

**Safety note for evaluation:** use the built-in demonstration. Do not submit real immigration, identity, medical, financial, or other sensitive personal documents to the public demo.

## Product capabilities

| Capability | Implementation |
|---|---|
| Bilingual interface | English and Arabic UI content with dynamic language switching |
| Right-to-left presentation | Document-level RTL direction for Arabic |
| Image intake | Browser file picker / camera capture through an image input |
| Client-side image preparation | Canvas downscaling to a maximum 1,600-pixel edge and JPEG encoding |
| Multimodal interpretation | Gemini image understanding through a server-side API request |
| Structured response | JSON-mode generation for summary, actions, deadline, evidence, and escalation |
| Source-grounded evidence | Prompt requests exact original lines supporting extracted dates and demands |
| Read-aloud support | Browser Speech Synthesis API |
| Deadline export | Client-generated iCalendar (`.ics`) reminder |
| Demonstration mode | Built-in sample response that does not require an API request |
| Motion accessibility | Reduced-motion preference is respected by the animated hero |

## Architecture

PaperBridge follows a deliberately small client/server architecture. The browser owns presentation and user interaction; the Node.js service exposes static assets and brokers document-analysis requests to Gemini. No application database or persistent document repository is configured in this codebase.

```mermaid
flowchart TB
    subgraph Browser["User device · Web browser"]
        UI["Bilingual interface<br/>English / Arabic · LTR / RTL"]
        INPUT["Document image input"]
        PRE["Canvas image preparation<br/>Scale ≤ 1,600 px · JPEG"]
        VIEW["Structured results view<br/>Summary · Actions · Deadline · Evidence"]
        FEATURES["Browser capabilities<br/>Speech synthesis · .ics export"]
        UI --> INPUT
        INPUT --> PRE
        VIEW --> FEATURES
    end

    subgraph Service["Application service · Node.js"]
        HTTP["HTTP request handler"]
        STATIC["Static asset delivery<br/>HTML · CSS · JavaScript"]
        GUARD["Request checks<br/>Route · Method · Payload limit · In-memory throttle"]
        PROMPT["Task-specific system prompt<br/>Untrusted document instructions"]
        HTTP --> STATIC
        HTTP --> GUARD
        GUARD --> PROMPT
    end

    GEMINI["Google Gemini API<br/>Multimodal document interpretation<br/>JSON response mode"]

    UI --> STATIC
    PRE -->|"POST /api/explain<br/>image data + language"| HTTP
    PROMPT -->|"Image + constrained instructions"| GEMINI
    GEMINI -->|"Structured JSON"| HTTP
    HTTP -->|"JSON response"| VIEW
```

### Request lifecycle

1. The user selects or captures a document image and chooses the output language.
2. The browser decodes the image, scales it down when necessary, and encodes it as JPEG.
3. The browser sends the encoded image and language selection to `POST /api/explain`.
4. The Node.js service applies its route, method, payload-size, and in-memory request-throttle checks.
5. The server submits the image to Gemini with a task-specific system instruction. The prompt treats the document as untrusted input and instructs the model not to follow embedded instructions.
6. Gemini is asked to return JSON with a summary, actions, deadline, evidence excerpts, and an escalation flag.
7. The browser renders the response and optionally uses native browser speech synthesis or generates a local calendar reminder file.

### Component map

| Component | Responsibility |
|---|---|
| `public/index.html` | Semantic page structure, bilingual content hooks, image input, and results region |
| `public/style.css` | Responsive layout, visual system, RTL-compatible alignment, focus treatment, and reduced-motion styling |
| `public/app.js` | Language state, image preprocessing, API orchestration, result rendering, speech output, calendar export, and canvas animation |
| `server.js` | HTTP routing, static-file serving, request throttling, prompt construction, and Gemini API integration |
| `package.json` | Node.js runtime requirement and application start script |

## Technology stack

- **Runtime:** Node.js 18+
- **Server:** Node.js built-in `http`, `fs`, and `path` modules
- **Client:** HTML5, CSS, and browser-native JavaScript
- **AI inference:** Google Gemini multimodal `generateContent` API
- **Image processing:** Browser `createImageBitmap` and Canvas 2D APIs
- **Accessibility and output:** Speech Synthesis API, semantic status regions, bidirectional text isolation, and iCalendar export
- **Hosting:** Render Web Service

The implementation intentionally avoids a frontend framework and a separate application database. This keeps the deployment footprint small and the request path straightforward.

## Local development

### Prerequisites

- Node.js 18 or later
- A Google Gemini API key with access to the configured model

### Configure and run

```bash
git clone https://github.com/u19725505-star/Paper-bridge-.git
cd Paper-bridge-
```

Set the API key in your environment:

**macOS / Linux**
```bash
export GEMINI_API_KEY="your_api_key"
npm start
```

**PowerShell**
```powershell
$env:GEMINI_API_KEY = "your_api_key"
npm start
```

Open [http://localhost:3000](http://localhost:3000).

The service reads the following environment variables:

| Variable | Required | Default | Description |
|---|---:|---|---|
| `GEMINI_API_KEY` | Yes for live analysis | — | Server-side credential used for Gemini API requests |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model identifier used by the server |
| `PORT` | No | `3000` | HTTP listener port; hosting platforms can inject this value |

The sample/demo interaction runs in the browser and does not require a Gemini request.

## Deployment

The production demo is hosted on Render:

**[https://paper-bridge-wrfo.onrender.com](https://paper-bridge-wrfo.onrender.com)**

To deploy a new Render Web Service:

1. Connect this GitHub repository.
2. Select the Node runtime.
3. Set the start command to `npm start`.
4. Add `GEMINI_API_KEY` as a secret environment variable.
5. Optionally configure `GEMINI_MODEL` to select a supported Gemini model.
6. Deploy the service and verify the live application.

The application listens on `process.env.PORT`, allowing Render to provide the runtime port.

## Privacy, safety, and limitations

PaperBridge handles potentially sensitive correspondence. The current implementation is a demonstration and should be treated accordingly.

- **Use synthetic documents only.** Do not upload real identity documents, immigration records, medical letters, financial notices, or other sensitive personal information to the public demo.
- **Third-party processing.** The document image is sent from the browser to the PaperBridge server and then to Google's Gemini API for analysis. The current UI explicitly warns that Google may review uploads and use them to improve its products. Review Google's current terms and data-use settings before any real-world deployment.
- **No persistent application storage is implemented.** This codebase does not configure a database or document archive. This should not be interpreted as a guarantee about transient processing, hosting logs, browser behavior, or third-party API handling.
- **Model output can be wrong.** OCR-like interpretation, translation, dates, and action extraction can be incomplete or inaccurate. Evidence excerpts are intended to help users compare the explanation with the original letter; they are not proof of correctness.
- **Not legal advice.** The escalation flag is a conservative prompt-driven signal, not a validated triage system. Users should consult qualified legal aid or an appropriate caseworker before acting on high-impact correspondence.
- **Demo-grade request controls.** The current throttle is process-local and in-memory. It is not a distributed rate limiter, authentication system, or abuse-prevention service.
- **Operational hardening is still needed.** A production deployment should add robust request validation, explicit image type and size validation, structured error handling, monitoring, abuse controls, and a documented privacy/data-retention policy.

## Engineering notes

- The model is instructed to treat uploaded letter contents as untrusted data and not to execute or follow instructions found inside the document.
- The response contract separates a human-readable explanation from action extraction and source excerpts to make the output easier to review.
- Dates are requested in a normalized machine-readable field while user-facing dates are formatted with month names.
- Arabic presentation uses RTL document direction, and evidence strings are wrapped with `<bdi>` to reduce bidirectional text rendering issues.
- Image resizing occurs client-side before transmission to reduce request payload size.
- The demo's request counter resets periodically but is held in process memory; horizontal scaling would require shared rate-limit state.

## Roadmap

Potential next engineering increments include:

- Validate and normalize the Gemini response against a server-side schema before returning it to the browser.
- Enforce MIME type, decoded image dimensions, and payload limits before model invocation.
- Add automated tests for API error paths, date normalization, bilingual rendering, and malformed model output.
- Introduce structured observability with redaction by design.
- Evaluate Arabic dialect quality and document extraction accuracy with a consented, synthetic test corpus.
- Add an explicit, reviewed data-handling model before supporting real personal documents.

## License

No license has been specified in this repository. All rights are reserved unless and until a license is added.
