/**
 * Deterministic solvers that derive every cross-reference puzzle answer directly
 * from `records.ts` (the single source of truth) and assert uniqueness (1 match).
 */
import {
  BANK_FLOOR4_DOORS,
  BFA_CATALOGUE,
  CONSERVATION_MATERIALS,
  FORECAST_SCHEDULE,
  FORGERY_CLASSES,
  HALDEN_LC_CLOSURES,
  LICENCE_REGISTER,
  MUSEUM_BOARD_REGISTER,
  OPERATION_KEYWORDS,
  PHONE_DIRECTORY,
  RIVERSIDE_WITNESSES,
  ROAD_LINKS,
  SHELTER_TUNNELS,
  SHIPPING_INTELLIGENCE,
  SUTURE_CATALOGUE,
  TAXI_RANKS,
  VEHICLE_REGISTER,
} from './records';

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function vigenereEncode(plain: string, keyword: string): string {
  const k = keyword.toUpperCase().replace(/[^A-Z]/g, '');
  let ki = 0;
  return plain
    .toUpperCase()
    .split('')
    .map((ch) => {
      const pIdx = AZ.indexOf(ch);
      if (pIdx === -1) return ch;
      const kIdx = AZ.indexOf(k[ki % k.length]);
      ki++;
      return AZ[(pIdx + kIdx) % 26];
    })
    .join('');
}

export function vigenereDecode(cipher: string, keyword: string): string {
  const k = keyword.toUpperCase().replace(/[^A-Z]/g, '');
  let ki = 0;
  return cipher
    .toUpperCase()
    .split('')
    .map((ch) => {
      const cIdx = AZ.indexOf(ch);
      if (cIdx === -1) return ch;
      const kIdx = AZ.indexOf(k[ki % k.length]);
      ki++;
      return AZ[(cIdx - kIdx + 26) % 26];
    })
    .join('');
}

