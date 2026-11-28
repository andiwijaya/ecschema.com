# ECSchema

ECSchema is a bilingual, static electronics lab for building, simulating and measuring DC circuits in the browser.

- `/id/` and `/en/` are the respective homepages.
- `/id/lab/` and `/en/lab/` open a ready-to-run Ohm’s Law example. Add `?circuit=voltage-divider` to open a particular example.
- `/id/lab/troubleshooting/` and `/en/lab/troubleshooting/` open four missions for measuring, diagnosing and repairing hidden circuit faults. Mission progress is stored locally, separately from saved circuits.
- `/id/circuits/` and `/en/circuits/` link to the six localized articles.

## Build and test

```powershell
node tools/build.mjs
node --test
python -m http.server 8817 --bind 127.0.0.1 --directory dist
```

`tools/build.mjs` generates the static HTML, sitemap and fingerprinted assets in `dist/`. Browser modules and bilingual example content live in `lab-assets/`. Cloudflare Pages serves `dist/` and automatically deploys updates to the GitHub repository’s `main` branch. Commit the generated output alongside source changes.

The simulation uses Modified Nodal Analysis. Current and power are signed by passive convention. Floating groups have no absolute voltage. When the voltage difference inside a floating group is defined, a differential probe can still display it. A bridge in the ideal connection graph can report its current if the associated source currents are determined. The solver reports consistent redundant sources and rejects conflicting or shorted ideal sources without producing invented current values.

Circuits are stored locally and can be imported or exported as versioned JSON. The GA4 measurement ID is configured in `lab-assets/analytics.js`. The tag runs only on the production hostname and only after the visitor chooses to allow Analytics.

The V2 multimeter measures DC voltage, DC current, resistance, and continuity. Circuit schema 2 stores the meter mode, port and probe placement. V1 saves and JSON files still open with the original probe configuration.

See the [V3 troubleshooting checklist](CHECKLIST_V3_TROUBLESHOOTING.md), the [V2 specification](PRD_V2_MULTIMETER.md) and [V2 checklist](CHECKLIST_V2_MULTIMETER.md) for verification evidence. The [V1 checklist](CHECKLIST.md) records the original release.
