# ECSchema

ECSchema is a bilingual electronics lab for building, simulating, and measuring circuits in the browser.

- `/id/` and `/en/` are the respective homepages.
- `/id/lab/` and `/en/lab/` open a ready-to-run Ohm’s Law example. Add `?circuit=voltage-divider` to open a particular example.
- `/id/lab/troubleshooting/` and `/en/lab/troubleshooting/` open five missions, including an LED that stays dark. Mission progress is stored locally, separately from saved circuits.
- `/id/circuits/` and `/en/circuits/` each link to fifteen articles. V6 adds [signal waveforms](https://ecschema.com/en/lab/?circuit=signal-waveforms), [the RC square-wave response](https://ecschema.com/en/lab/?circuit=rc-square-response), and [the RC low-pass filter](https://ecschema.com/en/lab/?circuit=rc-low-pass).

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

V6 adds an ideal sine, square, or triangle source. The generator supports 0.1–50 Hz, 0.1–24 Vpp, a DC offset from −24 to +24 V, and square-wave duty cycles from 5% to 95%. Applying a setting updates the source at the current simulation time. Phase is calculated from the simulation clock. Reset returns sine to its offset, square to its high level, and triangle to its low level.

The oscilloscope reads two voltage differences using a shared reference. Time/div ranges from 1 ms to 2 s, and each channel supports 0.1–10 V/div with four divisions on either side of zero. Trigger can use the rising or falling edge of either channel at levels from −36 to +36 V. The scope reads both channels from the same solver timestamps and records the two limits of each ideal square edge. Plot detail comes from at least 64 substeps per cycle of the fastest generator. The scope retains about 72,000 sample points, and changes to probes, circuit connections, or source settings start a new acquisition. Readouts use the last complete cycle with sufficient samples in the displayed window. A held waveform is labeled when the latest acquisition is waiting for a trigger.

The multimeter measures DC voltage, DC current, resistance, and continuity. With a changing source, DC voltage and current display signed readings at the current simulation time. Diode test applies 1 mA with a 3 V compliance limit and displays the voltage or `OL`. Disconnect the supply and lift one lead for a single-device test. Circuit JSON version 5 adds generator and scope settings. Versions 1–4 still open with their saved probes and meter settings. Opening a saved circuit starts the experiment at zero time and zero capacitor voltage.

See the [V6 scope and generator checklist](CHECKLIST_V6_OSILOSKOP_GENERATOR.md), the [V5 transient checklist](CHECKLIST_V5_KAPASITOR_TRANSIEN.md), the [V4 semiconductor checklist](CHECKLIST_V4_SEMIKONDUKTOR.md), and the [V3 troubleshooting checklist](CHECKLIST_V3_TROUBLESHOOTING.md) for verification evidence. The [V2 checklist](CHECKLIST_V2_MULTIMETER.md) and [V1 checklist](CHECKLIST.md) record the earlier releases.
