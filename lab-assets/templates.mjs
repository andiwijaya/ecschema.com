import { emptyCircuit, part, wire } from './model.mjs';

export const templates = [
  {
    slug: 'ohms-law',
    en: ['Ohm’s Law', 'Predict how changing resistance changes current and power.', 'A 12 V source drives current through a 1 kΩ resistor. Divide voltage by resistance to predict 12 mA. Multiply voltage by current to get 144 mW.', 'Run the example and select R1. Change it to 2 kΩ. Which readings are halved?'],
    id: ['Hukum Ohm', 'Prediksi pengaruh perubahan resistansi terhadap arus dan daya.', 'Baterai 12 V mengalirkan arus melalui resistor 1 kΩ. Bagi tegangan dengan resistansi untuk mendapat 12 mA. Kalikan tegangan dengan arus untuk mendapat 144 mW.', 'Jalankan contoh lalu pilih R1. Ubah nilainya menjadi 2 kΩ. Pembacaan mana yang turun menjadi setengah?'],
    readings: [['R1', '12 V', '12 mA', '144 mW']]
  },
  {
    slug: 'series',
    en: ['Series circuit', 'Follow the same current through two resistors.', 'In series, there is one path. R1 (1 kΩ) and R2 (2 kΩ) add to 3 kΩ. The current is 4 mA through both. The two drops, 4 V and 8 V, add to the battery voltage.', 'Select both resistors in turn. Then increase R2 and compare the current and each voltage drop.'],
    id: ['Rangkaian seri', 'Amati satu arus yang sama melalui dua resistor.', 'Dalam rangkaian seri, arus hanya punya satu jalur. R1 (1 kΩ) dan R2 (2 kΩ) berjumlah 3 kΩ. Arusnya 4 mA di kedua resistor. Jatuh tegangan 4 V dan 8 V berjumlah sama dengan tegangan baterai.', 'Pilih kedua resistor bergantian. Naikkan nilai R2 lalu bandingkan arus dan jatuh tegangan masing-masing.'],
    readings: [['R1', '4 V', '4 mA', '16 mW'], ['R2', '8 V', '4 mA', '32 mW']]
  },
  {
    slug: 'parallel',
    en: ['Parallel circuit', 'See how current divides between branches.', 'The two branches share the same two nodes, so each has 12 V across it. R1 draws 12 mA and R2 draws 6 mA. At a junction, those currents add to 18 mA.', 'Select each resistor and compare the currents. Remove a wire from one branch and check the current in the other branch.'],
    id: ['Rangkaian paralel', 'Lihat bagaimana arus terbagi di tiap cabang.', 'Kedua cabang berbagi dua simpul yang sama, sehingga masing-masing mendapat 12 V. R1 menarik 12 mA dan R2 menarik 6 mA. Pada simpul percabangan, keduanya berjumlah 18 mA.', 'Pilih setiap resistor dan bandingkan arusnya. Lepas kabel pada salah satu cabang lalu cek arus di cabang lainnya.'],
    readings: [['R1', '12 V', '12 mA', '144 mW'], ['R2', '12 V', '6 mA', '72 mW']]
  },
  {
    slug: 'voltage-divider',
    en: ['Voltage divider', 'Measure 6 V between the midpoint and ground.', 'Two equal 1 kΩ resistors in series split the source voltage equally. With no additional load at the midpoint, the probe reads 6 V relative to ground and current is 6 mA.', 'Select the positive probe and tap the midpoint. Put the negative probe on ground. Swap the probes and observe the sign.'],
    id: ['Pembagi tegangan', 'Ukur 6 V antara titik tengah dan ground.', 'Dua resistor seri bernilai 1 kΩ membagi tegangan baterai sama rata. Tanpa beban tambahan pada titik tengah, probe membaca 6 V terhadap ground dan arusnya 6 mA.', 'Pilih probe positif dan ketuk titik tengah. Pasang probe negatif ke ground. Tukar kedua probe dan amati perubahan tandanya.'],
    readings: [['R1', '6 V', '6 mA', '36 mW'], ['R2', '6 V', '6 mA', '36 mW']]
  },
  {
    slug: 'switch',
    en: ['Switch circuit', 'Open the path and watch the current fall to zero.', 'The closed ideal switch joins its two terminals. The 1 kΩ resistor carries 12 mA. Opening the switch breaks the loop and the current falls to 0 mA. A voltage can still exist across its open terminals.', 'Start the lab. Select S1 and open it. Compare current and voltage with the switch closed and open.'],
    id: ['Rangkaian sakelar', 'Buka jalur dan lihat arus turun ke nol.', 'Sakelar ideal yang tertutup menyatukan kedua terminalnya. Resistor 1 kΩ dialiri 12 mA. Saat sakelar dibuka jalurnya terputus dan arus turun menjadi 0 mA. Tegangan masih bisa ada di antara terminal sakelar yang terbuka.', 'Jalankan lab. Pilih S1 lalu buka sakelarnya. Bandingkan arus dan tegangan saat sakelar tertutup dan terbuka.'],
    readings: [['R1 (S1 closed / tertutup)', '12 V', '12 mA', '144 mW'], ['R1 (S1 open / terbuka)', '0 V', '0 mA', '0 mW']]
  },
  {
    slug: 'series-parallel',
    en: ['Series–parallel circuit', 'Track both the total current and the current in each branch.', 'R2 and R3 are 1 kΩ each in parallel, equivalent to 500 Ω. Add 1 kΩ in series for 1.5 kΩ overall. R1 carries 8 mA and drops 8 V. Each parallel branch gets 4 V and carries 4 mA.', 'Change R2 and compare both branch currents. Use a probe to check the voltage common to the branches.'],
    id: ['Rangkaian seri–paralel', 'Telusuri arus total dan arus setiap cabang.', 'R2 dan R3 masing-masing 1 kΩ tersusun paralel dan setara dengan 500 Ω. Tambahkan 1 kΩ secara seri sehingga resistansi total menjadi 1,5 kΩ. R1 dialiri 8 mA dan memiliki jatuh tegangan 8 V. Setiap cabang paralel mendapat 4 V dan dialiri 4 mA.', 'Ubah R2 lalu bandingkan arus kedua cabang. Gunakan probe untuk mengukur tegangan yang sama pada kedua cabang.'],
    readings: [['R1', '8 V', '8 mA', '64 mW'], ['R2', '4 V', '4 mA', '16 mW'], ['R3', '4 V', '4 mA', '16 mW']]
  }
];

