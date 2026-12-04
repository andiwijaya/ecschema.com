import { emptyMeter } from './model.mjs';
import { emptyScope } from './scope.mjs';

const blinkSketch = `const int BUTTON = 2;
const int LED = 9;
const unsigned long INTERVAL = 250;
unsigned long changedAt = 0;
bool enabled = false;
bool lit = false;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  bool pressed = digitalRead(BUTTON) == LOW;
  unsigned long now = millis();
  if (pressed != enabled) {
    enabled = pressed;
    lit = pressed;
    changedAt = now;
    digitalWrite(LED, lit);
    Serial.print(now);
    Serial.print(" ms ");
    if (pressed) Serial.println("ON");
    else Serial.println("OFF");
  }
  if (enabled && now - changedAt >= INTERVAL) {
    lit = !lit;
    changedAt = now;
    digitalWrite(LED, lit);
  }
}
`;

const unoAnalog = `int last = -1;

void setup() {
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int sample = analogRead(A0);
  analogWrite(9, sample / 4);
  if (sample != last) {
    last = sample;
    Serial.print("ADC = ");
    Serial.println(sample);
  }
}
`;

const espAnalog = `int last = -1;
bool enabled = false;

void setup() {
  pinMode(23, INPUT_PULLUP);
  pinMode(18, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  int sample = analogRead(GPIO34);
  bool pressed = digitalRead(23) == LOW;
  if (pressed) analogWrite(18, sample / 16);
  else analogWrite(18, 0);

  if (sample != last || enabled != pressed) {
    enabled = pressed;
    last = sample;
    Serial.print("ADC = ");
    Serial.println(sample);
    if (enabled) Serial.println("ON");
    else Serial.println("OFF");
  }
}
`;

export const boardTemplates = [
  {
    slug: 'arduino-enabled-blink', type: 'micro-blink', transient: true, instrument: true, featured: true,
    id: ['LED berkedip dengan Arduino dan tombol izin', 'Ubah interval pada sketch Arduino Uno lalu ukur periode LED di osiloskop.',
      'Arduino Uno memakai logika 5 V dan suplai USB virtual. D2 memakai INPUT_PULLUP. Tombol yang ditekan menyambungkan D2 ke GND. Selama izin aktif, sketch mengubah D9 setiap 250 ms dengan millis(). Waktu sketch dan osiloskop berasal dari jam simulasi. Resistor 330 Ω membatasi arus LED. CH1 membaca D9 dan CH2 membaca D2 terhadap GND.',
      'Pilih Jalankan, lalu Tekan. Setelah dua siklus, baca periode sekitar 500 ms dan duty cycle 50% pada CH1. Lepas tombol saat LED menyala dan periksa pesan OFF di Serial Monitor. Jeda dan ubah INTERVAL ke 500. Terapkan sketch, jalankan ulang, dan bandingkan dengan periode baru sekitar 1 s.'],
    en: ['Arduino LED blink with an enable button', 'Edit the Arduino Uno sketch and measure the LED blink period on the oscilloscope.',
      'The Arduino Uno uses 5 V logic and virtual USB power. D2 uses INPUT_PULLUP. Pressing the button connects D2 to GND. While enabled, the sketch toggles D9 every 250 ms using millis(). The sketch and oscilloscope use the simulation clock. A 330 Ω resistor limits LED current. CH1 reads D9 and CH2 reads D2 relative to GND.',
      'Select Run, then Press. After two cycles, read a period near 500 ms and a 50% duty cycle on CH1. Release the button while the LED is on and check the OFF message in Serial Monitor. Pause and change INTERVAL to 500. Apply the sketch, run it again, and compare with the new period near 1 s.'],
    timing: { id: [['Interval 250 ms', '500 ms · 2 Hz · 50%'], ['Interval 500 ms', '1 s · 1 Hz · 50%']],
      en: [['250 ms interval', '500 ms · 2 Hz · 50%'], ['500 ms interval', '1 s · 1 Hz · 50%']] },
    related: ['555-enabled-blink', 'arduino-adc-pwm', 'esp32-gpio-adc-pwm']
  },
  {
    slug: 'arduino-adc-pwm', type: 'micro-analog', transient: true, instrument: true,
    id: ['Arduino Uno ADC dan PWM', 'Baca tegangan pembagi di A0 dan gunakan hasilnya untuk mengatur duty cycle LED di D9.',
      'Suplai 5 V virtual mengisi pembagi dua resistor 10 kΩ. A0 mengubah tegangan sekitar 2,50 V menjadi pembacaan sekitar 511 atau 512 dengan ADC 10 bit. Sketch membagi angka itu dengan empat untuk PWM 8 bit pada D9. Model menghasilkan pulsa sekitar 490 Hz.',
      'Jalankan dan baca ADC di Serial Monitor. Bandingkan CH2 atau DMM dengan tegangan pada A0. Ubah R2 untuk menggeser tegangan A0 dan ukur duty cycle baru pada CH1. D9 memakai tegangan logika 5 V dengan resistansi keluaran model 25 Ω.'],
    en: ['Arduino Uno ADC and PWM', 'Read a divider at A0 and use the result to set the LED duty cycle at D9.',
      'The virtual 5 V supply feeds a divider with two 10 kΩ resistors. The 10-bit ADC converts about 2.50 V at A0 to around 511 or 512 counts. The sketch divides this reading by four to set 8-bit PWM on D9. The model generates pulses at about 490 Hz.',
      'Run the sketch and read the ADC value in Serial Monitor. Check CH2 or the multimeter for the voltage at A0. Change R2 to alter the A0 voltage and measure the new duty cycle on CH1. D9 uses 5 V logic with a modeled output resistance of 25 Ω.'],
    timing: { id: [['A0', '≈ 2,50 V · 511–512'], ['D9', '≈ 490 Hz · 50%']], en: [['A0', '≈ 2.50 V · 511–512'], ['D9', '≈ 490 Hz · 50%']] },
    related: ['arduino-enabled-blink', 'esp32-gpio-adc-pwm']
  },
  {
    slug: 'esp32-gpio-adc-pwm', type: 'micro-esp32', transient: true, instrument: true,
    id: ['ESP32 GPIO, ADC, dan PWM', 'Gunakan tombol pada GPIO23 untuk mengaktifkan LED PWM dengan duty cycle dari ADC.',
      'ESP32-DevKitC memakai logika 3,3 V. GPIO34 adalah masukan ADC1. Pembagi dua resistor 10 kΩ memberi sekitar 1,65 V. ADC ideal 12 bit memodelkan rentang hingga 3,10 V. Saat GPIO23 ditarik ke GND, sketch memakai pembacaan ADC untuk mengatur PWM 1 kHz pada GPIO18.',
      'Jalankan lalu tekan tombol untuk melihat pulsa pada CH1. Bandingkan nilai ADC di Serial Monitor dengan tegangan pada CH2 atau DMM. Lepas tombol untuk mematikan LED. Ubah R2 untuk melihat duty cycle berubah. Keluaran model GPIO memiliki resistansi 25 Ω.'],
    en: ['ESP32 GPIO, ADC and PWM', 'Use the button on GPIO23 to enable an LED PWM signal whose duty cycle follows the ADC.',
      'The ESP32-DevKitC uses 3.3 V logic. GPIO34 is an ADC1 input. Two 10 kΩ resistors form a divider near 1.65 V. The ideal 12-bit ADC models a range up to 3.10 V. When GPIO23 is pulled to GND, the sketch uses the ADC reading to set 1 kHz PWM on GPIO18.',
      'Run the sketch and press the button to see pulses on CH1. Compare the reading in Serial Monitor with CH2 or the multimeter. Release the button to turn the LED off. Change R2 to vary the duty cycle. The GPIO model has 25 Ω output resistance.'],
    timing: { id: [['GPIO34', '≈ 1,65 V · 2180'], ['GPIO18 · izin aktif', '1 kHz · ≈ 53%']],
      en: [['GPIO34', '≈ 1.65 V · 2180'], ['GPIO18 · enabled', '1 kHz · ≈ 53%']] },
    related: ['arduino-enabled-blink', 'arduino-adc-pwm']
  }
];

