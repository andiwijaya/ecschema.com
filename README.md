# ECSchema

ECSchema is a bilingual electronics lab for building, simulating, and measuring circuits in the browser.

- `/id/` and `/en/` are the respective homepages.
- `/id/lab/` and `/en/lab/` open a ready-to-run Ohm’s Law example. Add `?circuit=voltage-divider` to open a particular example.
- `/id/lab/troubleshooting/` and `/en/lab/troubleshooting/` open five missions, including an LED that stays dark. Mission progress is stored locally, separately from saved circuits.
- `/id/circuits/` and `/en/circuits/` each link to 23 articles. V8 adds the [555 blinker with an enable switch](https://ecschema.com/en/lab/?circuit=555-enabled-blink), [555 single pulse](https://ecschema.com/en/lab/?circuit=555-single-pulse), [comparator](https://ecschema.com/en/lab/?circuit=opamp-comparator), [voltage follower](https://ecschema.com/en/lab/?circuit=opamp-voltage-follower), and [logic truth table](https://ecschema.com/en/lab/?circuit=logic-truth-table).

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

The oscilloscope reads two voltage differences using a shared reference. Time/div ranges from 1 ms to 2 s, and each channel supports 0.1–10 V/div with four divisions on either side of zero. Trigger can use the rising or falling edge of either channel at levels from −36 to +36 V. The scope reads both channels from the same solver timestamps and records both limits of ideal square edges and switch edges in inductive circuits. Plot detail comes from at least 64 substeps per cycle of the fastest generator. The scope retains about 72,000 sample points. Moving probes, rewiring, or editing source settings starts a new acquisition. Readouts use the last complete cycle with sufficient samples in the displayed window. A held waveform is labeled when the latest acquisition is waiting for a trigger.

V7 adds inductors from 1 mH to 10 H, an enhancement-mode N-channel MOSFET, and an electrically isolated SPDT relay. The MOSFET channel switches at a gate–source voltage of 3 V, with 0.10 Ω conducting resistance and a body diode from source to drain. The model reports current outside its 1 A range. A free gate reports an undefined drive. The relay uses a winding resistance from 1 Ω to 10 kΩ and two current thresholds from 1 to 500 mA. It picks up once the magnitude of the coil current reaches the higher threshold and releases at the lower threshold. The contact moves at the resolved threshold crossing. The educational model uses an ideal channel switch and contact set with zero mechanical delay.

Inductor current stays continuous at a switch transition. An interrupted return path produces a branch diagnostic and preserves the last valid experiment state. The solver integrates winding current and capacitor voltage with the same two implicit stages. Magnetic circuits use substeps of at most 4 ms, with a smaller upper bound where the coil or generator requires it. Contact events are located within each crossed substep. The relay monitor reports the pickup and release timestamps on the simulation clock.

V8 adds an educational op-amp with a gain of 100,000 and output limited by its supply rails. It supports open-loop comparison and negative feedback, with a 3–18 V supply span. The six gates use the same supply range. Inputs through 30% of supply are LOW, inputs from 70% are HIGH, and the interval between them is undefined. The models update combinational logic within one solved timestamp. Output stages use 0.05 Ω with a 100 mA modeling range. Floating inputs and unstable feedback have explicit diagnostics.

The 555 supports a 4.5–16 V supply. Its internal divider defaults to two-thirds of the supply on CTRL and half that level at TRIG. A driven CTRL moves both thresholds. RESET takes priority. TRIG must return high before another falling edge can start a pulse, and a pulse already in progress ends at the upper threshold. The DISCHARGE pin uses a current-limited sink. Edges originate from the solved voltage on the external timing network. The solver resolves each crossing at the current time, preserves capacitor voltage across it, and records both voltage limits for the scope. A burst of more than 128 timer state transitions in one simulation tick produces a timing diagnostic. The scope reports HIGH width from a completed pulse and duty cycle from a complete cycle.

The multimeter measures DC voltage, DC current, resistance, and continuity. With a changing source, DC voltage and current display signed readings at the current simulation time. Diode test applies 1 mA with a 3 V compliance limit and displays the voltage or `OL`. Disconnect the supply and lift one lead for a single-device test. Circuit JSON version 7 stores the IC types and pin connections. Versions 1–6 still open with their saved settings. Opening a saved circuit starts at zero time with fresh capacitor, coil, relay, and 555 states.

See the [V8 integrated circuit checklist](CHECKLIST_V8_OP_AMP_555_LOGIKA.md), the [V7 magnetic components and relay driver checklist](CHECKLIST_V7_INDUKTOR_MOSFET_RELAI.md), the [V6 scope and generator checklist](CHECKLIST_V6_OSILOSKOP_GENERATOR.md), the [V5 transient checklist](CHECKLIST_V5_KAPASITOR_TRANSIEN.md), the [V4 semiconductor checklist](CHECKLIST_V4_SEMIKONDUKTOR.md), and the [V3 troubleshooting checklist](CHECKLIST_V3_TROUBLESHOOTING.md) for verification evidence. The [V2 checklist](CHECKLIST_V2_MULTIMETER.md) and [V1 checklist](CHECKLIST.md) record the earlier releases.
