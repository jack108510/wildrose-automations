# Copperline Motor Works — Rose 2.0 Glow demo

Live demo: https://wildroseautomations.ca/demos/copperline-glow/

This is the existing fictional Copperline mechanic website with the candidate
Rose 2.0 widget and Glow enabled. GitHub Pages serves these static files.
Retell conversations and call-scoped transcript monitoring use an isolated
Wildrose demo API; account credentials are never included in this repository.

In Chat, ask a question and wait for Rose’s answer. Click **Show me** beneath
that answer to start the related Glow guidance. Each relevant reply keeps its own action.

Try these questions:

- “How can I get a quote?”
- “I’d like an estimate for brake repairs.”
- “How can I see your services?”
- “Where can I find brake service?”
- “Where do I enter my first name?”
- “Help me fill out the request service form.”

Chat answers wait for the Show me click before starting guidance. Quote
questions lead to the form’s first field; services questions highlight the
services section. Ambiguous targets offer a choice, and missing targets receive
an honest message. Voice retains its existing guidance behavior.

The form shows a local demonstration confirmation. It sends no service request
and makes no booking or payment. This is a test release, not production sign-off
for customer installations. Direct control matching and the reviewed demo map
are separate from general conversational answers.

`index.html` and `copperline.js` contain the demo page and configuration.
`rose-agent-v2.js` is the tested, bundled Rose 2.0 candidate. New builds should
repeat desktop/mobile guidance, form completion, chat and voice checks.

Car photo: Michael Barera, CC BY-SA 4.0; attribution retained on the page.
The photo is served from the website's existing generated-assets directory.

The guide now lives inside the Rose window: one current step, progress, and
Focus/Pause/Stop controls. The former outside checklist is not displayed.
Completed agent actions and manual guidance are separate: a backend-confirmed
saved request ends a redundant guide. The demo has no live submission tool,
so its service form remains a visitor-guided, local-only demonstration.
