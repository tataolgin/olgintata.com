// „Дуга преко крова”: нивои. Први свет је Ливада и бара код куће-лампе, други Воћњак и језеро. По четири нивоа, сваки у три тежине.
// Ниво се гради алаткама из svet.js. Бројеви су поља: колона, па ред тла (ред 11 је обична ливада).
// samo:'L', 'LS', 'ST'... значи да та ствар постоји само на тим тежинама (Лако, Средње, Тешко).
(function (root) {
  'use strict';
  var R = 11;
  // Наизменични мост преко баре: зрак (дан), па свици (ноћ), па опет зрак... Враћа колону где почиње друга обала.
  // „Лако”: између делова су острвца, па се лик мења на тлу. „Средње” и „Тешко”: између делова је вода,
  // па се лик мења у скоку; мере су у MOST (дужина дневног и ноћног дела и размак, у пољима).
  // rd је размак после дневног дела (скок Плавке са заменом у Мрачка), rn после ноћног (скок Мрачка са заменом у Плавку).
  var MOST = { L: { dan: 3, noc: 3, rd: 2, rn: 2 }, S: { dan: 3, noc: 3, rd: 1, rn: 1 }, T: { dan: 2, noc: 1, rd: 3.75, rn: 2.75 } };
  // Мере за „Тешко” су одабране мерењем (alat/prozori.js): са размаком 4 скок са свица на зрак човек не може да изведе.
  // mesec: ноћни делови су месечева стаза на језеру (други свет), а воду црта ниво
  function naizmenicno(g, c, r, delova, pcele, mesec) {
    var L = g.t === 'L', M = MOST[g.t], c0 = c, i, dan, duz, x;
    for (i = 0; i < delova; i++) {
      dan = i % 2 === 0; duz = dan ? M.dan : M.noc;
      if (i === delova - 1) duz += Math.ceil(c + duz - 1e-9) - (c + duz); // последњи део се продужи до обале
      if (dan) g.zrak(c, r, c + duz, r); else { var noc = mesec ? g.mesecina : g.svici; for (x = c; x < c + duz - 1 - 1e-9; x++) noc(x, x, r); noc(c + duz - 1, c + duz - 1, r); }
      if (pcele && dan && !L) g.pcela(c + duz / 2, r - 1.5, { ay: 1.1, per: 2.9, faza: i * 1.3, cvet: c + duz, cvetR: r + 0.2 });
      c += duz;
      if (i < delova - 1) { var rz = dan ? M.rd : M.rn; if (L) { g.zemlja(c, c + rz - 1, r); g.znak(c + (dan ? 0 : rz - 1), r, dan ? 'mracko' : 'plavka'); } c += rz; }
    }
    c = Math.round(c); if (!mesec) g.voda(c0, c - 1);
    return c;
  }
  var NIVOI = [
    {
      id: 'zrak', ime: 'Зрак и свици', sirina: 140, prijatelj: 'smesko',
      uvod: ['Дању сунчев зрак држи као мост, а низ коси зрак се клизи као низ тобоган.', 'Ноћу зрака нема, али засветле свици. Кад пут нестане, додирни сличицу и замени Плавку и Мрачка.'],
      prica: 'Свици светле сићушном светлошћу. Дању је једва приметимо, а мрак им даје прилику да засијају.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S';
        g.kuca(1, R); g.pocetak(4, R); g.drvo(8, R, 1);
        g.zemlja(0, 14, R); g.zemlja(15, 18, R - 1); g.zvezda(10, R - 3, 0);
        // прва провалија: мост од сунчевог зрака
        g.voda(19, 23);
        if (L) g.zrak(19, R - 1, 24, R - 1); else if (S) { g.zrak(19, R - 1, 20.5, R - 1); g.zrak(22.5, R - 1, 24, R - 1); } else { g.zrak(19, R - 1, 20, R - 1); g.zrak(23, R - 1, 24, R - 1); }
        g.zemlja(24, 40, R - 1); g.lampa(29, R - 1, { samo: 'LS' }); g.cvet(33, R - 1, 1); g.drvo(26, R - 1, 2); g.znak(37, R - 1, 'mracko');
        // друга провалија: свици
        g.voda(41, 45);
        if (L) g.svici(41, 45, R - 1); else if (S) { g.svici(41, 42, R - 1); g.svici(44, 45, R - 1); } else { g.svici(42, 42, R - 1); g.svici(45, 45, R - 1); }
        g.zvezda(43, R - 4, 2);
        // брдо и златни тобоган
        g.zemlja(46, 62, R - 1); g.zemlja(50, 62, R - 2); g.zemlja(54, 62, R - 3); g.zemlja(58, 62, R - 4);
        g.cvet(48, R - 1, 2); g.lampa(60, R - 4); g.znak(58, R - 4, 'plavka');
        g.voda(63, 74);
        if (L) g.zrak(63, R - 4, 75, R); else if (S) { g.zrak(63, R - 4, 68, R - 4 + 5 / 3); g.zrak(70, R - 4 + 7 / 3, 75, R); } else { g.zrak(63, R - 4, 67, R - 4 + 4 / 3); g.zrak(70.5, R - 4 + 2.5, 75, R); }
        g.zvezda(L ? 69 : 72, L ? R - 3 : R - 2, 1);
        g.zemlja(75, 95, R); g.lampa(77, R, { samo: 'L' }); g.lampa(91, R, { samo: 'T' }); g.zbun(81, R); g.cvet(86, R, 0); g.drvo(90, R, 1); g.znak(93, R, 'plavka');
        // наизменични мост до Смешка
        var k = naizmenicno(g, 96, R, 4);
        g.zemlja(k, 139, R); g.lampa(k + 2, R, { samo: 'LS' }); g.cvet(k + 5, R, 1); g.cvet(k + 16, R, 2); g.drvo(k + 20, R, 1);
        g.cilj(k + 11, R, 'smesko');
      }
    },
    {
      id: 'suncokreti', ime: 'Сунцокрети и пчеле', sirina: 150, prijatelj: 'medena',
      uvod: ['Мали сунцокрет дању гледа за сунцем, а ноћу враћа главу назад. Глава му је степеник, сваки пут са друге стране.', 'Пчеле дању зује око цвећа, а ко их дотакне губи срце. Ноћу спавају, па тада прођи поред њих.'],
      prica: 'Мали сунцокрет цео дан окреће главу за сунцем, од истока до запада, а ноћу је полако враћа ка истоку.',
      gradi: function (g) {
        var L = g.t === 'L';
        g.pocetak(3, R); g.zemlja(0, 20, R); g.drvo(6, R, 2);
        // прва пчела над цвећем
        g.cvet(11, R, 1); g.cvet(13, R, 2); g.znak(8, R, 'mracko');
        g.pcela(13.5, R - 1.6, { ay: 1.1, per: 3.2, cvet: 13, cvetR: R });
        g.pcela(11.5, R - 1.6, { ay: 1.1, per: 3.2, faza: Math.PI, cvet: 11, cvetR: R, samo: 'ST' });
        // сунцокрет као степеник на зид
        g.suncokret(18, R, 2); g.znak(16, R, 'plavka');
        g.zemlja(21, 30, R - 3); g.lampa(23, R - 3);
        // леја са пчелама
        g.zemlja(31, 46, R); g.cvet(35, R, 0); g.cvet(37, R, 1); g.cvet(39, R, 2); g.znak(32, R, 'mracko');
        g.pcela(37.5, R - 1, { ax: 2.2, ay: 0.5, per: 4, k: 2, cvet: 37, cvetR: R });
        g.pcela(37.5, R - 1, { ax: 2.2, ay: 0.5, per: 4, k: 2, faza: Math.PI, cvet: 35, cvetR: R, samo: 'ST' });
        g.zvezda(37, R - 4, 1);
        // степенице од сунцокрета до високе ливаде
        g.znak(44, R, 'plavka'); g.suncokret(47, R, 2); g.suncokret(49, R, 4);
        g.pcela(50, R - 5.6, { ax: 1.5, ay: 0.7, per: 3.6, k: 2, cvet: 49, cvetR: R - 4, samo: 'ST' });
        g.zemlja(52, 62, R - 5); g.lampa(54, R - 5, { samo: 'LS' }); g.drvo(58, R - 5, 1);
        // два сунцокрета у бари
        g.voda(63, 72); g.zemlja(65, 65, R); g.suncokret(65, R, 4); g.zemlja(69, 69, R); g.suncokret(69, R, 4);
        g.zvezda(67, R - 6, 0);
        g.pcela(67.5, R - 4.9, { ax: 2.4, ay: 0.4, per: 4.4, k: 2, cvet: 69, cvetR: R - 4, samo: 'ST' });
        g.zemlja(73, 92, R); g.lampa(74, R, { samo: 'L' }); g.znak(75, R, 'mracko');
        // друга леја, па зид до циља
        g.cvet(78, R, 0); g.cvet(80, R, 1); g.cvet(82, R, 2); g.cvet(84, R, 0);
        g.pcela(79.5, R - 1.5, { ay: 1.2, per: 2.6, cvet: 78, cvetR: R }); g.pcela(83.5, R - 1.5, { ay: 1.2, per: 2.6, faza: 2, cvet: 84, cvetR: R });
        g.pcela(81.5, R - 1.5, { ay: 1.2, per: 2.6, faza: 4, cvet: 82, cvetR: R, samo: 'T' });
        g.znak(87, R, 'plavka'); g.suncokret(90, R, 2);
        g.zemlja(93, 100, R - 3); g.zvezda(96, R - 6, 2); g.lampa(94, R - 3, { samo: 'LS' });
        g.zemlja(101, 108, R); g.cvet(104, R, 1); g.lampa(102, R, { samo: 'LT' });
        var k = naizmenicno(g, 109, R, 3, true);
        g.zemlja(k, 149, R); g.cvet(k + 4, R, 1); g.cvet(k + 7, R, 2); g.drvo(k + 16, R, 2);
        g.cilj(k + 10, R, 'medena');
      }
    },
    {
      id: 'kola', ime: 'Велика кола', sirina: 160, prijatelj: 'sova',
      uvod: ['Ноћу се на небу виде Велика кола, седам звезда. По њима се прелази преко провалије.', 'Где сија заборављен екран, звезде и свици се не виде. Додирни екран да га угасиш.'],
      prica: 'Звезде су на небу и дању, али их јако Сунце сакрије. Виде се тек кад падне мрак.',
      gradi: function (g) {
        var L = g.t === 'L';
        g.pocetak(3, R); g.zemlja(0, 16, R); g.drvo(5, R, 1); g.znak(13, R, 'mracko');
        if (g.t === 'T') { g.suncokret(8, R, 2); g.daska(10, 12, R - 3); g.ekran(11, R - 3, 10); } else g.zbun(9, R);
        // Велика кола преко прве провалије
        g.voda(17, 24); g.kola(17, R); g.zvezda(21, R - 4, 2);
        g.zemlja(25, 42, R); g.lampa(26, R, { samo: 'LS' });
        // екран гаси степенице од свитаца
        if (L) g.ekran(31, R, 8); else { g.suncokret(28, R, 2); g.daska(30, 32, R - 3); g.ekran(31, R - 3, 8); }
        g.svici(36, 37, R - 1); g.svici(38, 39, R - 2); g.svici(40, 40, R - 3);
        g.zemlja(41, 56, R - 4); g.lampa(43, R - 4); g.drvo(47, R - 4, 2); g.zvezda(50, R - 7, 1); g.znak(54, R - 4, 'plavka');
        // тобоган низ зрак
        g.voda(57, 68); g.zrak(57, R - 4, 69, R);
        g.zemlja(69, 86, R); g.lampa(70, R, { samo: 'L' }); g.zbun(75, R); g.drvo(80, R, 1);
        // Велика кола над острвцетом са екраном
        g.voda(87, 94); g.zemlja(88, 89, R + 1); g.ekran(89, R + 1, 6);
        g.kola(87, L ? R : R - 1); g.zvezda(92, L ? R - 3 : R - 4, 2);
        if (L) { g.zemlja(95, 114, R); } else { g.zemlja(95, 114, R); g.zemlja(95, 96, R - 1); }
        g.lampa(97, R, { samo: 'LS' });
        // степенице од свитаца и Велика кола до сове
        if (!L) g.ekran(110, R, 6);
        g.svici(101, 102, R - 1); g.svici(103, 104, R - 2); g.svici(105, 106, R - 3);
        g.kola(107, R - 3);
        g.zemlja(115, 122, R - 3); g.lampa(117, R - 3);
        var k = naizmenicno(g, 123, R - 3, 3);
        g.zemlja(k, 159, R - 3); g.drvo(k + 14, R - 3, 2);
        g.cilj(k + 8, R - 3, 'sova');
      }
    },
    {
      id: 'jez', ime: 'Јеж тражи пут', sirina: 124, prijatelj: 'jez',
      uvod: ['Јеж дању спава, а ноћу тражи пут до свог жбуна. Иде за Мрачком, али само по равном.', 'Иди напред, отвори му пут и сачекај га. У плавом сјају екрана јеж мисли да је дан и заспи.'],
      prica: 'Неке животиње дању спавају, а ноћу су будне. Плава светлост екрана ноћу буни и нас: тело мисли да је још дан.',
      gradi: function (g) {
        var L = g.t === 'L';
        g.pocetak(3, R); g.zemlja(0, 22, R); g.jez(8, R, 112); g.znak(5, R, 'mracko'); g.drvo(13, R, 1);
        // свици преко прве баре
        g.voda(23, 27); g.svici(23, 27, R); g.zvezda(25, R - 3, 2);
        g.zemlja(28, 45, R); g.lampa(29, R);
        // екран успава јежа
        if (L) g.ekran(41, R, 6); else { g.suncokret(37, R, 2); g.daska(39, 41, R - 3); g.ekran(40, R - 3, 7); }
        g.voda(46, 50); g.svici(46, 50, R);
        g.zemlja(51, 84, R); g.lampa(52, R, { samo: 'LS' });
        // зид са тунелом: јеж иде кроз тунел, а деца преко зида
        g.blok(59, 65, R - 3, R - 1); g.brisi(59, 65, R - 1, R - 1); g.tunel(59, 65, R - 1);
        g.suncokret(56, R, 2); g.znak(54, R, 'plavka'); g.zvezda(62, R - 6, 1);
        g.lampa(67, R, { samo: 'L' }); g.znak(68, R, 'mracko');
        // леја са пчелама
        g.cvet(72, R, 0); g.cvet(74, R, 1); g.cvet(76, R, 2);
        g.pcela(73.5, R - 1.4, { ay: 1.1, per: 2.8, cvet: 72, cvetR: R }); g.pcela(76.5, R - 1.4, { ay: 1.1, per: 2.8, faza: 1.5, cvet: 76, cvetR: R, samo: 'ST' });
        g.pcela(75, R - 2.6, { ax: 2, ay: 0.3, per: 3.4, k: 2, cvet: 74, cvetR: R, samo: 'T' });
        // бара: екран на дасци гаси свице, до њега води зрак
        g.voda(85, 93); g.svici(85, 93, R);
        g.znak(79, R, 'plavka'); g.suncokret(81, R, 2);
        if (L) g.zrak(83, R - 3, 88, R - 3); else if (g.t === 'S') { g.zrak(83, R - 3, 85.5, R - 3); g.svici(87, 87, R - 3); } else g.zrak(83, R - 3, 84.75, R - 3); // са краћим зраком скок до даске човек не може да изведе
        g.daska(88, 90, R - 3); g.ekran(89, R - 3, 5); g.zvezda(89, R - 6, 0);
        g.zrak(91, R - 3, 94, R - 3);
        g.zemlja(94, 123, R); g.lampa(95, R, { samo: 'LS' }); g.znak(97, R, 'mracko'); g.drvo(102, R, 2);
        g.zbun(112, R); g.cilj(117, R, 'jez'); g.drvo(121, R, 1);
      }
    },
    // ---------- други свет: Воћњак и језеро ----------
    {
      id: 'seme', svet: 1, ime: 'Семе у мраку', sirina: 122, prijatelj: 'cvrcak',
      uvod: ['Семе почиње да клија у мраку, у тамној земљи. Кад му Мрачко приђе, оно никне.', 'Дању пасуљ рашири листове ка сунцу, па се по њима пење као уз степенице. Ноћу их спусти.'],
      prica: 'Сваки цвет и свако дрво почели су живот у мраку, као семе у земљи. Кад никну, треба им светлост да расту.',
      tacke: [{ c: 47.5, r: R - 5 }], // за бота (alat/resi.js): са пасуља на висораван, да не сиђе пред зид
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S';
        g.pocetak(3, R); g.zemlja(0, 14, R); g.vocka(6, R, 'jabuka'); g.znak(9, R, 'mracko');
        // прво семе: пасуљ је степеник на зид
        g.seme(12, R, 2); g.zvezda(13, R - 5, 0);
        g.zemlja(15, 27, R - 3); g.lampa(17, R - 3); g.vocka(21, R - 3, 'kruska', 1); g.znak(25, R - 3, 'mracko');
        // свици преко јаруге
        g.voda(28, 33);
        if (L) g.svici(28, 33, R - 3); else if (S) { g.svici(28, 29, R - 3); g.svici(32, 33, R - 3); } else { g.svici(28, 28, R - 3); g.svici(31, 31, R - 3); }
        g.zemlja(34, 45, R); g.lampa(35, R, { samo: 'LS' });
        // леја са пчелама и семе усред ње
        g.cvet(38, R, 0); g.cvet(40, R, 1); g.cvet(44, R, 2);
        g.seme(42, R, 4, { prvi: -1 }); g.zvezda(43.5, R - 7, 1);
        g.pcela(39.5, R - 1.6, { ay: 1.1, per: 3, cvet: 38, cvetR: R, samo: 'ST' });
        g.pcela(42.5, R - 3.2, { ax: 2.2, ay: 0.3, per: 3.6, k: 2, cvet: 44, cvetR: R, samo: 'T' });
        g.zemlja(46, 60, R - 5); g.lampa(48, R - 5); g.vocka(54, R - 5, 'sljiva');
        // два семена, једно над другим: са првог пасуља на даску, а на дасци чека друго семе
        g.zemlja(61, 74, R); g.znak(63, R, 'mracko');
        g.seme(66, R, 4, { prvi: -1 });
        g.daska(69, 72, R - 6); g.seme(71, R - 6, 2); g.zvezda(69, R - 9, 2);
        g.zemlja(75, 86, R - 8); g.lampa(77, R - 8); g.vocka(81, R - 8, 'jabuka', 1); g.znak(84, R - 8, 'plavka');
        // тобоган низ зрак до цврчка
        g.voda(87, 98);
        if (L) g.zrak(87, R - 8, 99, R - 4); else if (S) { g.zrak(87, R - 8, 92, R - 8 + 5 / 3); g.zrak(94, R - 8 + 7 / 3, 99, R - 4); } else { g.zrak(87, R - 8, 91, R - 8 + 4 / 3); g.zrak(94.5, R - 8 + 2.5, 99, R - 4); }
        g.zemlja(99, 104, R - 4); g.lampa(100, R - 4, { samo: 'L' }); g.zemlja(105, 121, R); g.cvet(107, R, 1); g.cvet(116, R, 2); g.vocka(119, R, 'kruska');
        g.cilj(112, R, 'cvrcak');
      }
    },
    {
      id: 'mesecina', svet: 1, ime: 'Месечева стаза', sirina: 142, prijatelj: 'zaba',
      uvod: ['Ноћу месец направи светлу стазу преко језера, и Мрачко по њој хода. Дању стазе нема.', 'Под облаком нема ни месечине ни сунчевог зрака. Локвањи и даске су увек ту, па на њима сачекај да облак прође.'],
      prica: 'Месец светли туђом светлошћу: само враћа светлост коју му шаље мама Сунчица.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', V = R + 1; // V је ред воде у језеру
        g.pocetak(3, R); g.zemlja(0, 13, R); g.vocka(6, R, 'kruska'); g.znak(10, R, 'mracko'); g.trska(13, R);
        g.zemlja(14, 15, V);
        // прво језеро: месечева стаза
        g.voda(16, 29, V);
        if (L) g.mesecina(16, 29, V); else if (S) { g.mesecina(16, 20, V); g.mesecina(23, 29, V); } else { g.mesecina(16, 20, V); g.mesecina(24, 29, V); }
        g.zvezda(21.5, R - 2, 2);
        g.zemlja(30, 31, V); g.zemlja(32, 46, R); g.trska(32, R); g.lampa(34, R); g.vocka(39, R, 'jabuka'); g.znak(44, R, 'mracko');
        // друго језеро: облак плови изнад стазе, а локвањи су места за чекање
        g.zemlja(47, 48, V); g.voda(49, 67, V); g.mesecina(49, 67, V);
        if (L) { g.oblak(53, 63, 3, { per: 16 }); g.lokvanj(54.5, V); g.lokvanj(58, V); g.lokvanj(61.5, V); }
        else if (S) { g.oblak(53, 63, 4, { per: 12 }); g.lokvanj(55, V); g.lokvanj(61, V); }
        else { g.oblak(52, 64, 5, { per: 9 }); g.lokvanj(58, V); }
        g.zvezda(S ? 60.5 : 57.5, V - 3, 1);
        g.zemlja(68, 69, V); g.zemlja(70, 79, R); g.trska(70, R); g.lampa(72, R); g.znak(74, R, 'mracko');
        // семе, па високи зрак у комадима преко трећег језера
        g.seme(77, R, 4, { prvi: -1 });
        g.zemlja(80, 84, R - 5); g.lampa(82, R - 5, { samo: 'LS' }); g.znak(83, R - 5, 'plavka');
        g.voda(85, 104, V); g.zraci(85, 104, R - 5);
        if (L) { g.oblak(89, 100, 3, { per: 16 }); g.daska(89, 90, R - 5); g.daska(94, 95, R - 5); g.daska(99, 100, R - 5); }
        else if (S) { g.oblak(88, 101, 4, { per: 13 }); g.daska(91, 92, R - 5); g.daska(97, 98, R - 5); }
        else { g.oblak(88, 101, 5, { per: 9 }); g.daska(94, 95, R - 5); }
        g.zvezda(94, R - 8, 0);
        g.zemlja(105, 109, R - 5); g.lampa(106, R - 5); g.zemlja(110, 113, R - 2); g.zemlja(114, 125, R); g.vocka(118, R, 'sljiva'); g.trska(125, R);
        g.zemlja(126, 129, V); g.voda(130, 141, V); g.lokvanj(134.5, V); g.lokvanj(138, V);
        g.cilj(129, V, 'zaba');
      }
    },
    {
      id: 'vocnjak', svet: 1, ime: 'Воћњак под облацима', sirina: 150, prijatelj: 'slepimis',
      uvod: ['И Велика кола се сакрију кад наиђе облак. Звезде су и даље горе, само их не видимо.', 'Свици светле сами, па их облак не гаси. Гаси их само плави сјај екрана, зато прво угаси екран.'],
      prica: 'Облак не гаси ни сунце ни звезде. Само стане између, па њихова светлост не стигне до нас.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S';
        g.pocetak(3, R); g.zemlja(0, 17, R); g.vocka(6, R, 'jabuka'); g.vocka(11, R, 'sljiva', 1); g.znak(14, R, 'mracko');
        // Велика кола преко потока, а над њима плови облак
        g.voda(18, 25); g.kola(18, R); g.zvezda(22, R - 4, 2);
        g.oblak(15, 28, L ? 2 : S ? 3 : 4, { per: L ? 16 : S ? 12 : 9 });
        g.zemlja(26, 39, R); g.lampa(27, R);
        // екран гаси степеник од свитаца; свици воде до даске на којој чека семе
        if (L) g.ekran(31, R, 5); else { g.suncokret(28, R, 2); g.daska(30, 32, R - 3); g.ekran(31, R - 3, 6); } // сјај не сме да дохвати Велика кола (до колоне 25)
        g.cvet(33, R, 0); g.cvet(39, R, 2);
        g.svici(34, 35, R - 2); g.daska(36, 38, R - 3); g.seme(37, R - 3, 2); g.zvezda(38, R - 8, 1);
        g.pcela(34, R - 4.4, { ay: 1.3, per: 2.8, cvet: 33, cvetR: R, samo: 'T' }); // чува пречицу са даске на даску
        g.zemlja(40, 52, R - 5); g.lampa(42, R - 5); g.vocka(47, R - 5, 'kruska'); g.znak(50, R - 5, 'plavka');
        // зрак у комадима над потоком, а облак плови преко њега. На средини је место за чекање.
        g.voda(53, 68); g.zraci(53, 68, R - 5);
        if (L) { g.oblak(56, 65, 3, { per: 16 }); g.daska(57, 58, R - 5); g.daska(63, 64, R - 5); }
        else if (S) { g.oblak(55, 66, 4, { per: 12 }); g.daska(60, 61, R - 5); }
        else { g.oblak(55, 66, 5, { per: 9 }); g.svici(60, 61, R - 5); } // „Тешко”: под облаком се чека као Мрачко на свицима, који светле сами
        g.zvezda(60, R - 8, 0);
        g.zemlja(69, 80, R - 5); g.lampa(70, R - 5); g.vocka(75, R - 5, 'jabuka', 1);
        // до слепог миша: двоја Велика кола преко језерцета, са острвцетом у средини
        g.zemlja(81, 95, R); g.lampa(83, R, { samo: 'LS' }); g.vocka(88, R, 'sljiva'); g.znak(93, R, 'mracko');
        g.voda(96, 113); g.kola(96, R); g.zemlja(104, 105, R); g.kola(106, R);
        if (L) g.oblak(105, 116, 3, { per: 16 }); else if (S) g.oblak(94, 116, 4, { per: 14 }); else { g.oblak(93, 106, 4, { per: 9 }); g.oblak(104, 117, 4, { per: 9, faza: Math.PI }); }
        g.zemlja(114, 149, R); g.vocka(119, R, 'jabuka'); g.cvet(123, R, 1); g.vocka(136, R, 'kruska'); g.cvet(131, R, 2);
        g.cilj(126, R, 'slepimis');
      }
    },
    {
      id: 'vrba', svet: 1, ime: 'До велике врбе', sirina: 124, prijatelj: 'pufnica',
      uvod: ['Преко целог језера, до велике врбе на другој обали. Требаће ти све што знаш.', 'Не жури. Пре сваког корака погледај где је облак и на чему стојиш.'],
      prica: 'Језеро је мирно као стакло, па се у њему све види наопачке: дрвеће, облаци и месец.',
      tacke: [{ c: 69.5, r: R - 5 }, { c: 78.6, r: R + 1, vodoravno: true, samo: 'T' }], // за бота (alat/resi.js): врх високог пасуља, па месечина на коју Мрачко слеће
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', V = R + 1;
        g.pocetak(3, R); g.zemlja(0, 11, R); g.vocka(5, R, 'jabuka'); g.znak(8, R, 'mracko'); g.trska(11, R); g.zemlja(12, 13, V);
        // месечева стаза до првог острва
        if (L) g.mesecina(14, 21, V); else if (S) { g.mesecina(14, 16, V); g.mesecina(19, 21, V); } else { g.mesecina(14, 15, V); g.mesecina(19, 21, V); }
        g.zemlja(22, 25, V); g.lampa(22, V, { samo: 'LS' });
        // семе на острву, па зрак у комадима до стене; над зраком облак
        g.seme(24, V, 4, { prvi: -1 });
        g.zraci(27, 34, V - 4); g.zvezda(30, V - 7, 1);
        if (L) { g.oblak(28, 33, 3, { per: 16 }); g.daska(30, 31, V - 4); } else if (S) { g.oblak(28, 33, 3, { per: 11 }); g.daska(30, 31, V - 4); } else { g.oblak(28, 33, 4, { per: 9 }); g.svici(30, 31, V - 4); }
        g.zemlja(35, 38, V - 4); g.lampa(36, V - 4); g.znak(37, V - 4, 'mracko');
        // са стене Мрачко слеће на месечеву стазу; локвањи су места за чекање док облак прође
        g.mesecina(39, 54, V); g.zvezda(46, V - 3, 2);
        if (L) { g.oblak(42, 51, 3, { per: 16 }); g.lokvanj(42.5, V); g.lokvanj(46.5, V); g.lokvanj(50.5, V); }
        else if (S) { g.oblak(42, 51, 4, { per: 12 }); g.lokvanj(44, V); g.lokvanj(46.5, V); g.lokvanj(49.5, V); }
        else { g.oblak(41, 52, 5, { per: 9 }); g.lokvanj(46.5, V); }
        g.zemlja(55, 58, V); g.lampa(56, V);
        // Велика кола од острва до острва
        g.kola(59, V); g.zvezda(63, V - 4, 0);
        if (S) g.oblak(57, 69, 3, { per: 12 }); else if (!L) g.oblak(57, 69, 4, { per: 9 });
        g.zemlja(67, 70, V); g.lampa(70, V, { samo: 'LS' });
        // високи пасуљ: са врха Плавка низ тобоган („Лако”) или скок, па Мрачко полако слеће на месечину
        g.seme(68, V, 6);
        if (L) g.zrak(71, V - 6, 80, V - 1); else if (S) g.mesecina(75, 79, V); else g.mesecina(78, 79, V);
        g.zemlja(80, 83, V); g.lampa(81, V); g.znak(83, V, 'plavka');
        // наизменични мост од зрака и месечине до друге обале
        var k = naizmenicno(g, 84, V, 4, false, true);
        g.voda(14, k - 1, V);
        g.zemlja(k, k + 1, V); g.zemlja(k + 2, 123, R); g.trska(k + 2, R); g.vrba(k + 12, R); g.cvet(k + 5, R, 1); g.cvet(k + 17, R, 0);
        g.cilj(k + 7, R, 'pufnica');
      }
    },
    // ---------- трећи свет: Брдо пред вече. Нивои су виши (22 реда), а ред тла у подножју је B = 19. ----------
    {
      id: 'poslednji', svet: 2, visina: 22, ime: 'Последњи зрак', sirina: 110, prijatelj: 'zec',
      uvod: ['Пред вече је сунце ниско, па је зрак дугачак и спушта се све до подножја брда.', 'Зрак који прође кроз крошњу шета, јер ветар њише грање. Стани на њега и понеће те.'],
      prica: 'Увече је сунце ниско, па зрак до нас путује кроз много више ваздуха. Плава боја се успут расеје, а до нас стигне наранџаста.',
      tacke: [{ c: 29.5, r: 17 }, { c: 50.5, r: 13 }, { c: 58.5, r: 11 }], // за бота (alat/resi.js): обала после сваког зрака шетача и врх
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        g.pocetak(3, B); g.zemlja(0, 13, B); g.bor(6, B, 2); g.cvet(9, B, 1); g.znak(11, B, 'plavka');
        g.zemlja(14, 17, B - 2);
        // први усек: зрак шетач носи преко потока
        g.zemlja(18, 25, B); g.potok(18, 25, B - 1); g.krosnja(23, B - 8, 15);
        if (L) g.setac(18, 23, B - 2, { sir: 3, per: 10 }); else if (S) g.setac(18, 23, B - 2, { sir: 3, per: 8 }); else g.setac(18, 24, B - 2, { sir: 2, per: 7 });
        g.zvezda(22, B - 5, 1);
        g.zemlja(26, 33, B - 2); g.lampa(27, B - 2); g.bor(31, B - 2);
        // степеник са свицима до ноћне звездице
        g.zemlja(34, 39, B - 4); g.svici(36, 37, B - 6); g.zvezda(37, B - 9, 2); g.znak(38, B - 4, 'plavka');
        // други усек: зрак шетач иде укосо, као покретне степенице
        g.zemlja(40, 46, B - 2); g.potok(40, 46, B - 3); g.krosnja(45, B - 11, 37);
        if (L) g.setac(40, 44, B - 4, { r1: B - 6, sir: 3, per: 10 }); else if (S) g.setac(40, 44, B - 4, { r1: B - 6, sir: 3, per: 8 }); else g.setac(40, 45, B - 4, { r1: B - 6, sir: 2, per: 7 });
        g.zemlja(47, 52, B - 6); g.lampa(48, B - 6);
        g.zemlja(53, 62, B - 8); g.bor(57, B - 8, 2); g.lampa(60, B - 8, { samo: 'ST' }); g.znak(61, B - 8, 'plavka');
        // последњи зрак: дугачак тобоган са врха до подножја. На „Средње” и „Тешко” је у комадима, па се са краја скаче.
        g.zemlja(63, 109, B); g.bor(68, B, 2); g.bor(74, B); g.zbun(82, B);
        if (L) { g.zrak(63, B - 8, 87, B); g.zvezda(75, B - 5.4, 0); }
        else if (S) { g.zrak(63, B - 8, 72, B - 5); g.zrak(74.5, B - 4 - 1 / 6, 87, B); g.zvezda(73, B - 7.4, 0); }
        else { g.zrak(63, B - 8, 69, B - 6); g.zrak(72, B - 5, 78, B - 3); g.zrak(81, B - 2, 87, B); g.zvezda(79, B - 5.4, 0); }
        g.bor(92, B); g.cvet(95, B, 0); g.cvet(102, B, 2); g.bor(105, B, 2);
        g.cilj(98, B, 'zec');
      }
    },
    {
      id: 'roj', svet: 2, visina: 22, ime: 'Рој свитаца', sirina: 128, prijatelj: 'slavuj',
      uvod: ['Ноћу се свици скупе у рој и лете тамо-амо. Стани на рој као Мрачко и понеће те.', 'Рој лети и увис. Сачекај га доле, па се са њим попни уз стену.'],
      prica: 'Свици светле да би се у мраку пронашли. Свака врста трепће на свој начин, као да се дозивају.',
      tacke: [{ c: 26.5, r: 19 }, { c: 37.5, r: 13 }, { c: 60.5, r: 13 }, { c: 69.5, r: 9 }], // за бота (alat/resi.js): обала после сваког роја
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        g.pocetak(3, B); g.zemlja(0, 11, B); g.bor(5, B); g.znak(9, B, 'mracko');
        // рој носи преко баре
        g.voda(12, 21);
        if (L) g.roj(12, 19, B, { sir: 3, per: 10 }); else if (S) g.roj(12, 20, B, { sir: 2, per: 9 }); else g.roj(12, 20, B, { sir: 2, per: 7 });
        g.zvezda(17, B - 3, 2);
        g.zemlja(22, 31, B); g.lampa(23, B); g.bor(27, B, 2);
        // рој који лети увис, уз стену
        g.voda(32, 33); g.roj(32, 32, B, { r1: B - 6, per: L ? 10 : 8 });
        g.zemlja(34, 45, B - 6); g.lampa(35, B - 6);
        // сунцокрет води до дневне звездице, а на „Средње” и „Тешко” и до екрана који гаси рој
        g.suncokret(39, B - 6, 2); g.zvezda(41, B - 11, 1);
        if (L) g.ekran(44, B - 6, 6); else { g.daska(42, 43, B - 9); g.ekran(43, B - 9, 6); }
        g.zemlja(46, 57, B - 4); g.potok(46, 57, B - 5);
        if (L) g.roj(46, 55, B - 6, { sir: 3, per: 11 }); else if (S) g.roj(46, 56, B - 6, { sir: 2, per: 10 }); else g.roj(46, 56, B - 6, { sir: 2, per: 8 });
        g.zemlja(58, 63, B - 6); g.lampa(59, B - 6);
        // други лет увис, до врха
        g.zemlja(64, 65, B - 4); g.potok(64, 65, B - 5); g.roj(64, 64, B - 6, { r1: B - 10, per: L ? 10 : 8 });
        g.zemlja(66, 77, B - 10); g.lampa(67, B - 10); g.bor(73, B - 10, 2); g.znak(76, B - 10, 'plavka');
        // низ брдо тобоганом
        g.zemlja(78, 127, B); g.bor(84, B, 2); g.bor(93, B); g.zbun(101, B);
        if (L) { g.zrak(78, B - 10, 108, B); g.zvezda(92, B - 6.6, 0); }
        else if (S) { g.zrak(78, B - 10, 90, B - 6); g.zrak(92.5, B - 5 - 1 / 6, 108, B); g.zvezda(91, B - 8.4, 0); }
        else { g.zrak(78, B - 10, 87, B - 7); g.roj(88, 92, B - 5, { sir: 3, per: 8 }); g.daska(95, 96, B - 5); g.zrak(97, B - 5, 112, B); g.zvezda(91.5, B - 7, 0); }
        g.bor(119, B, 2); g.cvet(114, B, 1); g.cvet(123, B, 2);
        g.cilj(117, B, 'slavuj');
      }
    },
    {
      id: 'leptiri', svet: 2, visina: 22, ime: 'Ноћни лептири', sirina: 126, prijatelj: 'leptir',
      uvod: ['Ноћни лептири не уједају, али кад ти залепршају око главе, не видиш куда идеш. Ноћу лете око фењера, а дању спавају.', 'Пчеле раде обрнуто. Поред фењера прођи дању, поред цвећа ноћу, а између је мирно место за замену.'],
      prica: 'Неке животиње спавају дању, а живе ноћу. За њих је ноћ исто што је за нас дан.',
      tacke: [{ c: 28.5, r: 19 }, { c: 39.5, r: 13 }, { c: 67.5, r: 13 }, { c: 75.5, r: 11 }], // за бота (alat/resi.js)
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        // први фењер се пролази дању, а преко баре воде свици
        g.pocetak(3, B); g.zemlja(0, 15, B); g.bor(1, B, 2); g.znak(5, B, 'plavka');
        g.fenjer(9, B); g.leptir(9.5, B - 1.25, { ax: 2, ay: 0.3, per: 3.4, fenjer: 9, fenjerR: B });
        g.znak(14, B, 'mracko');
        g.voda(16, 19); g.svici(16, 19, B); g.zvezda(18, B - 3, 2);
        // цвеће са пчелом (пролази се ноћу), мирно место са лампом, фењер са лептиром (пролази се дању)
        g.zemlja(20, 37, B); g.cvet(22, B, 0); g.cvet(24, B, 2); g.pcela(23.5, B - 1.25, { ax: 1.6, ay: 0.3, per: 3, cvet: 24, cvetR: B });
        g.lampa(26, B); g.znak(27, B, 'plavka');
        g.fenjer(30, B); g.leptir(30.5, B - 1.25, { ax: 1.4, ay: 0.3, per: 3.2, faza: 1.5, fenjer: 30, fenjerR: B });
        g.zvezda(30, B - 4, 1);
        // степенице од свитаца уз стену; на „Средње” и „Тешко” их чува лептир
        g.znak(33, B, 'mracko');
        g.svici(34, 35, B - 2); g.svici(36, 37, B - 4);
        g.zemlja(38, 49, B - 6); g.lampa(39, B - 6); g.fenjer(41, B - 6, { samo: 'ST' }); g.bor(45, B - 6);
        g.leptir(36.5, B - 5.4, { ax: 0, ay: 1.2, per: 3, fenjer: 41, fenjerR: B - 6, samo: 'ST' });
        // рој преко усека; на „Средње” и „Тешко” на другој обали лети лептир, па се слеће као Плавка
        g.zemlja(50, 61, B - 4); g.potok(50, 61, B - 5);
        if (L) g.roj(50, 59, B - 6, { sir: 3, per: 12 }); else if (S) g.roj(50, 60, B - 6, { sir: 2, per: 11 }); else g.roj(50, 60, B - 6, { sir: 2, per: 9 });
        g.zemlja(62, 69, B - 6);
        g.fenjer(S ? 64 : 63, B - 6, { samo: 'ST' }); g.leptir(S ? 64.5 : 63.5, B - 7.25, { ax: 1.3, ay: 0.3, per: 3.2, fenjer: S ? 64 : 63, fenjerR: B - 6, samo: 'ST' });
        g.lampa(67, B - 6);
        g.zemlja(70, 79, B - 8); g.bor(74, B - 8, 2); g.znak(78, B - 8, 'plavka');
        // низ брдо тобоганом, поред фењера на којима лептири спавају
        g.zemlja(80, 125, B); g.fenjer(86, B); g.fenjer(95, B); g.bor(100, B);
        if (L) { g.zrak(80, B - 8, 104, B); g.zvezda(92, B - 5.4, 0); }
        else if (S) { g.zrak(80, B - 8, 89, B - 5); g.zrak(91.5, B - 4 - 1 / 6, 104, B); g.zvezda(90, B - 7.4, 0); }
        else { g.zrak(80, B - 8, 86, B - 6); g.zrak(89, B - 5, 95, B - 3); g.zrak(98, B - 2, 104, B); g.zvezda(96, B - 5.4, 0); }
        // алеја: фењер (дању), мирно место, цвеће (ноћу), па до пријатеља
        g.lampa(105, B, { samo: 'LS' });
        g.fenjer(108, B); g.leptir(108.5, B - 1.25, { ax: 1.4, ay: 0.3, per: 3.2, fenjer: 108, fenjerR: B });
        g.znak(111, B, 'mracko');
        g.cvet(113, B, 1); g.cvet(115, B, 0); g.pcela(L ? 114.5 : 113.8, B - 1.25, { ax: 1.4, ay: 0.3, per: 3, cvet: 115, cvetR: B });
        g.cilj(120, B, 'leptir');
      }
    },
    {
      id: 'nizbrdo', svet: 2, visina: 22, ime: 'Низ брдо', sirina: 108, prijatelj: 'srna',
      uvod: ['До врха воде пасуљ, зрак шетач и рој свитаца. Свако носи само у своје доба.', 'Са врха се низ два дугачка зрака стиже до подножја. Не жури: сачекај да ти стаза приђе.'],
      prica: 'Ујутру и увече су сенке дугачке, јер је сунце ниско. У подне, кад је сунце највише, сенка је најкраћа.',
      tacke: [{ c: 14.5, r: 14 }, { c: 31.5, r: 12 }, { c: 41.5, r: 8 }, { c: 66.5, r: 13 }], // за бота (alat/resi.js)
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        g.pocetak(3, B); g.zemlja(0, 11, B); g.bor(1, B); g.znak(5, B, 'mracko');
        // пасуљ уз прву стену: Мрачко га пробуди, Плавка се попне
        g.seme(8, B, 4, { prvi: -1 }); g.zemlja(12, 21, B - 5); g.lampa(13, B - 5); g.bor(15, B - 5, 2); g.znak(18, B - 5, 'plavka');
        // зрак шетач укосо преко усека; са њега се скаче до дневне звездице
        g.zemlja(22, 28, B - 3); g.potok(22, 28, B - 4); g.krosnja(27, B - 13, 19);
        if (L) g.setac(22, 26, B - 5, { r1: B - 7, sir: 3, per: 10 }); else if (S) g.setac(22, 26, B - 5, { r1: B - 7, sir: 3, per: 8 }); else g.setac(22, 27, B - 5, { r1: B - 7, sir: 2, per: 7 });
        g.zvezda(25, B - 9.5, 1);
        g.zemlja(29, 34, B - 7); g.lampa(30, B - 7); g.znak(33, B - 7, 'mracko');
        // рој увис до врха; на „Средње” и „Тешко” се са њега на врх скаче
        var vrh = L ? 37 : S ? 38 : 39;
        g.zemlja(35, vrh - 1, B - 5); g.potok(35, vrh - 1, B - 6); g.zemlja(vrh, 46, B - 11);
        g.roj(35, 35, B - 7, { r1: B - 11, per: L ? 10 : 8 });
        // врх: сунцокрет ноћу окрене главу ка звездици
        g.lampa(40, B - 11); g.suncokret(43, B - 11, 2); g.zvezda(42, B - 15.5, 2); g.znak(45, B - 11, 'plavka');
        // низ брдо: два дугачка зрака, а између њих зараван са лампом
        g.zemlja(47, 62, B - 2); g.svici(60, 61, B - 4); g.zemlja(63, 68, B - 6); g.lampa(65, B - 6); g.zemlja(69, 107, B);
        g.bor(52, B - 2); g.bor(74, B, 2); g.stena(80, B); g.bor(91, B); g.zbun(99, B); g.bor(103, B, 2);
        if (L) { g.zrak(47, B - 11, 63, B - 6); g.zrak(69, B - 6, 87, B); g.zvezda(78, B - 4.25, 0); }
        else if (S) { g.zrak(47, B - 11, 61, B - 6.625); g.zrak(69, B - 6, 76.5, B - 3.5); g.zrak(79, B - 2 - 2 / 3, 87, B); g.zvezda(77, B - 5.7, 0); }
        else { g.zrak(47, B - 11, 57, B - 7.875); g.roj(58.5, 61, B - 6, { sir: 2, per: 7 }); g.zrak(69, B - 6, 74, B - 4.3333); g.zrak(77, B - 3.3333, 81, B - 2); g.zrak(84, B - 1, 87, B); g.zvezda(75, B - 6.9, 0); }
        g.cilj(96, B, 'srna');
      }
    },
    // ---------- четврти свет: Ветровита долина ----------
    {
      // 13. Ново: ветар. Дању дува уз долину (удесно), ноћу низ долину (улево), и носи само лика који је у ваздуху.
      id: 'vetar', svet: 3, visina: 22, ime: 'Ветар уз брдо', sirina: 76, prijatelj: 'vetruska',
      uvod: ['У овој долини ветар не стаје. Дању дува уз брдо, а ноћу низ брдо. Ветроказ ти показује куда.', 'Ветар те носи само док си у ваздуху. Кад ти дува у леђа, скок је дужи. Кад ти дува у лице, скок је кратак и тачан. Замени Плавку и Мрачка и ветар се окрене.'],
      prica: 'Дању сунце загреје падине. Топао ваздух је лакши, пење се, и ветар дува уз брдо. Ноћу се падине охладе, хладан ваздух је тежи, па се слива низ брдо у долину.',
      tacke: [{ c: 42.5, r: 19 }, { c: 63.5, r: 13, red: -250 }, { c: 46.5, r: 16, samo: 'L', red: 340 }, { c: 44.5, r: 12, samo: 'ST', red: 290 }, { c: 37.5, r: 16, samo: 'ST', red: 500 }, { c: 20.5, r: 12, red: 1000 }], // за бота: обала после баре, зараван после степеница, полица пред једрењем
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19, c, e, p, i;
        // почетак у заветрини; лево у води стена са ветрушком, на коју се одавде не може
        g.zemlja(6, 14, B); g.pocetak(8, B); g.voda(0, 5); g.zemlja(1, L ? 4 : S ? 3 : 2, 16); g.cilj(2, 16, 'vetruska');
        g.znak(12, B, 'plavka'); g.vetrokaz(13, B);
        g.vetar(0, 75, 0, 15); g.vetar(15, 75, 16, 21);
        // бара: дању ветар дува у леђа, па Плавка прескаче размаке које иначе не може
        var obala;
        if (L) { g.zemlja(19, 21, B); g.zemlja(26, 28, B); g.zemlja(33, 35, B); obala = 40; }
        else if (S) { g.zemlja(19, 20, B); g.zemlja(25, 26, B); g.zemlja(31, 32, B); obala = 37; }
        else { g.daska(19.5, 20, B); g.daska(25.5, 26, B); g.daska(31.5, 32.5, B); obala = 38; }
        g.voda(15, obala - 1); g.zvezda(L ? 23.5 : S ? 22.5 : 22.75, B - 3.6, 1);
        g.zemlja(obala, 44, B); g.lampa(42, B); g.znak(43, B, 'mracko');
        // ветровите степенице: ноћу ветар дува у лице, па Мрачко скаче ситно и тачно
        var t0;
        if (L) { for (i = 0; i < 5; i++) g.daska(45.5 + 2.5 * i, 46.5 + 2.5 * i, B - 1 - i); t0 = 58; g.zvezda(50.5, B - 5.4, 2); }
        else if (S) { for (i = 0; i < 5; i++) g.daska(45.75 + 2.05 * i, 46.05 + 2.05 * i, B - 1 - i); t0 = 56; g.zvezda(50, B - 5.4, 2); }
        else { for (i = 0; i < 5; i++) g.zemlja(46 + 2 * i, 46 + 2 * i, B - 1 - i); t0 = 56; g.zvezda(50, B - 5.4, 2); }
        g.voda(45, t0 - 1);
        g.zemlja(t0, t0 + 9, B - 6); g.lampa(t0 + 2, B - 6); g.vetrokaz(t0 + 5, B - 6);
        // назад улево кроз крошње: ноћу ветар дува у леђа Мрачку
        c = t0 - (L ? 2 : 3); g.daska(c - 3, c - 1, 12); c -= 3;            // прва даска, ред више
        g.zvezda(t0 - (L ? 1.5 : 2), 10.3, 2);
        c -= (L ? 3 : S ? 4 : 4.5); g.daska(c - 3, c - 1, 12); e = c - 3;   // друга даска
        // једрење: Мрачко пада полако, а ветар га носи до даске четири реда ниже
        if (L) { g.daska(e - 6, e - 2, 16); p = e - 6; } else if (S) { g.daska(e - 7, e - 4, 16); p = e - 7; } else { g.daska(e - 7, e - 5, 16); p = e - 7; }
        g.lampa(p + 1, 16, { samo: 'LS' }); g.znak(p, 16, 'plavka');
        // степенице од зрака улево: дању ветар дува Плавки у лице
        var raz = L ? 1 : S ? 1.4 : 1.6;
        for (i = 0; i < 3; i++) { p -= raz; g.zrak(p - 2, 15 - i, p, 15 - i); p -= 2; }
        p -= raz;
        // полица изнад почетка; са њеног левог краја Мрачко једри до ветрушке
        var led = L ? 6 : S ? 8 : 11;
        g.daska(led, p - 1, 12); g.lampa(led + 3, 12); g.znak(led + 1, 12, 'mracko');
        g.drvo(9, B, 2); g.stena(41, B); g.drvo(t0 + 7, B - 6, 2);
      }
    },
    {
      // 14. Ново: змај. Ветар га држи десно од кочића дању, а лево ноћу; кад се лик замени, змај у луку пређе на другу страну и понесе онога ко на њему стоји.
      id: 'zmajevi', svet: 3, visina: 22, ime: 'Змајеви', sirina: 104, prijatelj: 'paucic',
      uvod: ['Деца су оставила змајеве везане за кочиће. Ветар држи сваког змаја на својој страни: дању десно, ноћу лево.', 'Стани на змаја, па замени Плавку и Мрачка. Ветар се окрене, а змај те у луку пренесе на другу страну. Највише је на средини лука.'],
      prica: 'Змај лети зато што ветар удара у његову косу површину и гура је навише. Канап га држи да не одлети, па змај увек стоји низ ветар од онога ко га држи.',
      tacke: [{ c: 22.5, r: 19 }, { c: 41.5, r: 14 }, { c: 71.5, r: 12, samo: 'ST' }, { c: 71.5, r: 14, samo: 'L' }, { c: 25, r: 18 }, { c: 78, r: 11, samo: 'ST' }], put: ['k1', 'z1', 't1', 't5', 'k2', 'p1', 's1', 't2', 'k3', 'z2', 'p2', 's2', 't3', 't4', 't6', 'k4', 'z3', 'p3', 's3'], // за бота (alat/resi.js)
      saLuka: [{ zm: 1, c0: 39, c1: 54, r: 14, samo: 'ST' }, { zm: 2, c0: 69, c1: 85, r: 12, samo: 'ST' }, { zm: 3, c0: 91, c1: 104, r: 6, samo: 'ST' }],
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19, sir = L ? 3.5 : S ? 3 : 2.5, tra = L ? 1.6 : S ? 1.3 : 1.1, f = L ? 14 : 12;
        g.vetar(0, 103, 0, 21);
        // 1. први змај носи преко баре; звездица је на врху лука
        g.zemlja(0, 10, B); g.pocetak(3, B); g.znak(8, B, 'mracko'); g.vetrokaz(6, B); g.voda(11, 19); // кочић стоји у води, па се бара не може прескочити у два скока
        g.zmaj(15, B, { duz: 5, ugao: 70, sir: sir, tra: tra });
        g.zvezda(15, L || S ? 12.8 : 11.6, 1);
        // 2. са змаја на зараван: на „Лако” преко степеника, иначе скоком са змаја док је високо
        g.zemlja(20, 30, B); g.lampa(22, B); g.stog(24, 25, B - 1); g.voda(31, 38);
        g.zmaj(30, B, { duz: L ? 6 : 6.5, ugao: 70, sir: sir, tra: tra });
        g.zemlja(38, 38, 16, { samo: 'L' }); g.zemlja(39, 53, 14); g.lampa(41, 14); g.znak(50, 14, 'mracko');
        // 3. провалија са стеном у средини; кочић је на стени. Ноћна звездица је на врху лука, за повратак улево.
        g.voda(54, L ? 65 : 68); g.zemlja(59, 60, 16);
        g.zmaj(59.5, 16, { duz: 7, ugao: 70, sir: sir, tra: tra });
        g.zvezda(59.5, L ? 7.8 : 6.6, 2);
        g.zemlja(L ? 66 : 69, 84, f); g.lampa(71, f); g.znak(74, f, 'mracko');
        // 4. последњи змај: циљ је на заравни изнад њега
        g.stog(77, 78, f - 1); g.voda(85, 90);
        g.zmaj(83, f, { duz: L ? 6 : S ? 6.3 : 6.5, ugao: 70, sir: sir, tra: tra });
        g.zvezda(86, f - 8.2, 0);
        g.zemlja(91, 103, L ? f - 2 : f - 6); g.cilj(98, L ? f - 2 : f - 6, 'paucic');
        g.drvo(1, B, 2); g.zbun(27, B); g.drvo(46, 14, 2); g.bor(43, 14); g.stena(80, f); g.bor(101, L ? f - 2 : f - 6);
      }
    },
    {
      // 15. Ново: облак који носи ветар. Док је дан плови удесно, док је ноћ улево. Под њим нема ни зрака ни месечеве стазе, па лик заменом бира где је сенка.
      id: 'oblak', svet: 3, ime: 'Облак слуша ветар', sirina: 120, prijatelj: 'lasta',
      uvod: ['Облак иде куда ветар дува: док је дан плови удесно, а док је ноћ улево. Под њим нема ни сунчевог зрака ни месечеве стазе.', 'Не мораш да га чекаш. Одгурај га: остани Плавка док не оде довољно удесно, или Мрачко док не оде улево. Па тек онда пређи.'],
      prica: 'Облаци не плове сами. Носи их ветар. Зато по облацима можеш да видиш куда ветар дува високо изнад тебе. Некад горе дува на другу страну него доле при земљи.',
      tacke: [{ c: 20.5, r: 11 }, { c: 36.5, r: 11 }, { c: 74.5, r: 11 }], // за бота (alat/resi.js)
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', R = 11, brz = L ? 3 : 3.5, c;
        g.vetar(0, 119, 0, 13);
        // 1. облак стоји над зраком: Плавка га одгура удесно, па Мрачко мора да пређе месечеву стазу пре него што се врати
        g.zemlja(0, 10, R); g.pocetak(3, R); g.znak(8, R, 'plavka'); g.vetrokaz(9, R); g.voda(11, 29, R + .2); g.drvo(1, R, 2);
        g.zraci(11, 18, R); g.zemlja(19, 21, R); g.lampa(20, R); g.znak(21, R, 'mracko');
        if (L || S) { g.mesecina(22, 27, R); g.zemlja(28, 29, R); } else { g.mesecina(22, 28, R); g.zemlja(29, 29, R); }
        g.oblak(14, 42, 7, { vetar: true, brz: brz, od: 14 });
        g.zvezda(15, R - 2, 1); g.zemlja(30, 45, R); g.lampa(36, R); g.znak(41, R, 'plavka');
        // 2. иди за сенком: облак је ноћу дошао над почетак моста, дању бежи удесно, а Плавка је бржа од њега
        g.voda(46, 59, R + .2); g.zraci(46, 59, R);
        g.oblak(48, 72, 6, { vetar: true, brz: brz, od: 72 });   // ноћ почиње још на првом острвцу, па облак већ плови улево док Мрачко прилази
        g.zvezda(53, R - 2, 1, { samo: 'L' }); g.zvezda(58, R - 3.2, 1, { samo: 'ST' });
        g.zemlja(60, 76, R); g.lampa(68, R); g.znak(74, R, 'plavka'); // други облак дању стане изнад ове обале, па не заклања трећи мост
        // 3. мост наизменично, а облак је испред: сваки ноћни део га вуче назад. Острвца су за чекање и замену.
        c = 77;
        for (var i = 0; i < 3; i++) {
          g.zraci(c, c + 3, R); c += 4; g.lokvanj(c + 0.75, R); c += 1.5;
          if (i < 2 || !L) { g.mesecina(c, c + (L ? 2 : 3), R); c += L ? 3 : 4; g.lokvanj(c + 0.75, R); c += 1.5; }
        }
        g.voda(77, Math.ceil(c) - 1, R + .2); g.zemlja(Math.ceil(c), 119, R);
        g.oblak(82, 112, L ? 5 : S ? 6 : 7, { vetar: true, brz: brz, od: 112 });
        g.zvezda(95, R - 2, 2);
        g.cilj(115, R, 'lasta'); g.vrba(111, R); g.trska(31, R); g.zbun(64, R); g.drvo(71, R, 2); g.bor(39, R);
      }
    },
    {
      // 16. Ново: маслачак. Ко ухвати пахуљу, лебди: полако пада, а носи га само ветар, дању удесно, ноћу улево. Заменом се скреће.
      id: 'maslacak', svet: 3, visina: 30, ime: 'На маслачку', sirina: 74, prijatelj: 'roda',
      uvod: ['На ивици расте велики маслачак. Ухвати његову пахуљу и полетећеш: полако падаш, а ветар те носи.', 'Док лебдиш, не можеш да трчиш. Скрећеш само заменом: Плавку ветар носи удесно, Мрачка улево. Слетиш ли на зрак или на свице, мораш бити онај кога они држе.'],
      prica: 'Семе маслачка лети на падобрану од стотинак танких длачица. Изнад њега се прави мали вртлог ваздуха који га држи, па ветар може да га однесе веома далеко.',
      tacke: [{ c: 25.5, r: 12 }, { c: 22.5, r: 18 }, { c: 22.5, r: 24 }], put: ['m1', 'l1', 't1', 'm2', 'l2', 't2', 'm3', 'l3', 't3', 'm4', 'l4'], // за бота (alat/resi.js)
      letovi: [{ lik: 'plavka', c0: 24, c1: 32, r: 12, z: 0 }, { lik: 'plavka', c0: 19, c1: 29, r: 18, z: 1 }, { lik: 'mracko', c0: 20, c1: 29, r: 24, z: 2 },
        { lik: 'plavka', L: { c0: 36, c1: 49, r: 26 }, S: { c0: 37, c1: 42, r: 26 }, T: { c0: 33.5, c1: 37.5, r: 26 } }],
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 27;
        g.vetar(0, 77, 0, 29);
        // 1. право: пахуља сама донесе до стене пет редова ниже (ко је промаши, само сиђе на њу)
        g.zemlja(0, 9, 7); g.pocetak(3, 7); g.vetrokaz(2, 7); g.maslacak(8, 7, { trag: ['plavka'] }); g.znak(5, 7, 'plavka');
        g.zvezda(16, 6.7, 1);
        g.blok(10, 33, 12, L ? 12 : 13); g.lampa(27, 12);
        // 2. око ивице: удесно до високе стене, па као Мрачко назад улево, испод прве стене. Доле је језерце: ко касни, врати се на лампу.
        // Висока стена и језерце затварају пролаз, па се до доње стене не може прескочити трећи лет.
        g.maslacak(32, 12, { trag: ['plavka', 66] }); g.znak(30, 12, 'plavka');
        g.zvezda(33, L ? 13.5 : 14.4, 2);
        g.blok(37, 38, 8, 20); g.blok(L || S ? 29 : 28, 36, 20, 20); g.potok(L || S ? 29 : 28, 36, 19);
        g.blok(19, L || S ? 28 : 27, 18, 20); g.lampa(22, 18);
        // 3. исто на другу страну: улево до литице, па као Плавка удесно, под стену
        g.maslacak(20, 18, { trag: ['mracko', 150] }); g.znak(21, 18, 'mracko');
        g.zvezda(10.5, 18.5, 0);
        g.blok(20, 28, 24, 25); g.lampa(22, 24);
        g.voda(10, L ? 48 : S ? 50 : 42, B);
        // 4. слетање на светлост: зрак држи само Плавку, свици само Мрачка. Одатле преко језера до роде.
        g.maslacak(27, 24, { trag: ['plavka'] });
        if (L) { g.zraci(36, 48, 26); g.zemlja(49, 73, B); }
        else if (S) { g.zraci(37, 41, 26); g.mesecina(44, 50, 27); g.zemlja(51, 73, B); }
        else { g.svici(33.5, 36.5, 26); g.lokvanj(39, B); g.zemlja(43, 73, B); }
        g.drvo(0, 7); g.drvo(22, 12, 2); g.bor(63, B, 2); g.cilj(66, B, 'roda'); g.vrba(70, B); g.trska(58, B);
      }
    },
    {
      // 17. Ново: лед. Ноћу се бара полако леди, дању се лед полако топи. Док је довољно дебео, носи оба лика.
      tacke: [{ c: 25, r: 12 }, { c: 39, r: 12 }, { c: 56.5, r: 7 }, { c: 69.5, r: 12 }, { c: 80.5, r: 12, samo: 'L' }, { c: 83.5, r: 12, samo: 'S' }, { c: 87.5, r: 12, samo: 'T' }], // за бота (alat/resi.js)
      id: 'led', svet: 4, ime: 'Лед на бари', sirina: 138, prijatelj: 'saran',
      led: { L: { ledi: 3, topi: 6 }, S: { ledi: 4, topi: 4.5 }, T: { ledi: 5, topi: 3.4 }, drzi: 0.35 }, // секунди до пуне дебљине и од пуне до нуле; носи изнад drzi
      uvod: ['Зима је на измаку. Ноћу је још мраз и бара се леди. Дању сунце греје и лед се топи. Ни једно ни друго није одмах.',
        'Мрачко нека сачека да лед побели: тада је дебео. Кад дође Плавка, лед почне да пуца, али је још мало носи. Сунчевих зрака има само дању, зато пожури са леда на зрак.'],
      prica: 'Вода је чудна: кад се заледи, постане лакша, па лед плива. Зато се бара леди одозго, а не од дна. Испод леда вода остаје течна, и рибе у њој мирно презиме.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', V = R + 1, d, e, p, x, k, duz, rz, zr;
        // почетак; прва бара се ноћу заледи и Мрачко је пређе
        g.zemlja(0, 11, R); g.pocetak(3, R); g.bor(6, R, 2); g.znak(9, R, 'mracko');
        g.zemlja(12, 13, V); g.voda(14, 23, V); g.led(14, 23, V); g.zvezda(18.5, R - 2, 2);
        g.zemlja(24, 25, V); g.zemlja(26, 37, R); g.lampa(28, R); g.bor(31, R); g.znak(35, R, 'mracko');
        // друга бара: на високу обалу воде само сунчеви зраци, а њих има само дању
        g.zemlja(38, 39, V); g.voda(40, 53, V); g.led(40, 53, V);
        if (L) { g.zrak(44, V - 2, 48, V - 2); g.zrak(49.5, V - 4, 53, V - 4); }
        else if (S) { g.zrak(45, V - 2, 48, V - 2); g.zrak(50, V - 4, 53, V - 4); }
        else { g.zrak(46, V - 2.2, 48, V - 2.2); g.zrak(50.3, V - 4.2, 53, V - 4.2); }
        g.zvezda(48.75, V - 6, 1);
        g.zemlja(54, 68, R - 4); g.lampa(56, R - 4); g.bor(61, R - 4, 2); g.znak(66, R - 4, 'mracko');
        // трећа бара: ноћу лептир чува средину, па преко иде Плавка, док лед још држи
        d = L ? 9 : S ? 12 : 16;
        g.zemlja(69, 70, V); g.voda(71, 70 + d, V); g.led(71, 70 + d, V); g.fenjer(70, V);
        // пар лептира лети заједно, један ниско и један високо: ноћу се не може ни испод ни преко њих
        var lc = S ? 77 : 75.5, la = L ? 2.5 : S ? 3.5 : 3;
        g.leptir(lc, V - 1, { ax: la, ay: 0.3, per: 3.4, fenjer: 70, fenjerR: V }); g.leptir(lc, V - 2.4, { ax: la, ay: 0.3, per: 3.4, fenjer: 70, fenjerR: V });
        if (!L && !S) g.daska(80, 81, V);                                               // камен за предах: у једном трку лед не издржи
        e = 71 + d; g.zemlja(e, e + 1, V); g.zemlja(e + 2, e + 12, R); g.lampa(e + 4, R); g.bor(e + 7, R, 2); g.znak(e + 10, R, 'mracko');
        // четврта бара: мост наизменце, плоча леда па зрак. Зрака има само дању, а лед дању не траје.
        p = e + 13; g.zemlja(p, p + 1, V);
        duz = L ? 5 : S ? 4 : 3; zr = L ? 3 : S ? 3 : 2; rz = L ? 1.5 : S ? 1.8 : 1.5; x = p + 2;
        var poc = x;
        for (k = 0; k < 3; k++) {
          g.led(x, x + duz - 1, V); x += duz;
          if (k < 2) { g.zrak(x + rz, V - 1, x + rz + zr, V - 1); if (k === 0) g.zvezda(x + rz + zr / 2 - 0.5, V - 3.6, 1); x += rz + zr + rz; }
        }
        x = Math.ceil(x); g.voda(poc, x - 1, V);
        g.zemlja(x, x + 1, V); g.zemlja(x + 2, this.sirina - 1, R); g.bor(x + 10, R, 2);
        g.cilj(x + 7, R, 'saran');
      }
    },
    {
      // 18. Ново: грудва. Дању је Плавка гура; на снегу расте, на сунцу се топи. Ноћу је залеђена: не помера се и не топи се.
      tacke: [{ c: 22.5, r: 7 }, { c: 50, r: 7 }], put: ['g1', 't1', 'g2', 'z1', 't2', 'z2', 'z3', 'g3', 'g4', 'g5'], // за бота (alat/resi.js)
      guraj: [{ g: 0, c: 19.4, r: 0.76 }, { g: 1, c: 36.8 }, { g: 2, c: 72, samo: 'T' }, { g: 2, c: 68, samo: 'T' }, { g: 2, glava: true }],
      id: 'grudva', svet: 4, ime: 'Грудва за Снешка', sirina: 110, prijatelj: 'snesko',
      grudva: { L: { raste: 0.06, topi: 0.03 }, S: { raste: 0.06, topi: 0.04 }, T: { raste: 0.06, topi: 0.06 }, r0: 0.5, min: 0.4, max: 1.25, gura: 90 }, // поља полупречника по пољу котрљања и по секунди на сунцу
      uvod: ['Док сунце греје, снег је лепљив. Гурни грудву преко снега и она расте. Са велике грудве се скаче више.',
        'На сунцу се грудва топи, а у хладу и ноћу не. Ноћу је залеђена, па стоји чврсто. Снешку треба глава: ни превелика ни премала.'],
      prica: 'Грудва се најлакше прави кад је напољу око нуле. Тада се пахуље мало отопе и лепе се једна за другу. На великом мразу снег је сув и растресит, па неће да се слепи.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', H = R - 4, h1 = L ? 3 : S ? 3.4 : 3.6;
        // 1. прва грудва: по снегу расте, па се са ње Плавка попне на зид
        g.zemlja(0, 20, R); g.pocetak(3, R); g.znak(5, R, 'plavka'); g.balvan(5, R); g.sneg(6, 20, R); g.grudva(8, R); g.bor(1, R, 2);
        g.zemlja(21, 60, H); g.lampa(22, H);
        // 2. друга грудва: Мрачко са ње скаче на свице, а са премале не дохвата. Под бором је хлад: ту грудва чека колико треба
        //    (29.12.2026: на сунцу се стопила пре него што је стигао да се попне и замени лика).
        g.balvan(23, H); g.sneg(24, 33, H); g.grudva(26, H); g.bor(36.5, H, 3); g.hlad(35, 38, { r: H }); g.znak(34, H, 'mracko');
        g.svici(37, 47, H - h1); g.zvezda(42.5, H - h1 - 2, 2);
        g.brisi(42, 46, H, R); g.potok(42, 46, R);
        g.lampa(49, H); g.bor(54, H, 2); g.znak(58, H, 'plavka');
        // 3. трећа грудва је Снешкова глава: дугачак пут по сунцу, хлад под бором и капија
        g.zemlja(61, 109, R); g.lampa(62, R); g.balvan(63, R); g.sneg(64, 72, R); g.grudva(66, R);
        g.svici(75, 76, R - 2); g.svici(77.5, 78.5, R - 3.6); g.zvezda(78, R - 5.6, 2);
        g.bor(80, R, 3); g.hlad(79, 81);
        g.zrak(84, R - 2.2, 86, R - 2.2); g.zrak(87.5, R - 4.2, 89.5, R - 4.2); g.zvezda(88, R - 6.4, 1);
        g.kapija(93, R, 1.8);
        g.cilj(97, R, 'snesko', { glava: [L ? 0.5 : S ? 0.55 : 0.6, 0.9] });
        g.bor(102, R, 2); g.bor(106, R);
      }
    },
    {
      // 19. Ново: поток тече само дању. Санте плове и точак се окреће док је Плавка ту; кад дође Мрачко, све стане где се затекло.
      tacke: [{ c: 30.5, r: 19 }, { c: 59, r: 19 }, { c: 72, r: 18.2 }], tocak: [{ x: 32 * 24, c0: 41.8, r: 12 }], // за бота (alat/resi.js)
      id: 'vodenica', svet: 4, visina: 22, ime: 'Воденица на потоку', sirina: 96, prijatelj: 'vodenkos',
      tok: { L: { santa: 1.6, per: 14 }, S: { santa: 2, per: 11 }, T: { santa: 2.6, per: 9 } }, // брзина санти (поља у секунди) и колико траје један круг точка
      uvod: ['Поток тече од снега који се топи. Дању вода носи санте и окреће воденични точак. Ноћу мраз заустави топљење и све стане.',
        'Плавка се вози. Мрачко зауставља: кад дође он, санта и точак стану тамо где су се затекли. Заустави их баш где ти требају.'],
      prica: 'Поток који тече од снега има свој дан и своју ноћ. Дању сунце топи снег, па вода расте, а највиша уме да буде тек предвече. Ноћу мраз успори топљење, па је ујутру нижа.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19, V = B + 1, K = this.tok[g.t];
        // леви кеј и поток који носи санте ка воденици
        g.zemlja(0, 7, B); g.pocetak(3, B); g.vrba(5, B); g.znak(6, B, 'plavka');
        g.voda(8, 40, V); g.santa(8, 29, V, { brz: K.santa, sir: L ? 3 : S ? 2.5 : 2, raz: 5.5 }); // 22 поља, четири санте
        g.svici(17, 18, V - 1.8); g.svici(20, 21, V - 3.4); g.zvezda(20.5, V - 5.4, 2); // ноћна звездица: санту зауставити под свицима
        g.daska(29.5, 31, B); g.lampa(30, B);                                          // дрвени кеј пред точком
        // точак: средина (36, B − 4), полупречник 4 поља, шест лопатица. Лево се диже, преко врха иде удесно.
        g.tocak(36, B - 4, 4, { n: 6, per: K.per, sir: 2 });
        g.zemlja(42, 56, B - 7); g.daska(40.5, 41, B - 7); g.lampa(44, B - 7); g.mlin(48, B - 7); g.znak(54, B - 7, 'plavka');
        if (!L) { g.pcela(41, B - 8.4, { ax: 0.6, ay: 0.4, per: 2.6, cvet: 43, cvetR: B - 7 }); g.pcela(41.2, B - 10.2, { ax: 0.6, ay: 0.4, per: 2.6, cvet: 46, cvetR: B - 7 }); } // дању чува ивицу балкона, ноћу спава
        // доњи поток иза воденице: брже санте и степенице од свитаца до стене на којој је воденкос
        g.zemlja(57, 60, B); g.lampa(58, B); g.voda(61, 78, V); g.santa(61, 78, V, { brz: K.santa * 1.3, sir: L ? 3 : 2, raz: L ? 6 : 9 }); // 18 поља: три санте на L, две на S и T; нестају под стеном
        g.zvezda(64, V - 3.2, 1);
        g.svici(71, 72, V - 1.8); g.svici(74, 75, V - 3.4); g.svici(77, 77, V - 5);
        g.zemlja(79, this.sirina - 1, B - 5); g.cilj(82, B - 5, 'vodenkos');
        if (!L) g.zvezda(77.5, V - 7, 2); else g.zvezda(74.5, V - 5.4, 2);
        g.vrba(85, B - 5);
      }
    },
    {
      // 20. Ново: санте које се и топе. Дању плове и тање се, ноћу стоје и дебљају. У другој води, у хладу, долазе у сусрет.
      id: 'ledohod', svet: 4, ime: 'Река креће', sirina: 122, prijatelj: 'visibaba',
      led: { L: { ledi: 3, topi: 14 }, S: { ledi: 3.5, topi: 10 }, T: { ledi: 4, topi: 8 }, drzi: 0.2 }, // за колико секунди ноћи санта одебља до пуне, а за колико секунди дана нестане
      tok: { L: { santa: 2, uz: 1.2 }, S: { santa: 2.2, uz: 1.5 }, T: { santa: 2.5, uz: 1.8 } },          // брзина санти низ воду и у сусрет (поља у секунди)
      uvod: ['Река је кренула. Лед је пукао на санте и вода их носи. На сунцу се санта тањи. Кад постане провидна, зови Мрачка: све стане и лед поново одебља.',
        'У другој води, у хладу шуме, санте ти долазе у сусрет. Скачи са једне на другу, уз воду. Кад ти треба предах, Мрачко заустави реку.'],
      prica: 'Висибаба ниче док још има снега. Врхови листова су јој задебљали као нокат и чувају пупољак док се пробија кроз земљу, а понегде и кроз снег. Цвет јој виси надоле као звонце.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', V = R + 1, K = this.tok[g.t], a1 = L || S ? 32 : 40, a2 = L ? 24 : 30, sv = 12 + Math.round(a1 * (L || S ? 0.45 : 0.6)), e, p, q;
        g.zemlja(0, 9, R); g.pocetak(3, R); g.bor(6, R, 2); g.znak(8, R, 'plavka');
        // прва вода: санте плове удесно и топе се. Једна санта не стигне до друге обале ако је Мрачко успут не залеђи.
        g.zemlja(10, 11, V); g.voda(12, 11 + a1, V); g.santa(12, 11 + a1, V, { brz: K.santa, sir: 3, raz: 8, topi: true });
        g.zvezda(12 + Math.round(a1 * 0.25), V - 3.2, 1);                                // дневна: скок са санте која плови
        g.svici(sv, sv + 1, V - 1.8); g.zvezda(sv + 0.5, V - 3.8, 2);                     // ноћна: ту је и право место за залеђивање
        e = 12 + a1; g.zemlja(e, e + 1, V); g.zemlja(e + 2, e + 12, R); g.lampa(e + 4, R); g.bor(e + 7, R, 3); g.bor(e + 9, R, 2); g.znak(e + 11, R, 'plavka');
        // друга вода је у хладу шуме: санте се не топе, али плове улево, у сусрет
        p = e + 13; g.zemlja(p, p + 1, V); q = p + 2; g.voda(q, q + a2 - 1, V); g.hlad(q, q + a2 - 1);
        g.santa(q, q + a2 - 1, V, { brz: -K.uz, sir: L ? 3.5 : S ? 2.5 : 2, raz: 6 });
        g.zvezda(q + a2 / 2, V - 3.4, 1);
        e = q + a2; g.zemlja(e, e + 1, V); g.zemlja(e + 2, this.sirina - 1, R); g.bor(e + 3, R, 3);
        g.cvet(e + 6, R, 3); g.cvet(e + 10, R, 3); g.cvet(e + 12, R, 3); g.cilj(e + 8, R, 'visibaba'); g.vrba(e + 14, R);
      }
    },
    {
      // 21. Ново: очи се навикавају на мрак. Сјајне звезде држе чим падне ноћ, слабе тек кад Мрачко проведе navika секунди
      // у мраку. Плавкин дан и светло из прозора враћају навикавање на нулу.
      id: 'oci', svet: 5, ime: 'Очи у мраку', sirina: 112, prijatelj: 'macka',
      oci: { navika: 2, duga: 5, drzi: 0.3, opomena: 1 }, // секунди до слабих звезда, до најслабијих, колико слаба још држи кад Мрачка заслепи, колико прозор трепери пре него што се упали
      uvod: ['Кад дође Мрачко, прво се виде само најсјајније звезде. Сачекај мало у мраку: очи се навикну, па се појаве и слабе.',
        'Светло из прозора заслепи Мрачка и слабе звезде нестану. Заобиђи га преко сјајних. После Плавкиног дана очи се навикавају испочетка.'],
      prica: 'Очима треба време да се навикну на мрак. После неколико минута видиш много више звезда, а после пола сата највише. Један поглед у јако светло све поквари. Зато посматрачи звезда носе слабу црвену лампу: она очима скоро не смета.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', V = R - 3;
        // 1) чекање: мост од слабих звезда појави се тек кад се очи навикну
        g.zemlja(0, 13, R); g.pocetak(3, R); g.kuca(6, R); g.znak(10, R, 'mracko');
        g.zvezdice(14, 20, R, 2); g.zvezda(17, R - 2, 2);
        g.zemlja(21, 38, R); g.lampa(23, R);
        // 2) прозор: светло покрива крај крова и почетак моста, па се иде изнад њега, преко сјајних звезда
        g.prozor(36, R - 2.5, 34, 39, R - 3, R + 0.2);
        if (L) { g.zvezdice(28, 29, R - 1.25, 1); g.zvezdice(30, 31, R - 2.5, 1); g.zvezdice(32, 39, R - 3.75, 1); }
        else if (S) { g.zvezdice(29, 29, R - 1.25, 1); g.zvezdice(31, 31, R - 2.5, 1); g.zvezdice(33, 39, R - 3.75, 1); }
        else { g.zvezdice(29, 29, R - 1.25, 1); g.zvezdice(31, 31, R - 2.5, 1); g.zvezdice(33, 33, R - 3.75, 1); g.zvezdice(36, 36, R - 3.75, 1); g.zvezdice(39, 39, R - 3.75, 1); }
        g.zvezdice(39, 44, R, 2); g.zvezda(36.5, R - 6, 2);
        // 3) високи кров: горе води само сунчев зрак, а после дана опет треба сачекати
        g.zemlja(45, 54, R); g.lampa(47, R); g.znak(49, R, 'plavka');
        g.zrak(50, R - 1.5, 53.5, R - 1.5); g.zemlja(55, 62, V); g.znak(60, V, 'mracko');
        g.zvezdice(63, 68, V, 2);
        if (!L && !S) { g.prozor(65.5, V - 2.2, 65, 67, V - 1.4, V + 0.2); g.zvezdice(64, 64, V - 1.5, 1); g.zvezdice(67, 67, V - 1.5, 1); } // сноп лежи на мосту: преко њега само по сјајним
        g.zemlja(69, 80, V); g.lampa(71, V);
        g.zvezdice(73, 74, V - 1.5, 3); g.zvezdice(75, 76, V - 3, 3); g.zvezda(74.5, V - 5, 2);   // најслабије звезде, за стрпљиве: воде само до звездице
        // 4) слетање: после Плавкиног скока постоји само сјајна звезда, на њој се чека да се појаве слабе
        if (L) { g.daska(84, 85, V); g.zvezdice(86, 90, V, 2); }                 // на „Лако” је у средини димњак: на њему се мења и чека
        else if (S) { g.zvezdice(84.75, 85.75, V, 1); g.zvezdice(86.75, 89.75, V, 2); }  // размак 3,75: Плавка га прелети са резервом, а Мрачко сам (3,72 са висењем преко ивица) не може
        else { g.zvezdice(84.75, 84.75, V, 1); g.zvezdice(85.75, 89.75, V, 2); }
        g.znak(78, V, 'plavka');
        // 5) прозор који се пали и гаси (само „Средње” и „Тешко”); на „Лако” цео кров и најслабије звезде за стрпљиве
        if (L) {
          g.zemlja(91, 111, V); g.lampa(93, V);
          g.cilj(106, V, 'macka');
        } else {
          g.zemlja(91, 97, V); g.lampa(93, V);
          g.zvezdice(98, 103, V, 2);
          g.prozor(100.5, V - 4.5, 98, 104, V - 3, V + 0.2, { trepce: { tama: S ? 6 : 3.5, svetlo: 2 } });
          g.zemlja(104, 111, V); g.cilj(108, V, 'macka');
        }
      }
    },
    {
      // 22. Ново: небо се окреће око Северњаче. Сваки пут кад почне дан, све звезде осим Северњаче помере се за четвртину
      // круга, супротно од казаљке на сату: (dx, dy) од Северњаче постаје (dy, -dx). Ноћу стоје.
      tacke: [{ c: 7, r: 15.25, lik: 'mracko', nebo: 0 }, { c: 9.5, r: 14, lik: 'mracko', nebo: 1, samo: 'LS' }, { c: 9.5, r: 14, lik: 'plavka', nebo: 1, samo: 'T' }, { c: 16, r: 11.35, lik: 'mracko', nebo: 1 },
        { c: 20.5, r: 10, lik: 'plavka', nebo: 2 }, { c: 20, r: 8.5, lik: 'mracko', nebo: 2 }, { c: 26.5, r: 6, lik: 'mracko', nebo: 2 }, { c: 28.6, r: 5, lik: 'mracko', nebo: 2 }], put: ['z1', 't1', 't2', 't3', 't4', 't5', 't6', 'z2', 't7', 't8', 'z3'], // за бота (alat/resi.js)
      id: 'severnjaca', svet: 5, visina: 22, ime: 'Око Северњаче', sirina: 44, prijatelj: 'meda',
      nebo: { koraka: 4, traje: 0.5 }, // корака у пуном кругу; колико секунди траје слика клизања звезда кад падне ноћ (плоче носе одмах)
      uvod: ['Све звезде круже око Северњаче. Само она стоји на месту.',
        'Небо се стално полако окреће. Сваки пут кад се Мрачко врати, звезде су за један корак даље. После четири корака све је опет као на почетку.'],
      prica: 'Земља се окреће, па нам изгледа да се окреће небо. Звезде зато круже око једне тачке на северу, а Северњача стоји скоро тачно у њој. Нађи Велика кола: две звезде на крају кола, даље од руде, показују право на њу.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        g.zemlja(0, 43, B); g.pocetak(3, B); g.znak(1, B, 'mracko'); g.kuca(40, B);
        g.severnjaca(20, 8.5);
        // корак 0: степенице од тла до левог димњака
        g.kruzi(2, 17.75, 0); g.kruzi(4, 16.5, 0); g.kruzi(6, 15.25, 0); g.zvezda(5, 14.5, 2);
        if (L || S) { g.soba(8, 10, 17, 18); g.blok(8, 10, 14, 16); } else g.zrak(8, 14, 11, 14);       // димњак има пролаз у приземљу, да тло остане цело
        // корак 1: од димњака до средине
        g.kruzi(12, 12.7, 1); g.kruzi(15, 11.35, 1);
        if (L) g.daska(18, 22, 10); else g.zrak(18, 10, 23, 10);
        g.zvezda(20, 6.3, 2);
        // корак 2: са Северњаче на високи торањ
        g.kruzi(22.5, 7.25, 2); g.kruzi(25.5, 6, 2); g.kruzi(28, 5, 2); g.zvezda(27, 3.8, 2);
        g.soba(31, 34, 17, 18); g.blok(31, 34, 5, 16); g.cilj(33, 5, 'meda');                        // и торањ има капију у приземљу
      }
    },
    {
      // 23. Ново: спајање звезда. Мрачко додиром упали звезду; кад су упаљене обе звезде на крајевима испрекидане црте,
      // црта постане ноћни мост. Упаљене звезде остају упаљене и после дана и после пада.
      tacke: [{ zvezda: 'd' }, { zvezda: 'c' }, { zvezda: 'a' }, { zvezda: 'b' }, { zvezda: 'w1' }, { zvezda: 'w2', samo: 'T' }, { zvezda: 'e', samo: 'ST' }, { c: 13, r: 9.5 }, { c: 27, r: 6.17 }, { c: 34.5, r: 8, lik: 'plavka', samo: 'S' }, { c: 41, r: 6, lik: 'plavka', samo: 'ST' }, { c: 34.5, r: 8, lik: 'mracko', samo: 'T' }], // за бота (alat/resi.js)
      put: { L: ['z3', 't1', 'z2', 't2', 't3', 't4', 't8', 't5', 'z1', 't9'], S: ['z3', 't10', 't11', 't7', 't1', 'z2', 't2', 't3', 't4', 't8', 't5', 'z1', 't9'], T: ['z3', 't6', 't2', 't3', 't4', 't8', 't5', 'z1', 't9', 't12', 't1', 'z2', 't11', 't7'] },
      id: 'labud', svet: 5, ime: 'Лабуд на Кумовој слами', sirina: 60, prijatelj: 'labud',
      sazvezdje: { dodir: 14 }, // на колико јединица од Мрачковог тела се звезда упали
      uvod: ['Додирни звезду да је упалиш. Кад су упаљене обе звезде на крајевима испрекидане црте, црта постане мост.',
        'Далеку звезду упали унапред, одоздо. Звезде пали само Мрачко, а упаљене остају упаљене.'],
      prica: 'Сазвежђа су слике које су људи сами нацртали, спајајући звезде цртама. Лабуд лети дуж Кумове сламе, раширених крила. Кумова слама је наша галаксија: толико далеких звезда да се стапају у светлу траку.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S';
        g.zemlja(0, 59, R); g.pocetak(3, R); g.znak(8, R, 'mracko'); g.slama(4, 10, 58, 0.5);
        // тело Лабуда: од главе (Албирео) до репа (Денеб), нагиб 0,24 као код Великих кола
        g.tacka('a', 13, 9.5); g.tacka('b', 20, 7.83); g.tacka('c', 27, 6.17); g.tacka('d', 34, 4.5);
        g.crta('a', 'b'); g.crta('b', 'c'); g.crta('c', 'd');
        // крила: лево води до звездице за скупљање, десно спушта на другу полицу
        g.tacka('w1', 21.5, 4.6); g.crta('c', 'w1'); g.zvezda(20.5, 3.2, 2);
        if (!L) { g.tacka('w2', 32.8, 7.8); g.crta('c', 'w2'); }   // на „Лако” десног крила нема: цело тело Лабуда се пређе пешке
        g.zvezda(34, 6.2, 2); g.zvezda(10, R - 2, 1);
        // постоље са степеником са обе стране: са њега се пали трећа звезда. Уско је, да се са њега не може ни на тело ни на крило.
        g.blok(23, 24, 10, 10); g.blok(25, 26, 9, 10); g.blok(27, 28, 10, 10);
        // полица на димњаку (испод ње се пролази): са ње се пали четврта. На „Лако” и „Средње” до њега воде и сунчеви зраци, на „Тешко” само десно крило.
        g.dimnjak(33.6, 34.4, 8, 10); g.daska(33, 35, 8);
        if (L || S) { g.zrak(29, 9.6, 31, 9.6); g.zrak(31.5, 8.6, 32.8, 8.6); g.znak(30, R, 'plavka'); }
        if (L) { g.zemlja(36, 59, 5); g.lampa(40, 5); g.cilj(50, 5, 'labud'); }
        else {
          // реп: пета звезда пали се са полице до које води зрак; кров је више
          g.tacka('e', 41, 2.83); g.crta('d', 'e');
          g.zrak(36.5, 7, 38.5, 7); g.daska(39.5, 42, 6);
          g.zemlja(43, 59, 3); g.lampa(46, 3); g.cilj(52, 3, 'labud');
        }
      }
    },
    {
      // 24. Ново: јутарњи зрак иде право док га не заустави зид или затворен капак. Дању је мост. Капци се отварају ручком
      // са друге стране куће; клизни капак затвара или горњи или доњи прозор. Кад доњи зрак стигне до кише, појави се дуга.
      tacke: [{ kapak: [0, 1], samo: 'LS' }, { kapak: [0, 0], samo: 'T' }, { kapak: [1, 1], samo: 'L' }, { kapak: [0, 1, 1], samo: 'T' }, { kapak: [1, 1, 1], samo: 'ST' }, { kapak: [2, 1] }, { kapak: [3, 1] }, { c: 54, r: 8 }, { c: 16.5, r: 8, samo: 'T' }, { c: 28, r: 3, samo: 'ST' }, { c: 43, r: 3, samo: 'ST' }], // за бота (alat/resi.js)
      put: { L: ['z1', 't1', 'z2', 't3', 't6', 't7', 't8', 'z3'], S: ['z1', 't1', 'z2', 't10', 't11', 't5', 't6', 't7', 't8', 'z3'], T: ['z1', 't9', 'z2', 't2', 't10', 't11', 't4', 't5', 't6', 't7', 't8', 'z3'] },
      id: 'duga', svet: 5, ime: 'Дуга преко крова', sirina: 70, prijatelj: 'petao',
      uvod: ['Свиће. Јутарњи зрак иде право док га нешто не заустави. Дању се по њему хода као по мосту.',
        'Отвори капке да зрак прође кроз кућу. Ручка је увек са друге стране, па Мрачко мора около, преко звезда. Кад зрак стигне до кише, појавиће се дуга.'],
      prica: 'Дуга се види кад ти је Сунце иза леђа, а киша испред тебе. Што је Сунце ниже, дуга је виша. Зато су најлепше дуге рано ујутру и пред вече, а у летње подне их нема.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', T = !L && !S;
        // тло постоји само тамо одакле се може даље: уз десни зид сваке куће је вода, да нема џепова без изласка
        g.zemlja(0, 13, R); g.pocetak(3, R); g.znak(1, R, 'mracko'); g.voda(14, T ? 25 : 23); g.zemlja(T ? 26 : 24, 29, R); g.voda(30, L ? 39 : 41); g.zemlja(L ? 40 : 42, 51, R);
        g.zemlja(52, 69, 8);                                       // иза треће куће двориште је у висини доњег зрака
        g.zvezda(12, T ? 1.5 : 3.5, 2); g.zvezda(20, 6.5, 1); g.zvezda(58, 2.6, 1);
        g.jutro(7, 0); if (!L) g.jutro(4, 0);                     // доњи зрак (хода се у висини 8. реда) и горњи (у висини 5. реда)
        // ручка: [колона, ред тла] отвара се додиром у ходу; [колона, ред тла, 2] је уже које виси два поља изнад тла и вуче се скоком
        // прва кућа
        if (!T) {
          g.zvezdice(4, 5, 9.5, 1); g.zvezdice(6, 7, 8, 1); g.zvezdice(8, 9, 6.5, 1);
          g.soba(10, 13, 7, 7); g.blok(10, 13, 5, 10); g.brisi(10, 13, 7, 7); g.kapak(13, 7, { rucke: L ? [[14.5, 8]] : [[14.5, 8], [48.7, 8, 2]] }); g.daska(14, 15, 8);
        } else {
          g.zvezdice(4, 5, 9.5, 1); g.zvezdice(6, 7, 8, 1); g.zvezdice(8, 9, 6.5, 1); g.zvezdice(6, 7, 5, 1); g.zvezdice(8, 9, 4, 1);
          g.soba(10, 13, 4, 7); g.blok(10, 13, 3, 10); g.brisi(10, 13, 7, 7); g.brisi(10, 13, 4, 4);
          g.kapak(13, 7, { par: 4, gore: true, rucke: [[15, 5, 2], [48.7, 8, 2]] });   // клизни: на почетку затвара горњи прозор
          g.daska(14, 15, 5); g.daska(14, 17, 8); g.zvezdice(17, 18, 6.5, 1);
        }
        // друга кућа
        if (L) {
          g.zvezdice(24, 25, 9.5, 1); g.zvezdice(22, 23, 8, 1); g.zvezdice(24, 25, 6.5, 1); g.daska(24, 25, 8); g.lampa(25, 8);
          g.soba(26, 29, 7, 7); g.blok(26, 29, 5, 10); g.brisi(26, 29, 7, 7); g.kapak(29, 7, { rucke: [[30.5, 8]] }); g.daska(30, 31, 8);
        } else {
          if (S) { g.zvezdice(24, 25, 9.5, 1); g.zvezdice(22, 23, 8, 1); g.zvezdice(24, 25, 6.5, 1); g.zvezdice(22, 23, 5, 1); g.zvezdice(24, 25, 4, 1); g.lampa(25, R); }
          else { g.daska(24, 25, 5); g.zvezdice(22, 23, 4, 1); g.lampa(24.5, 5); }
          g.soba(26, 29, 4, 7); g.blok(26, 29, 3, 10); g.brisi(26, 29, 7, 7); g.brisi(26, 29, 4, 4);
          g.kapak(29, 7, { par: 4, rucke: [[31.5, 8, 2], [47, 8, 2]] });            // клизни: на почетку затвара доњи прозор
          g.daska(30, 31, 5); g.daska(30, 33, 8); g.zvezdice(33, 34, 6.5, 1);
        }
        // трећа кућа: кроз отвор на крову у таван; унутра су ручке за леви капак и за врата, а на „Средње” и „Тешко” и ужад до капака низ улицу
        if (L) { g.daska(40, 41, 8); g.zvezdice(40, 41, 9.5, 1); g.zvezdice(38, 39, 8, 1); g.zvezdice(40, 41, 6.5, 1); g.zvezdice(38, 39, 5, 1); g.zvezdice(40, 41, 4, 1); }
        g.soba(42, 51, 5, 7); g.soba(44, 45, 3, 4); g.blok(42, 51, 3, 10); g.brisi(43, 50, 5, 7); g.brisi(44, 45, 3, 4); g.brisi(42, 42, 7, 7); g.brisi(51, 51, 6, 7);
        g.blok(47, 48, 0, 2);                                      // висок димњак десно од отвора: преко крова се не може у двориште, само кроз таван
        g.kapak(42, 7, { rucke: [[43.4, 8]] }); g.kapak(51, 7, { vrata: true, rucke: [[50.5, 8]] });
        g.lampa(54, 8);
        // киша, дуга и кров на ком чекају
        g.kisa(56, 60); g.duga(54.4, 7.6, 61.6, 4);
        g.blok(62, 69, 4, 7); g.cilj(65, 4, 'petao');
      }
    },
    // @@bacac@@
    // ---------- седми свет: Цветна башта. Дан и ноћ покрећу оно што у башти расте и живи. ----------
    {
      // 25. Ново: цвет који баца. Затворен пупољак је степеник; кад се под ликом отвори, баци га увис. Жути се отвара дању, бели ноћу.
      id: 'bacac', svet: 6, visina: 24, ime: 'Цвет који баца', sirina: 100, prijatelj: 'bumbar',
      uvod: ['Жути цвет се отвара дању, а бели ноћу. Док је затворен, пупољак је чврст степеник.', 'Стани на пупољак, па позови оног другог. Цвет се нагло отвори и баци те високо. На жути стани као Мрачко, на бели као Плавка.'],
      prica: 'Већина цветова се отвара ујутру, кад крену пчеле. Месечев цвет ради обрнуто: његови бели цветови се отварају у сумрак, тако брзо да можеш да гледаш како се шире, и целе ноћи чекају ноћне лептире.',
      tacke: [{ c: 15, r: 16 }, { c: 36, r: 12 }, { c: 63, r: 16 }, { c: 76.5, r: 16, samo: 'LS' }, { c: 74.5, r: 17.5, samo: 'T', lik: 'mracko', tol: 22 }, { c: 78.5, r: 15, samo: 'T' }],
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 21;
        // 1. жути цвет под високом терасом: стани као Мрачко, позови Плавку
        g.zemlja(0, 12, B); g.pocetak(3, B); g.drvo(1, B, 2); g.znak(7, B, 'mracko'); g.zbun(5, B);
        g.bacac(11, B, 1.5, { otv: 'dan', jak: 5 }); g.zvezda(11, B - 6.7, 0);
        g.zemlja(13, 27, B - 5); g.lampa(15, B - 5); g.znak(20, B - 5, 'plavka'); g.drvo(17, B - 5, 1);
        // 2. бели цвет: стани као Плавка, позови Мрачка, па долебди до свитаца
        g.bacac(24, B - 5, 1.5, { otv: 'noc', jak: 5 });
        if (L) { g.zemlja(28, 33, B); g.zemlja(28, 30, B - 2); g.zemlja(28, 28, B - 4); g.svici(26, 33, B - 9); } else { g.voda(28, 33); if (S) g.svici(27, 33, B - 9); else g.svici(27, 31, B - 9); }
        g.zemlja(34, 47, B - 9); g.lampa(36, B - 9); g.znak(44, B - 9, 'plavka'); g.cvet(40, B - 9, 1); g.cvet(42, B - 9, 2);
        // 3. тобоган низ зрак до ниже терасе
        g.zrak(48, B - 9, 60, B - 5); g.zvezda(54, B - 8.6, 1);
        g.zemlja(48, 59, B); g.zemlja(57, 59, B - 2); g.zemlja(59, 59, B - 3);
        g.zemlja(60, 66, B - 5); g.lampa(64, B - 5, { samo: 'LS' });
        // 4. два цвета заредом
        g.zemlja(67, 99, B); g.lampa(68, B); g.znak(L || S ? 69 : 67, B, 'mracko');
        if (L || S) {
          g.bacac(72, B, 1.5, { otv: 'dan', jak: 5 });
          g.daska(75, 79, B - 5); g.bacac(77, B - 5, 1.5, { otv: 'noc', jak: 5 });
          g.zvezda(79, B - 10.5, 2);
          g.zemlja(80, 99, B - 9); g.cilj(90, B - 9, 'bumbar'); g.cvet(86, B - 9, 0); g.cvet(94, B - 9, 1); g.drvo(97, B - 9, 2);
        } else {
          // „Тешко”: са првог жутог цвета се у лету зове Мрачко, да се други жути затвори док се до њега долебди
          g.bacac(70, B, 1.5, { otv: 'dan', jak: 4.2 }); g.bacac(74, B, 3.5, { otv: 'dan', jak: 5 });
          g.daska(77, 80, B - 6); g.bacac(79, B - 6, 1.5, { otv: 'noc', jak: 5 });
          g.zvezda(81, B - 11.5, 2);
          g.zemlja(82, 99, B - 9); g.cilj(91, B - 9, 'bumbar'); g.cvet(87, B - 9, 0); g.cvet(95, B - 9, 1); g.drvo(97, B - 9, 2);
        }
      }
    },
    // @@/bacac@@
    // @@gusenica@@
    {
      // 26. Ново: гусеница мерач. Миче се само док је неко јаше: дању пружи предњи крај, ноћу привуче задњи. Свака замена је пола корака.
      // Над голим делом гране лети птица: док је изнад вас, гусеница мора да буде испружена и мирна, иначе побегне на почетак гране.
      id: 'gusenica', svet: 6, ime: 'Гусеница мерач', sirina: 112, prijatelj: 'merac',
      uvod: ['Гусеница мерач корача у два потеза: дању пружи главу напред, ноћу привуче реп. Стани јој на леђа, па мењај Плавку и Мрачка.', 'Над голом граном лети птица. Док је птица изнад вас, буди Плавка и не мрдај: испружена гусеница личи на гранчицу. Под лишћем вас птица не види.'],
      prica: 'Гусеница мерач има ноге само на почетку и на крају тела. Зато хода тако што се пружи, па скупи у лук, као да педљем мери грану. Кад мирује испружена, личи на суву гранчицу.',
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S';
        g.pocetak(3, R); g.zemlja(0, 12, R); g.drvo(6, R, 1); g.zbun(2, R);
        // 1. прва грана, цела под лишћем: нема птице
        g.voda(13, 23); g.gusenica(11, 25, R - 1); g.zvezda(18, R - 4.3, 0);
        g.zemlja(24, 35, R); g.lampa(26, R); g.drvo(30, R, 2);
        // 2. друга грана: голи део на средини и птица
        g.voda(36, 51); g.gusenica(34, 53, R - 1);
        g.ptica(40, 47, R - 5.5, { per: L ? 9 : S ? 7.5 : 6.5, leti: L ? 1.5 : 1.8, opom: L ? 1.6 : 1.2 });
        g.zvezda(43.5, R - 4.3, 1);
        g.zemlja(52, 64, R); g.lampa(54, R); g.zemlja(61, 64, R - 2); g.drvo(57, R, 1);
        // 3. трећа грана је виша и има два гола дела; птице лете наизменично
        g.voda(65, 84); g.gusenica(62, 86, R - 3);
        if (g.t === 'T') { g.ptica(67, 81, R - 7.5, { per: 6.5, leti: 2.4, opom: 1.2 }); }
        else { g.ptica(67, 72, R - 7.5, { per: L ? 9 : 7.5, leti: 1.5, opom: L ? 1.6 : 1.2 }); g.ptica(76, 81, R - 7.5, { per: L ? 9 : 7.5, leti: 1.5, opom: L ? 1.6 : 1.2, faza: L ? 4.5 : 3.75 }); }
        g.zvezda(74, R - 6.3, g.t === 'T' ? 0 : 2);
        g.zemlja(85, 111, R - 2); g.lampa(87, R - 2, { samo: 'L' }); g.cvet(91, R - 2, 1); g.cvet(94, R - 2, 2); g.drvo(106, R - 2, 2);
        g.cilj(99, R - 2, 'merac');
      }
    },
    // @@/gusenica@@
    // @@ovce@@
    {
      // 27. Ново: овце. Дању шетају, ноћу легну где су се затекле. Од овце која спава лик се одбије високо, па ноћ треба позвати кад је овца на правом месту.
      id: 'ovce', svet: 6, visina: 22, ime: 'Вунено стадо', sirina: 118, prijatelj: 'jagnje',
      uvod: ['Овце дању шетају и пасу. Ноћу легну тамо где су се затекле и заспу.', 'Овца која спава мека је као душек: скочи на њу и одбиће те високо. Позови Мрачка кад је овца тамо где ти треба. Ако није, врати Плавку и овца ће кренути даље.'],
      prica: 'Овце пасу дању, највише рано ујутру и пред вече. Кад падне мрак, цело стадо се збије и легне, јер се овце у гомили осећају сигурно.',
      tacke: [{ c: 19, r: 15 }, { c: 43, r: 17 }, { c: 52, r: 13 }, { c: 72, r: 13 }, { c: 89, r: 9 }],
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        // 1. једна овца под зидом
        g.zemlja(0, 16, B); g.pocetak(3, B); g.drvo(1, B, 1); g.znak(7, B, 'mracko');
        g.ovca(11, 15, B, { od: 12 }); g.zvezda(16, B - 6.2, 2);
        g.zemlja(17, 30, B - 4); g.lampa(19, B - 4); g.drvo(24, B - 4, 2); g.znak(28, B - 4, 'plavka');
        // 2. долина: једна овца чува звездицу, друга на хумци баца на високу терасу
        g.zemlja(31, 48, B); g.ovca(32, 38, B, { od: 33 }); g.zvezda(35, B - 5.6, 2);
        g.zemlja(40, 48, B - 2); g.ovca(41, 47, B - 2, { od: 42, brz: L ? 1.2 : 1.6 });
        g.zemlja(49, 60, B - 6); g.lampa(51, B - 6); g.znak(57, B - 6, 'plavka'); g.zbun(54, B - 6);
        // 3. острво: дању мост од зрака, ноћу овца, а са ње на високи мост
        g.voda(61, 86);
        if (L) g.zrak(61, B - 6, 69, B - 6); else if (S) { g.zrak(61, B - 6, 64, B - 6); g.zrak(66, B - 6, 69, B - 6); } else { g.zrak(61, B - 6, 63.5, B - 6); g.zrak(66.5, B - 6, 69, B - 6); }
        g.zemlja(69, 76, B - 6); g.lampa(70, B - 6); g.ovca(71, 76, B - 6, { od: 72, brz: L ? 1.2 : 1.5 });
        if (L) g.svici(77, 86, B - 10); else if (S) g.zrak(77, B - 10, 87, B - 10); else g.zrak(78.5, B - 10, 87, B - 10);
        g.zvezda(81, B - 12.6, L ? 2 : 1);
        g.zemlja(87, 117, B - 10); g.lampa(89, B - 10, { samo: 'L' }); g.cvet(93, B - 10, 0); g.cvet(97, B - 10, 2); g.drvo(112, B - 10, 2);
        g.cilj(104, B - 10, 'jagnje');
      }
    },
    // @@/ovce@@
    // @@puzavica@@
    {
      // 28. Ново: пузавица. Расте само док лик стоји на њеном врху: дању удесно, ка сунцу, ноћу право увис. Заменом лика се управља куда расте.
      // Кад врх удари у зид, стане. Ко промаши, врати се до саксије и пузавица креће испочетка.
      id: 'puzavica', svet: 6, visina: 22, ime: 'Пузавица', sirina: 100, prijatelj: 'guster',
      uvod: ['Из саксије вири врх пузавице. Стани на њега и порашће: дању расте удесно, ка сунцу, а ноћу право увис.', 'Куда ће да расте, бираш ти: мењај Плавку и Мрачка. Стабљика и листови остају за тобом као степенице. Ако залуташ, врати се до саксије и пузавица ће кренути испочетка.'],
      prica: 'Биљка расте ка светлости: страна стабљике која је у сенци расте брже, па се врх савије ка сунцу. У мраку нема куда да се савије, па расте право увис.',
      loze: { L: [[{ d: 10.6 }, { g: 11.6 }, { d: 12.6 }], [{ g: 7.7 }, { d: 31.7 }, { g: 4.6 }, { d: 37.5 }], [{ g: 14 }, { d: 70.5 }, { g: 11.5 }, { d: 76 }, { g: 8.6 }, { d: 81.5 }]],
        S: [[{ d: 10.6 }, { g: 11.6 }, { d: 12.6 }], [{ g: 8.2 }, { d: 31.7 }, { g: 4.2 }, { d: 37.5 }], [{ g: 14 }, { d: 70.5 }, { g: 11.5 }, { d: 76 }, { g: 8.6 }, { d: 81.5 }]],
        T: [[{ d: 10.6 }, { g: 11.6 }, { d: 12.6 }], [{ g: 8.2 }, { d: 31.7 }, { g: 4.2 }, { d: 37.5 }], [{ g: 14 }, { d: 70.5 }, { g: 11.5 }, { d: 76 }, { g: 8.6 }, { d: 81.5 }]] },
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        // 1. прва пузавица уз празан зид: шта год да урадиш, стиже на врх
        g.zemlja(0, 11, B); g.pocetak(3, B); g.drvo(1, B, 1); g.loza(8, B); g.zvezda(11, B - 8.6, 0);
        g.zemlja(12, 24, B - 7); g.lampa(14, B - 7); g.zbun(17, B - 7);
        // 2. кроз два прозора у зиду, сваки виши од претходног
        g.loza(22, B - 7); g.voda(25, 37);
        g.blok(g.t === 'T' ? 27 : 20, 28, 0, L ? 4 : 5); g.blok(27, 28, 9, 21); // на „Лако” и „Средње” је изнад и кров: пузавица сама стане у висини прозора
        g.zvezda(31.5, L ? 5.2 : 6.2, 0);
        g.blok(g.t === 'T' ? 34 : 29, 35, 0, 1); g.blok(34, 35, L ? 6 : 5, 21);
        g.zemlja(36, 45, 8); g.lampa(40, 8); g.znak(43, 8, 'plavka');
        // 3. низ зрак у доњу башту
        g.zrak(46, 8, 58, 13); g.zemlja(46, 99, B); g.zemlja(58, 62, 13); g.lampa(60, 13, { samo: 'LS' });
        // 4. последња пузавица: поред пчела до врха баштенског зида
        g.loza(66, B); g.lampa(64, B);
        g.cvet(70, B, 1); g.pcela(70.5, B - 2.2, { ay: 1.2, per: 3.2, cvet: 70, cvetR: B, samo: 'ST' });
        g.blok(72, 73, B - 6, B - 1); g.zvezda(72.5, B - 8.2, 0);
        g.zemlja(80, 99, B - 10); g.cilj(88, B - 10, 'guster'); g.cvet(84, B - 10, 2); g.drvo(95, B - 10, 2);
      }
    },
    // @@/puzavica@@
    // @@nalepnice@@
    {
      // 29. Ново: налепнице које светле у мраку. Дању (Плавка) се пуне светлом, ноћу (Мрачко) светле и држе, али се полако гасе.
      // Кад се угасе, више не држе: треба стићи до ормара или полице, позвати Плавку да их напуни, па наставити.
      id: 'nalepnice', svet: 7, visina: 22, ime: 'Звездице на зиду собе', sirina: 86, prijatelj: 'konjic', soba: true,
      nalepnice: { L: 7, S: 5.8, T: 5 },
      uvod: ['На зиду собе су налепнице које светле у мраку. Док је Плавка ту, пуне се светлом. Кад дође Мрачко, засветле и држе као степеници.', 'Али светло им не траје дуго. Кад почну да трепере, стани на ормар или полицу и позови Плавку да их поново напуни.'],
      prica: 'Налепнице које светле у мраку упијају светлост као сунђер воду. Кад се светло угаси, оне је полако враћају, па сијају зеленкасто све слабије док се не испразне.',
      tacke: [{ c: 5, r: 19, lik: 'plavka', puno: true }, { c: 7, r: 17, lik: 'mracko' }, { c: 10, r: 15 }, { c: 13, r: 13 }, { c: 17, r: 12, lik: 'plavka', puno: true }, { c: 22, r: 11, lik: 'mracko' },
        { c: 23.4, r: 19, lik: 'plavka', puno: true }, { c: 25, r: 17, lik: 'mracko' }, { c: 28, r: 15 }, { c: 30.9, r: 13, lik: 'plavka', tol: 20, puno: true }, { c: 34, r: 11, lik: 'mracko' }, { c: 36.5, r: 9 }, { c: 38.8, r: 9 },
        { c: 44, r: 19, lik: 'plavka', puno: true }, { c: 46, r: 17, lik: 'mracko' }, { c: 49, r: 15 }, { c: 52, r: 13 }, { c: 54.9, r: 13, lik: 'plavka', tol: 20, puno: true }, { c: 58, r: 11, lik: 'mracko' }, { c: 61.5, r: 11 }, { c: 66, r: 11 }],
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', B = 19;
        g.zemlja(0, 85, B); g.pocetak(3, B);
        // 1. три налепнице као степенице на ормар
        g.nalepnica(6, B - 2); g.nalepnica(9, B - 4); g.nalepnica(12, B - 6);
        g.blok(15, 19, B - 7, B - 1); g.lampa(17, B - 7); g.zvezda(22.5, B - 10.3, 2); g.nalepnica(21, B - 8);
        // 2. преко високог ормара: пет степеника, на тежим нивоима одмор на средини
        g.nalepnica(24, B - 2); g.nalepnica(27, B - 4);
        if (L || S) g.daska(30, 31, B - 6); else g.zrak(30, B - 6, 32, B - 6); // одмор: на полици се налепнице поново напуне
        g.nalepnica(33, B - 8); g.nalepnica(35.5, B - 10);
        g.blok(38, 41, B - 10, B - 1); g.lampa(40, B - 10); g.zvezda(39, B - 12.6, 1);
        // 3. степенице, па низ звездица у висини до кревета на спрат
        g.nalepnica(45, B - 2); g.nalepnica(48, B - 4); g.nalepnica(51, B - 6);
        if (L || S) g.daska(54, 55, B - 6); else g.zrak(54, B - 6, 56, B - 6);
        g.nalepnica(57, B - 8, { sir: L ? 2.5 : 2 }); g.nalepnica(L ? 60 : 60.5, B - 8, { sir: L ? 3 : 2 });
        g.zvezda(59.5, B - 11.2, 2);
        g.blok(63, 69, B - 8, B - 1); g.lampa(65, B - 8, { samo: 'LS' });
        g.cilj(76, B, 'konjic');
      }
    },
    // @@/nalepnice@@
    // @@splav@@
    {
      // 30. Ново: сплав и вода која надолази. Сплав плови само док је лик на њему. Дању (Плавка) сунце топи снег у планини и поток надође, ноћу (Мрачко) опадне.
      // Преко камена сплав прелази само на високој води, а испод ниске гране само на ниској. Ко погреши, сплав само стане и чека.
      id: 'splav', svet: 7, ime: 'Сплав на потоку', sirina: 84, prijatelj: 'vidra',
      uvod: ['Сплав плови сам, али само док стојиш на њему. Дању сунце топи снег у планини и поток надође. Ноћу вода опадне.', 'Преко камена сплав може само кад је вода висока: позови Плавку. Испод ниске гране може само кад је вода ниска: позови Мрачка.'],
      prica: 'Планински поток који се храни снегом није увек исти. Током дана сунце топи снег, па воде буде све више до вечери. Ноћу је хладно, топљење стане и поток до јутра опадне.',
      tacke: [{ c: 30, r: 8 }, { c: 67, r: 8 }],
      splav: { L: [[{ c: 10, lik: 'plavka' }, { c: 15.7, skok: 1 }, { c: 17.6, lik: 'mracko' }], [{ c: 32, lik: 'plavka' }, { c: 42.2, lik: 'mracko' }, { c: 48.4, lik: 'plavka' }, { c: 50.7, skok: 1 }, { c: 52.8, lik: 'mracko' }]],
        S: [[{ c: 10, lik: 'plavka' }, { c: 15.7, skok: 1 }, { c: 17.6, lik: 'mracko' }], [{ c: 32, lik: 'plavka' }, { c: 42.2, lik: 'mracko' }, { c: 48.4, lik: 'plavka' }, { c: 50.7, skok: 1 }, { c: 52.8, lik: 'mracko' }]],
        T: [[{ c: 10, lik: 'plavka' }, { c: 15.7, skok: 1 }, { c: 20.4, lik: 'mracko' }], [{ c: 32, lik: 'plavka' }, { c: 42.2, lik: 'mracko' }, { c: 48.4, lik: 'plavka' }, { c: 50.7, skok: 1 }, { c: 52.8, lik: 'mracko' }]] },
      gradi: function (g) {
        var L = g.t === 'L', S = g.t === 'S', T_ = g.t === 'T';
        g.zemlja(0, 9, 8); g.pocetak(3, 8); g.drvo(1, 8, 1); g.zbun(6, 8);
        // први део: камен, па ниска грана
        g.reka(10, 28, 10, 8.5, { od: 10 });
        g.kamen(15, 16, 9.5); g.zvezda(15.5, 4.1, 1);
        if (T_) g.leptir(18.3, 8.9, { ay: .7, per: 2.6, fenjer: 18, fenjerR: 8 }); // ноћни лептир: после камена не зови Мрачка прерано
        g.blok(21, 23, 4, 7);
        g.zemlja(29, 31, 8); g.lampa(30, 8); g.drvo(29, 8, 2);
        // други део: два камена, пчела, грана, камен, грана
        g.reka(32, 63, 10, 8.5, { od: 32 });
        g.kamen(36, 37, 9.5); g.kamen(40, 41, 9.5);
        if (!L) g.pcela(43.5, 7.8, { ay: .5, per: 2.8 }); // лети у висини главе кад је вода висока: после камена позови Мрачка пре ње
        g.blok(45, 47, 4, 7); g.zvezda(46, 8.55, 2);
        g.kamen(50, 51, 9.5); g.zvezda(50.5, 4.1, 1);
        g.blok(57, 59, 4, 7);
        g.zemlja(64, 83, 8); g.lampa(66, 8, { samo: 'L' }); g.cvet(69, 8, 0); g.cvet(76, 8, 2); g.drvo(80, 8, 1);
        g.cilj(72, 8, 'vidra');
      }
    },
    // @@/splav@@
    // @@zemlja2@@
    {
      // 31. Ново: две стране Земље. Горе је дан и ту хода Плавка, а доле, са друге стране, ноћ, и ту наопачке хода Мрачко.
      // Замена пребацује на друго лице Земље, на исто место. Где је једном зид или рупа, другом је пут слободан. Ако је на другој страни баш ту зид, замена не успева.
      id: 'zemlja2', svet: 7, visina: 9, ime: 'Друга страна Земље', sirina: 76, prijatelj: 'kivi',
      uvod: ['Кад је код нас дан, са друге стране Земље је ноћ. Горе хода Плавка, а доле, наопачке, Мрачко. Замена те пребаци на друго лице Земље, на исто место.', 'Где је Плавки зид, Мрачку је можда чист пут. Бледа сенка показује где би онај други стајао. Ако би стајао у зиду, замена не успева. Замена ради и у скоку.'],
      prica: 'Земља је лопта која се окреће, па Сунце увек обасјава само једну њену половину. Кад је у Србији подне, на Новом Зеланду је поноћ. Тамо живи киви, птица која не лети и која излази само ноћу.',
      tacke: [{ c: 8.5, r: 6, lik: 'mracko' }, { c: 14, r: 6, lik: 'plavka' }, { c: 29.5, r: 6, lik: 'plavka' }, { c: 33.5, r: 6, lik: 'plavka' }, { c: 38.6, r: 3, lik: 'mracko' }, { c: 42, r: 3, lik: 'plavka' }, { c: 48, r: 6, lik: 'mracko' }, { c: 54, r: 6, lik: 'plavka' }, { c: 61, r: 6, lik: 'mracko' }],
      gradi: function (g) {
        var L = g.t === 'L', T_ = g.t === 'T';
        // горња страна: дан, Плавка
        g.strana('gore');
        g.zemlja(0, 23, 6); g.zemlja(L ? 28 : 29, 30, 6); g.zemlja(32, 59, 6);
        g.pocetak(3, 6); g.drvo(1, 6, 1); g.znak(7, 6, 'mracko');
        g.blok(10, 11, 3, 5);
        g.lampa(14, 6); g.zvezda(19, 2.6, 1); g.cvet(17, 6, 0); g.cvet(21, 6, 2);
        g.lampa(34, 6); g.blok(38, 45, 3, 5); g.drvo(42, 3, 2);
        g.blok(50, 51, 2, 5); g.zvezda(57.5, 2.6, 1); g.cvet(55, 6, 1);
        if (T_) g.pcela(16.5, 4.4, { ay: .9, per: 2.8 });
        // доња страна: ноћ, Мрачко
        g.strana('dole');
        g.zemlja(0, 16, 6); g.zemlja(22, 39, 6); g.zemlja(46, L ? 53 : T_ ? 51 : 52, 6); g.zemlja(57, 75, 6);
        g.znak(13, 6, 'plavka'); g.zbun(5, 6); g.lampa(23, 6); g.znak(27, 6, 'plavka');
        g.blok(32, 33, 3, 5);
        g.blok(35, 35, 5, 5); g.blok(36, 36, 4, 5); g.blok(37, 39, 3, 5); g.zvezda(36, .7, 2);
        g.lampa(47, 6); g.znak(49, 6, 'plavka');
        g.lampa(59, 6, { samo: 'LS' }); g.drvo(72, 6, 1); g.zbun(63, 6);
        if (!L) g.leptir(24.5, 4.3, { ay: .9, per: 3 });
        g.cilj(67, 6, 'kivi');
      }
    },
    // @@/zemlja2@@
    // @@susret@@
    {
      // 32. Ново: Плавка и Мрачко су на два краја нивоа. Замена не мења лика на истом месту, него пребацује на оног другог, тамо где чека.
      // Ко стане на плочу, другоме отвори мост. Ниво се завршава кад се обоје сретну на клупи у средини.
      id: 'susret', svet: 7, ime: 'Сусрет у сумрак', sirina: 100, prijatelj: 'vecernjaca', sumrak: true,
      uvod: ['Плавка је на једном крају, Мрачко на другом. Кад их замениш, не долази други на твоје место, него ти прелазиш код њега. Онај први чека где је стао.', 'Ко стане на плочу са звездом, другоме отвори мост. Зато један чека на плочи, а други прелази. Срешће се на клупи у средини, баш у сумрак.'],
      prica: 'Дан и ноћ се не сретну никад, осим двапут: у зору и у сумрак. Тада је пола неба још светло, а на другој половини се већ види прва звезда, Вечерњача. То у ствари није звезда, него планета Венера.',
      put: ['t1', 'z1', 't2', 'z2', 't3', 't4', 't5', 't6', 'z3', 't7'],
      tacke: [{ c: 92.5, r: 11, lik: 'mracko', tol: 8 }, { c: 18.5, r: 11, lik: 'plavka', tol: 8 }, { c: 76.5, r: 11, lik: 'mracko', tol: 8 }, { c: 32.5, r: 11, lik: 'plavka', tol: 8 }, { c: 55.5, r: 11, lik: 'mracko' }, { c: 46.5, r: 11, lik: 'plavka', tol: 8 }, { c: 49.4, r: 11, lik: 'plavka' }],
      gradi: function (g) {
        var L = g.t === 'L', T_ = g.t === 'T', p1, p2, p3, p4, p5;
        g.pocetak(3, R); g.pocetak2(96, R);
        // Плавкина страна
        g.zemlja(0, 9, R); g.voda(10, 14); g.zemlja(15, 37, R); g.voda(38, 42); g.zemlja(43, 57, R);
        g.drvo(1, R, 1); g.zbun(6, R);
        p2 = g.ploca(18, R); g.blok(26, 27, R - 4, R - 1); p4 = g.ploca(32, R);
        g.zrak(38, R, 43, R); if (!L) g.pcela(40.5, R - 2.4, { ay: 1.1, per: 3 });
        // Мрачкова страна
        g.voda(58, 62); g.zemlja(63, 65, R); g.voda(66, 70); g.zemlja(71, 81, R); g.voda(82, 86); g.zemlja(87, 99, R);
        g.drvo(98, R, 2); g.zbun(94, R);
        p1 = g.ploca(92, R); p3 = g.ploca(76, R);
        g.svici(58, 62, R); if (!L) g.pcela(60.5, R - 2.2, { ay: 1, per: 3.2, nocna: true });
        // мостови
        if (T_) { g.most(10, 11, R, p1); g.most(13, 14, R, p1); } else g.most(10, 14, R, p1);
        g.zvezda(12, R - 3.6, 1);
        if (T_) { g.most(82, 83, R, p2); g.most(85, 86, R, p2); } else g.most(82, 86, R, p2);
        g.zvezda(84, R - 3.2, 2);
        g.most(22, 24, R - 2, p3);
        g.most(66, 70, R, p4);
        // средина: клупа, а изнад ње трећа звездица до које Мрачко стиже само ако Плавка стоји на плочи
        p5 = g.ploca(46, R); g.most(53, 54, R - 2, p5); g.zvezda(53.5, R - 5.8, 2);
        g.cilj(50, R, 'vecernjaca');
      }
    },
    // @@/susret@@
    // @@NOVI@@
  ];
  var PRIJATELJI = { smesko: 'Сунцокрет Смешко', medena: 'Пчелица Медена', sova: 'Сова', jez: 'Јеж', cvrcak: 'Цврчак', zaba: 'Жаба', slepimis: 'Слепи миш', pufnica: 'Пуфница',
    zec: 'Зец', slavuj: 'Славуј', leptir: 'Ноћни лептир', srna: 'Срна',
    vetruska: 'Ветрушка', paucic: 'Паучић на нити', lasta: 'Ласта', roda: 'Рода',
    saran: 'Шаран под ледом', snesko: 'Снешко Белић', vodenkos: 'Воденкос', visibaba: 'Висибаба',
    macka: 'Мачка', meda: 'Мали медвед', labud: 'Лабуд', petao: 'Петао',
    bumbar: 'Бумбар', merac: 'Гусеница мерач', jagnje: 'Јагње', guster: 'Гуштер', konjic: 'Коњић за љуљање', vidra: 'Видра', kivi: 'Киви', vecernjaca: 'Звезда Вечерњача' };
  var SVETOVI = ['Ливада и бара', 'Воћњак и језеро', 'Брдо пред вече', 'Ветровита долина', 'Крај зиме', 'Ноћно небо', 'Цветна башта', 'Око Земље'];
  var Nivoi = { lista: NIVOI, prijatelji: PRIJATELJI, svetovi: SVETOVI, R: R, most: MOST };
  if (typeof module !== 'undefined' && module.exports) module.exports = Nivoi; else root.Nivoi = Nivoi;
})(typeof window !== 'undefined' ? window : this);
