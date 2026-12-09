# Rose 2.0 website migration

This directory reuses the approved December 8 animated motion-orb renderer.
The website adapter keeps the existing scan, preview-agent, chat, account,
checkout and voice-ticket routes. Its shell follows the approved dimensions:
280 × 342 for voice, 280 × 406 for text, with mute / call / chat controls.

The migration applies to wildroseautomations.ca and local previews. It does
not migrate published customer embeds or the separate Workground service.
Saved business names, facts and colors remain configurable.

`voice-client.source.js` retains the existing private voice-socket transport
and event contract. The pinned SDK's input controller applies microphone mute.
The build patches the WebSocket setup to await initial mute before attaching
input to the connection. Review this patch when upgrading the SDK.

To rebuild from the repository root:

```
npm install --prefix rose-2
node scripts/build-rose2.mjs rose-2/node_modules
```

The generated browser bundle is committed; deployment needs no Node packages.
`tests/rose2-site.cjs` uses Playwright and synthetic provider responses. It
checks shell dimensions, four viewport widths, controls and error handling,
provider state events, text replies, configurable names/colors, and the
configurator and website-preview mounts. This is not proof of live inference.

December 8 release verification: local-source browser checks passed. Live
chat returned HTTP 502 from `/api/rose-preview/chat/message` on both the
unchanged published site and the updated source. Voice tickets were created,
but both versions ended with `SessionConnectionError: Call ended` and displayed
`Voice unavailable`. Successful live inference and audible speech are not
claimed for this release.