export function templateCircuit(slug, language = 'en') {
  const lesson = templates.find(t => t.slug === slug) ?? templates[0];
  const circuit = emptyCircuit(lesson[language][0]);
  const add = (type, x, y, rotation = 0, ohms = 1000) => {
    const item = part(circuit, type, x, y);
    item.rotation = rotation;
    if (type === 'resistor') item.ohms = ohms;
    circuit.components.push(item);
    return item.id;
  };
  const join = (id, x, y) => { circuit.junctions.push({ id, x, y }); return `@${id}`; };
  const line = (...points) => points.slice(1).forEach((point, i) => wire(circuit, points[i], point));
  const parallel = ['parallel', 'series-parallel'].includes(lesson.slug);
  const b = add('battery', 140, 198, 90);
  const g = add('ground', 380, 321);
  const upper = join('top-left', 140, 105);
  const lower = join('bottom-left', 140, 290);
  const earth = join('earth', 380, 290);
  line(`${b}:p`, upper);
  line(`${b}:n`, lower, earth, `${g}:g`);
  if (parallel) {
    const leftRail = join('middle-top', 430, 105);
    const rightRail = join('right-top', 595, 105);
    const leftReturn = join('middle-bottom', 430, 290);
    const rightReturn = join('right-bottom', 595, 290);
    if (lesson.slug === 'series-parallel') {
      const first = add('resistor', 285, 105);
      line(upper, `${first}:a`); line(`${first}:b`, leftRail);
    } else line(upper, leftRail);
    const left = add('resistor', 430, 198, 90);
    const right = add('resistor', 595, 198, 90, lesson.slug === 'parallel' ? 2000 : 1000);
    line(leftRail, rightRail, `${right}:a`);
    line(leftRail, `${left}:a`);
    line(`${left}:b`, leftReturn, earth);
    line(`${right}:b`, rightReturn, leftReturn);
    circuit.probe = { p: leftRail, n: `${g}:g` };
  } else {
    const right = join('right-top', 595, 105);
    const bottom = join('right-bottom', 595, 290);
    if (lesson.slug === 'ohms-law') {
      const r = add('resistor', 380, 105);
      line(upper, `${r}:a`); line(`${r}:b`, right);
    } else {
      const r = add('resistor', 285, 105);
      const mid = join('midpoint', 435, 105);
      const second = lesson.slug === 'switch' ? add('switch', 515, 105) : add('resistor', 515, 105, 0, lesson.slug === 'series' ? 2000 : 1000);
      line(upper, `${r}:a`); line(`${r}:b`, mid, `${second}:a`); line(`${second}:b`, right);
      if (lesson.slug === 'voltage-divider') circuit.probe = { p: mid, n: `${g}:g` };
    }
    line(right, bottom, earth);
  }
  return circuit;
}
