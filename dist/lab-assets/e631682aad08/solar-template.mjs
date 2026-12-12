export const solarSlug = 'solar-battery-charger';
export const solarTemplate = {
  slug: solarSlug, type: 'solar', transient: true, featured: true,
  id: ['Rangkaian Pengisi Baterai Panel Surya dengan Cut-off Otomatis',
    'Simulasikan panel surya yang mengisi baterai Li-ion dan menghentikan arus pengisian saat penuh.',
    'Panel surya memasok daya ke pengendali pengisian. Pengendali membatasi arus, menahan tegangan saat baterai hampir penuh, lalu memutus arus pengisian saat sel penuh.',
    'Buka Hasil dan jalankan simulasi. Ikuti tahap CC, CV, dan Penuh. Periksa bahwa arus charger 0 A, lalu nyalakan beban dan lihat pengisian dimulai lagi pada 95%.'],
  en: ['Solar Battery Charger Circuit with Automatic Charge Cutoff',
    'Simulate a solar panel that charges a Li-ion battery and stops charging when the cell is full.',
    'The solar panel powers the charge controller. The controller limits current, holds voltage as the battery approaches full, and then cuts off charging.',
    'Open Results and run the simulation. Follow CC, CV, and Full, check that charger current is 0 A, then turn on the load and observe charging resume at 95%.'],
  related: ['power-supply-12v', 'led-capacitor-fade']
};

export function buildSolarExample({ add, join, line }) {
  const panel = add('solar-panel', 125, 241, 90);
  const charger = add('solar-charger', 356, 144);
  const battery = add('rechargeable', 561, 241, 90);
  const toggle = add('switch', 743, 165, 90);
  const load = add('resistor', 743, 288, 90, 47);
  const ground = add('ground', 356, 432);
  const panelFeed = join('panel-feed', 125, 144);
  const panelReturn = join('panel-return', 125, 378);
  const controllerReturn = join('charger-return', 356, 378);
  const batteryFeed = join('battery-feed', 561, 144);
  const batteryReturn = join('battery-return', 561, 378);
  const loadFeed = join('load-feed', 681, 144);
  const loadCorner = join('load-corner', 743, 90);
  const loadHigh = join('load-high', 681, 90);
  const loadReturn = join('load-return', 743, 378);
  line(`${panel}:p`, panelFeed, `${charger}:in`);
  line(`${charger}:out`, batteryFeed, `${battery}:p`);
  line(batteryFeed, loadFeed, loadHigh, loadCorner, `${toggle}:a`);
  line(`${toggle}:b`, `${load}:a`);
  line(`${panel}:n`, panelReturn, controllerReturn, batteryReturn, loadReturn, `${load}:b`);
  line(`${charger}:low`, controllerReturn, `${ground}:g`);
  line(`${battery}:n`, batteryReturn);
  return toggle;
}
