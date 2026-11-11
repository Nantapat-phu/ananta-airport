/* Design-image pages and their clickable areas, mapped from the Figma prototype
   (figma.com/proto/BwGQlMZqsEVEDktXZnZwJk). Coordinates are in Figma frame pixels. */
(function () {
  // Figma frame id -> page route. The four working pages are real HTML; the rest show the exported design.
  const ROUTES = {
    '4:34272': '#/home',
    '4:34463': '#/flights',
    '81:2': '#/flights/new',
    '4:34644': '#/flights/TG102/edit',
  };
  const route = (id) => ROUTES[id] || '#/f/' + id.replace(':', '-');

  // Sidebar + top bar links shared by every desktop app frame (dx = top-bar icon shift for longer user names).
  const SIDEBAR = [
    [16, 195, 224, 48, '4:34272'], [16, 249, 224, 48, '4:34463'], [16, 303, 224, 48, '4:34833'],
    [16, 357, 224, 48, '4:35526'], [16, 411, 224, 48, '4:35693'], [16, 465, 224, 48, '4:35917'],
    [16, 519, 224, 48, '4:36080'], [16, 573, 224, 48, '4:36205'], [16, 649, 224, 48, '4:36599'],
    [16, 703, 224, 48, '50:252'],
  ];
  const chrome = (dx = 0) => [
    ...SIDEBAR,
    [1153 + dx, 26, 36, 36, '97:3600'], // bell (opens the notification pop-up on this page)
    [1193 + dx, 26, 36, 36, '4:36599'], // settings icon
  ];
  const TABS = [
    [293, 220, 195, 43, '4:34833'], [504, 220, 169, 43, '4:35085'], [684, 220, 167, 43, '4:35309'],
    [862, 220, 130, 43, '81:218'], [1004, 220, 140, 43, '81:456'], [1150, 220, 166, 43, '81:694'],
  ];
  const form = (y, cancelX, saveX, saveW, parent) => [[cancelX, y, 88, 51, parent], [saveX, y, saveW, 51, parent]];
  const darkHome = [...chrome(), [1266, 343, 117, 52, '4:34463']];

  const F = {
    '4:36468': { name: 'Authentication · Login', w: 1440, h: 900, hot: [
      [1096, 502, 114, 22, '50:207'], [792, 540, 418, 54, '35:1086'], [792, 608, 418, 26, '35:942']] },
    '35:1086': { name: 'Authentication · Email 2FA', w: 1440, h: 900, hot: [
      [792, 444, 414, 54, '4:34272'], [792, 584, 416, 20, '4:36468']] },
    '35:942': { name: 'Authentication · Registration', w: 1440, h: 1149, hot: [
      [792, 825, 414, 51, '35:1086'], [792, 894, 414, 21, '4:36468']] },
    '50:207': { name: 'Authentication · Reset password', w: 1440, h: 900, hot: [
      [792, 459, 414, 48, '4:36468'], [792, 528, 414, 18, '4:36468']] },

    '4:34833': { name: 'Airport management · Resource scheduling', w: 1440, h: 2352, hot: [...chrome(-11), ...TABS] },
    '4:35085': { name: 'Airport management · Personnel and shifts', w: 1440, h: 1800, hot: [...chrome(), ...TABS] },
    '4:35309': { name: 'Airport management · Ground equipment', w: 1440, h: 1683, hot: [...chrome(-21), ...TABS,
      [1226, 130, 182, 52, '81:2277'], [288, 745, 1096, 64, '81:2490']] },
    '81:218': { name: 'Airport management · Boarding gates', w: 1440, h: 1664, hot: [...chrome(-11), ...TABS,
      [1274, 130, 134, 52, '81:998'], [288, 727, 1096, 64, '81:1211']] },
    '81:456': { name: 'Airport management · Aircraft stands', w: 1440, h: 1664, hot: [...chrome(-11), ...TABS,
      [1265, 130, 143, 52, '81:1424'], [288, 727, 1096, 64, '81:1637']] },
    '81:694': { name: 'Airport management · Baggage carousels', w: 1440, h: 1664, hot: [...chrome(-21), ...TABS,
      [1245, 130, 163, 52, '81:1850'], [288, 727, 1096, 64, '81:2063']] },
    '81:998': { name: 'Boarding gates · Add gate', w: 1440, h: 1524, hot: [...chrome(), ...form(1368, 1154, 1254, 133, '81:218')] },
    '81:1211': { name: 'Boarding gates · Edit A4', w: 1440, h: 1524, hot: [...chrome(), ...form(1368, 1120, 1222, 166, '81:218')] },
    '81:1424': { name: 'Aircraft stands · Add stand', w: 1440, h: 1524, hot: [...chrome(), ...form(1368, 1144, 1246, 142, '81:456')] },
    '81:1637': { name: 'Aircraft stands · Edit Stand 04', w: 1440, h: 1524, hot: [...chrome(), ...form(1368, 1120, 1222, 166, '81:456')] },
    '81:1850': { name: 'Baggage carousels · Add carousel', w: 1440, h: 1524, hot: [...chrome(), ...form(1368, 1124, 1226, 162, '81:694')] },
    '81:2063': { name: 'Baggage carousels · Edit Carousel 01', w: 1440, h: 1524, hot: [...chrome(), ...form(1368, 1120, 1222, 166, '81:694')] },
    '81:2277': { name: 'Ground equipment · Add equipment', w: 1440, h: 1420, hot: [...chrome(), ...form(1264, 1106, 1206, 181, '4:35309')] },
    '81:2490': { name: 'Ground equipment · Edit BL-014', w: 1440, h: 1420, hot: [...chrome(), ...form(1264, 1120, 1222, 166, '4:35309')] },

    '4:35526': { name: 'Airport details · Area staff assignments', w: 1440, h: 1464, hot: chrome() },
    '4:35693': { name: 'Baggage · Tracking and exception', w: 1440, h: 1683, hot: [...chrome(-21), [1237, 130, 170, 52, '96:3108']] },
    '96:3108': { name: 'Baggage · Update status', w: 1440, h: 1527, hot: [...chrome(-21), ...form(1370, 1116, 1218, 170, '4:35693')] },
    '4:35917': { name: 'Report issues · Technical support', w: 1440, h: 1377, hot: chrome(-21) },
    '4:36080': { name: 'Send feedback · Anonymous and success', w: 1440, h: 1180, hot: chrome() },
    '4:36205': { name: 'Reports and activity · Manager', w: 1440, h: 1954, hot: chrome() },
    '4:36599': { name: 'Settings · Accessibility and notifications', w: 1440, h: 1547, hot: [...chrome(),
      [465, 435, 150, 96, '35:18'], [309, 696, 147, 42, '4:34272'], [465, 696, 144, 42, '35:249'],
      [621, 696, 144, 42, '35:480'], [777, 696, 144, 42, '35:711']] },
    '50:252': { name: 'Help center · FAQ and support', w: 1440, h: 1180, hot: [...chrome(),
      [309, 765, 162, 54, '4:35917'], [486, 765, 139, 54, '4:36080']] },
    '96:2703': { name: 'Notifications · All alerts', w: 1440, h: 1440, hot: [...chrome(),
      [1234, 130, 173, 52, '4:34463'],
      [309, 384, 756, 87, '4:34833'], [309, 489, 756, 96, '4:34644'], [309, 597, 756, 93, '81:694'],
      [309, 699, 756, 96, '4:34463'], [309, 804, 756, 93, '4:35085'], [309, 1023, 756, 87, '4:35309'],
      [309, 1128, 756, 90, '4:35309'], [309, 1239, 756, 87, '4:36205']] },
    '97:3600': { name: 'Home · Push notification', w: 1440, h: 1721, background: '4:34272', hot: [
      [752, 239, 198, 45, '4:35917'], [745, 398, 150, 30, '96:2703']] },
    '97:4235': { name: 'Home · Before check-in', w: 1440, h: 1721, hot: [...chrome(),
      [1131, 660, 114, 48, '4:34272'], [1266, 343, 117, 52, '4:34463']] },
    '35:18': { name: 'Home · Dark grey · Standard', w: 1440, h: 1442, hot: darkHome },
    '35:249': { name: 'Home · Dark grey · Deuteranopia', w: 1440, h: 1721, hot: darkHome },
    '35:480': { name: 'Home · Dark grey · Protanopia', w: 1440, h: 1442, hot: darkHome },
    '35:711': { name: 'Home · Dark grey · Tritanopia', w: 1440, h: 1442, hot: darkHome },
  };

  // Page colours sampled from the frames, used to extend each design past its 1440px canvas.
  // auth: blue panel + form background; others: sidebar, top bar, content, divider line.
  const THEME = {
    auth: { side: '#3B82F6', cb: '#F8FAFC' },
    light: { sb: '#FFFFFF', tb: '#FFFFFF', cb: '#F8FAFC', ln: '#E2E8F0' },
    dark: { sb: '#272A2F', tb: '#272A2F', cb: '#1D1F23', ln: '#41454D' },
    dim: { sb: '#B2B4BA', tb: '#B2B4BA', cb: '#ADB0B8', ln: '#9EA4B0' },
  };
  ['4:36468', '35:1086', '35:942', '50:207'].forEach((id) => { F[id].kind = 'auth'; });
  ['35:18', '35:249', '35:480', '35:711'].forEach((id) => { F[id].theme = 'dark'; });
  F['97:3600'].theme = 'dim';
  F['97:3600'].whole = true; // the notification popup crosses the top bar, so the workspace stays one piece
  // Airport management tab bar: keep every tab where it is and let only the bar's end grow,
  // so switching tabs does not move them.
  ['4:34833', '4:35085', '4:35309', '81:218', '81:456', '81:694'].forEach((id) => { F[id].pack = [[216, 269]]; });
  // These four frames have the logo centred in the sidebar; everything else in their sidebar matches
  // Schedule and resources, so draw their sidebar from that frame to keep the logo top-left like other pages.
  ['4:35309', '81:218', '81:456', '81:694'].forEach((id) => { F[id].sidebarFrom = '4:34833'; });
  // The bell opens this pop-up (cut from the push-notification frame) over the current page.
  const POPUP = { from: '97:3600', box: [741, 70, 440, 378], bell: [1171, 64], hot: [
    [752, 239, 198, 45, '4:35917'], [745, 398, 150, 30, '96:2703'], [1132, 94, 34, 34, 'close']] };

  window.FRAMES = { F, route, THEME, POPUP, START: '4:36468' };
})();
