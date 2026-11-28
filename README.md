# ECSchema

ECSchema is a bilingual, static electronics lab for building, simulating and measuring DC circuits in the browser.

- `/id/` and `/en/` are the respective homepages.
- `/id/lab/` and `/en/lab/` open a ready-to-run Ohm’s Law example. Add `?circuit=voltage-divider` to open a particular example.
- `/id/lab/troubleshooting/` and `/en/lab/troubleshooting/` open five missions, including an LED that stays dark. Mission progress is stored locally, separately from saved circuits.
- `/id/circuits/` and `/en/circuits/` link to twelve localized articles. The newest examples cover charging and discharging a capacitor and fading an LED with stored charge.

## Build and test

```powershell
node tools/build.mjs
node --test
python -m http.server 8817 --bind 127.0.0.1 --directory dist
```

`tools/build.mjs` generates the static HTML, sitemap and fingerprinted assets in `dist/`. Browser modules and bilingual example content live in `lab-assets/`. Cloudflare Pages serves `dist/` and automatically deploys updates to the GitHub repository’s `main` branch. Commit the generated output alongside source changes.

The simulation uses Modified Nodal Analysis. Current and power are signed by passive convention. Floating groups have no absolute voltage. When the voltage difference inside a floating group is defined, a differential probe can still display it. A bridge in the ideal connection graph can report its current if the associated source currents are determined. The solver reports consistent redundant sources and rejects conflicting or shorted ideal sources without producing invented current values.

Circuits are stored locally and can be imported or exported as versioned JSON. The GA4 measurement ID is configured in `lab-assets/analytics.js`. The tag runs only on the production hostname and only after the visitor chooses to allow Analytics.

V4 models diodes, LEDs and bipolar transistors with piecewise-linear DC junctions. Diode and LED knees are 0.7 V and 2 V with 0.05 Ω on resistance. The BJT uses 0.7 V and 0.5 V for the base–emitter and base–collector junctions, 0.5 Ω on resistance per junction, and a forward current gain of approximately 100. The specified current limits for diodes, LEDs, and BJTs are 1 A, 30 mA, and 200 mA respectively. Beyond those limits the affected island produces a warning. The model omits reverse breakdown, capacitance, temperature dependence, and other dynamic effects. These parameters describe simulated devices rather than a particular part number.

V5 adds ideal capacitors from 1 to 100,000 µF and three-terminal changeover switches. Capacitor voltage is A minus B, and positive current enters A. The transient solver uses two implicit stages per substep and substeps of at most 25 ms. Running publishes a reading every 50 ms of simulation time, and Step advances 100 ms. The trace retains up to 1,500 samples, including switch events. Fast responses can settle within one plotted interval. An ideal connection that would force an instantaneous capacitor voltage change stops the run and reports the conflicting component. Differential voltage can be determined for an isolated charged capacitor even when its absolute terminal voltages are floating.

The multimeter measures DC voltage, DC current, resistance, and continuity. Diode test applies 1 mA with a 3 V compliance limit and displays the voltage or `OL`. Disconnect the supply and lift one lead for a single-device test. Circuit JSON version 4 adds capacitance and switch position. Versions 1–3 still open with their saved probes and meter settings. Opening a saved circuit starts the experiment at zero time and zero capacitor voltage.

See the [V5 transient checklist](CHECKLIST_V5_KAPASITOR_TRANSIEN.md), the [V4 semiconductor checklist](CHECKLIST_V4_SEMIKONDUKTOR.md), and the [V3 troubleshooting checklist](CHECKLIST_V3_TROUBLESHOOTING.md) for verification evidence. The [V2 checklist](CHECKLIST_V2_MULTIMETER.md) and [V1 checklist](CHECKLIST.md) record the earlier releases.