function onlyOne<T>(label: string, items: T[]): T {
  if (items.length !== 1) {
    throw new Error(`Cross-reference solver [${label}] expected 1 unique match, got ${items.length}`);
  }
  return items[0];
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function solveXref01Suture(): string {
  const row = onlyOne(
    'xref-01-suture',
    SUTURE_CATALOGUE.filter(
      (r) =>
        r.brand === 'Prolene' &&
        r.usp === '2-0' &&
        r.colour === 'Blue' &&
        r.lengthCm === 90
    )
  );
  return row.catalogueNo;
}

export function solveXref02Fax(): string {
  // Sunday evening 20:52 on Exchange Street (not Exchange Row, not closed Sunday, not closed at 20:00)
  const row = onlyOne(
    'xref-02-fax',
    PHONE_DIRECTORY.filter(
      (r) =>
        r.address.includes('Exchange Street') &&
        Boolean(r.note?.includes('โทรสาร') || r.subscriber.includes('Fax')) &&
        !r.note?.includes('ปิดวันอาทิตย์') &&
        !r.note?.includes('ปิดรับเอกสาร 20:00')
    )
  );
  return row.number;
}

export function solveXref03Crossing(): string {
  // Car leaves Redmire Siding (KM 38) at 22:52; travel time from ROAD_LINKS is 8 minutes → 23:00
  const link = onlyOne(
    'xref-03-road',
    ROAD_LINKS.filter((l) => l.from.includes('Redmire') && l.to.includes('Halden'))
  );
  const minsMatch = link.nightTime.match(/(\d+)/);
  const travelMins = minsMatch ? Number(minsMatch[1]) : 0;
  const arrivalMins = parseMinutes('22:52') + travelMins; // 23:00

  const closure = onlyOne(
    'xref-03-crossing',
    HALDEN_LC_CLOSURES.filter((c) => {
      const [start, end] = c.window.split('–').map(parseMinutes);
      return arrivalMins >= start && arrivalMins <= end;
    })
  );
  return closure.service;
}

export function solveXref04Licence(): string {
  const vehicle = onlyOne(
    'xref-04-vehicle',
    VEHICLE_REGISTER.filter((v) => v.plate === 'VHL-940')
  );
  const licence = onlyOne(
    'xref-04-licence',
    LICENCE_REGISTER.filter(
      (l) =>
        l.name === vehicle.keeper &&
        l.address === vehicle.address &&
        l.dob === '14/03/1950'
    )
  );
  return licence.licence;
}

export function solveXref05Vessel(): string {
  const ship = onlyOne(
    'xref-05-vessel',
    SHIPPING_INTELLIGENCE.filter(
      (s) =>
        s.date === '12 พ.ย. 1979' &&
        s.vessel === 'MV Vespera' &&
        s.berth === 'Berth 7' &&
        s.movement.includes('18:30')
    )
  );
  return ship.callSign;
}

export function solveXref06Witness(): string {
  // Tuesday 29 Nov 1994 → weekday Late Harbour Forecast time
  const prog = onlyOne(
    'xref-06-forecast',
    FORECAST_SCHEDULE.filter(
      (f) => f.programme === 'Late Harbour Forecast' && f.note.includes('จันทร์–ศุกร์')
    )
  );
  const t = parseMinutes(prog.time);
  if (t < parseMinutes('22:15') || t > parseMinutes('22:22')) {
    throw new Error(`Forecast time ${prog.time} outside trauma window 22:15–22:22`);
  }
  const witness = onlyOne(
    'xref-06-witness',
    RIVERSIDE_WITNESSES.filter((w) => w.anchor.includes(prog.programme))
  );
  return witness.room;
}

export function solveXref07Door(): string {
  const door = onlyOne(
    'xref-07-door',
    BANK_FLOOR4_DOORS.filter(
      (d) =>
        d.location.includes('หลังตู้เอกสาร') &&
        d.spec.includes('400 กก.')
    )
  );
  return door.door;
}

export function solveXref08Shelfmark(): string {
  const mat = onlyOne(
    'xref-08-material',
    CONSERVATION_MATERIALS.filter(
      (m) => m.introduced === '1992' && m.name.includes('Carbon-Resin')
    )
  );
  const item = onlyOne(
    'xref-08-shelfmark',
    BFA_CATALOGUE.filter(
      (b) => b.conservation.includes(mat.code) && b.conservation.includes('1994')
    )
  );
  return item.shelfmark;
}

export function solveXref09Exit(): string {
  const tunnel = onlyOne(
    'xref-09-tunnel',
    SHELTER_TUNNELS.filter((t) => t.exit === 'S-4' && t.fromM44 === '540 ม.')
  );
  const rank = onlyOne(
    'xref-09-rank',
    TAXI_RANKS.filter((r) => r.grid === tunnel.grid)
  );
  return rank.grid;
}

export function solveXref10Forgery(): string {
  const cls = onlyOne(
    'xref-10-forgery',
    FORGERY_CLASSES.filter(
      (f) =>
        f.indicators.includes('แผ่นอื่นของเอกสารยังเป็นของแท้') &&
        f.indicators.includes('ตราประทับถูกหล่อใหม่')
    )
  );
  return cls.code;
}

export function solveXref11Sentinel(): string {
  const entry = onlyOne(
    'xref-11-keyword',
    OPERATION_KEYWORDS.filter((o) => o.operation === 'SENTINEL')
  );
  return vigenereDecode('XORUHBJE', entry.keyword);
}

export function solveXref12Override(): string {
  const member = onlyOne(
    'xref-12-board',
    MUSEUM_BOARD_REGISTER.filter((m) => m.card === 'BOARD-01')
  );
  return `${member.seat}${member.appointed.slice(-2)}`;
}

export const CROSS_REFERENCE_SOLVERS: Record<string, () => string> = {
  'xref-01-suture': solveXref01Suture,
  'xref-02-fax': solveXref02Fax,
  'xref-03-crossing': solveXref03Crossing,
  'xref-04-licence': solveXref04Licence,
  'xref-05-vessel': solveXref05Vessel,
  'xref-06-witness': solveXref06Witness,
  'xref-07-door': solveXref07Door,
  'xref-08-shelfmark': solveXref08Shelfmark,
  'xref-09-exit': solveXref09Exit,
  'xref-10-forgery': solveXref10Forgery,
  'xref-11-sentinel': solveXref11Sentinel,
  'xref-12-override': solveXref12Override,
};
