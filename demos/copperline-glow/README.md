# Copperline Motor Works — Rose 2.0 Glow demo

Live demo: https://wildroseautomations.ca/demos/copperline-glow/

This is the existing fictional Copperline mechanic website with the candidate
Rose 2.0 widget and Glow enabled. GitHub Pages serves these static files.
Retell conversations and call-scoped transcript monitoring use an isolated
Wildrose demo API; account credentials are never included in this repository.

Try in Chat or on a call:

- “How can I get a quote?”
- “I’d like an estimate for brake repairs.”
- “How can I see your services?”
- “Where can I find brake service?”
- “Where do I enter my first name?”
- “Help me fill out the request service form.”

Quote requests start the verified form guide and highlight its first field.
Informational answers that mention the verified form can offer a “Show form”
action without automatically moving the visitor.

The form shows a local demonstration confirmation. It sends no service request
and makes no booking or payment. This is a test release, not production sign-off
for customer installations. Direct control matching and the reviewed demo map
are separate from general conversational answers.

`index.html` and `copperline.js` contain the demo page and configuration.
`rose-agent-v2.js` is the tested, bundled Rose 2.0 candidate. New builds should
repeat desktop/mobile guidance, form completion, chat and voice checks.

Car photo: Michael Barera, CC BY-SA 4.0; attribution retained on the page.
The photo is served from the website's existing generated-assets directory.