export function buildBoardExample(circuit, lesson, { add, join, line }) {
  const blink = lesson.type === 'micro-blink', esp = lesson.type === 'micro-esp32';
  const id = add(esp ? 'esp32' : 'uno', 260, 145);
  const target = circuit.components.find(item => item.id === id);
  target.sketch = blink ? blinkSketch : esp ? espAnalog : unoAnalog;
  const ground = add('ground', 260, 360);
  const rail = join('return', 260, 330);
  const input = `${id}:${esp ? 'io23' : 'd2'}`, output = `${id}:${esp ? 'io18' : 'd9'}`;
  const analog = `${id}:${esp ? 'io34' : 'a0'}`;
  const resistor = add('resistor', 426, 124, 0, 330);
  const led = add('led', 544, 124);
  const ledReturn = join('led-return', 592, 330);
  line(output, `${resistor}:a`);
  line(`${resistor}:b`, `${led}:a`);
  line(`${led}:k`, ledReturn, rail, `${ground}:g`);
  line(`${id}:g`, join('board-ground', 153, 82), join('ground-return', 153, 330), rail);
  if (blink || esp) {
    const button = add('switch', 86, 124);
    circuit.components.find(item => item.id === button).closed = false;
    line(input, `${button}:b`);
    line(`${button}:a`, join('button-return', 38, 330), '@ground-return');
  }
  if (!blink) {
    const top = add('resistor', 440, 219, 0, 10000), bottom = add('resistor', 550, 219, 0, 10000);
    const midpoint = join('adc', 495, 219);
    line(`${id}:vcc`, join('supply', 377, 82), join('divider-supply', 377, 219), `${top}:a`);
    line(`${top}:b`, midpoint, `${bottom}:a`);
    line(`${bottom}:b`, join('divider-return', 620, 219), join('divider-ground', 620, 330), ledReturn);
    line(analog, join('adc-entry', 174, 208), join('adc-route', 174, 277), join('adc-sense', 495, 277), midpoint);
  }
  circuit.scope = { ...emptyScope(), ch1: output, ch2: blink ? input : analog, reference: `${ground}:g`,
    timeDiv: blink ? .2 : .001, ch1Div: esp ? 1 : 2, ch2Div: esp ? 1 : 2, level: esp ? 1.5 : 2.5 };
  circuit.meter = { ...emptyMeter(), red: blink ? output : analog, black: `${ground}:g` };
}
