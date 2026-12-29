import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Pełna ścieżka, bo w testach PATH zawiera tylko udawane adb – prawdziwe nie może się uruchomić.
const PYTHON = execFileSync("python3", ["-c", "import sys; print(sys.executable)"], {
  encoding: "utf8",
}).trim();

// Zapisuje każde wywołanie do dziennika i odpowiada tym, co test podał dla pasującego początku komendy.
const UDAWANE_ADB = `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
fs.appendFileSync(__dirname + "/dziennik", JSON.stringify(args) + "\\n");
const odpowiedzi = JSON.parse(fs.readFileSync(__dirname + "/odpowiedzi.json", "utf8"));
const klucz = Object.keys(odpowiedzi).find((k) => args.join(" ").startsWith(k));
const { out = "", err = "", kod = 0 } = odpowiedzi[klucz] ?? {};
process.stdout.write(out);
process.stderr.write(err);
process.exitCode = kod;
`;

const ZRZUT = `<?xml version='1.0' encoding='UTF-8' standalone='yes' ?>
<hierarchy rotation="0">
  <node text="" content-desc="" bounds="[0,0][1080,2400]">
    <node text="Zacznij gotować" content-desc="" bounds="[100,200][500,300]" />
    <node text="" content-desc="Nie wygaszaj" bounds="[900,100][1000,200]" />
  </node>
</hierarchy>
`;

const ZRZUT_UDANY = {
  "shell uiautomator dump": { out: "UI hierchary dumped to: /sdcard/przepisy-ekran.xml\n" },
  "exec-out cat": { out: ZRZUT },
};

// Skrypt działa w kopii projektu, żeby test nie pisał do prawdziwego _prototyp/.
function projekt(t, odpowiedzi = {}, { bezAdb = false } = {}) {
  const katalog = mkdtempSync(join(tmpdir(), "telefon-"));
  t.after(() => rmSync(katalog, { recursive: true, force: true }));
  const bin = join(katalog, "bin");
  mkdirSync(bin);
  mkdirSync(join(katalog, "narzedzia"));
  copyFileSync("narzedzia/telefon.py", join(katalog, "narzedzia/telefon.py"));
  writeFileSync(join(bin, "odpowiedzi.json"), JSON.stringify(odpowiedzi));
  if (!bezAdb) {
    writeFileSync(join(bin, "adb"), UDAWANE_ADB);
    chmodSync(join(bin, "adb"), 0o755);
  }
  const uruchom = (...args) =>
    spawnSync(PYTHON, ["-I", "narzedzia/telefon.py", ...args], {
      cwd: katalog,
      env: { PATH: bin },
      encoding: "utf8",
    });
  const wywolania = () =>
    existsSync(join(bin, "dziennik"))
      ? readFileSync(join(bin, "dziennik"), "utf8").trim().split("\n").map(JSON.parse)
      : [];
  return { katalog, uruchom, wywolania };
}

const otwarcie = (adres) => [
  "shell",
  "am",
  "start",
  "-a",
  "android.intent.action.VIEW",
  "-d",
  adres,
  "-p",
  "com.brave.browser",
];

test("telefon strona: przekierowuje port i otwiera stronę główną w Brave", (t) => {
  const { uruchom, wywolania } = projekt(t);
  const wynik = uruchom("strona");
  assert.equal(wynik.status, 0, wynik.stderr);
  assert.deepEqual(wywolania(), [
    ["get-state"],
    ["reverse", "tcp:8123", "tcp:8123"],
    otwarcie("http://localhost:8123/"),
  ]);
});

test("telefon strona: ścieżka trafia do powłoki telefonu w cudzysłowie", (t) => {
  const { uruchom, wywolania } = projekt(t);
  const wynik = uruchom("strona", "/?v=2&a=1#/gotuj/obiady/żurek.md");
  assert.equal(wynik.status, 0, wynik.stderr);
  assert.deepEqual(
    wywolania().at(-1),
    otwarcie("'http://localhost:8123/?v=2&a=1#/gotuj/obiady/żurek.md'"),
  );
});

test("telefon strona: zła ścieżka nie dociera do adb", (t) => {
  const { uruchom, wywolania } = projekt(t);
  for (const zla of ["a b", "x;reboot", "$(id)", "a'b", "`id`", "a|b", "a>b", "a\n", "a\\b"]) {
    const wynik = uruchom("strona", zla);
    assert.equal(wynik.status, 2, JSON.stringify(zla));
    assert.match(wynik.stderr, /Zła ścieżka/);
  }
  assert.deepEqual(wywolania(), []);
});

test("telefon: nieznana podkomenda i dodatkowe argumenty nie docierają do adb", (t) => {
  const { uruchom, wywolania } = projekt(t);
  for (const args of [[], ["shell"], ["ekran", "x"], ["dzwiek", "x"], ["strona", "a", "b"]]) {
    const wynik = uruchom(...args);
    assert.equal(wynik.status, 2, args.join(" "));
    assert.match(wynik.stderr, /Użycie/);
  }
  assert.deepEqual(wywolania(), []);
});

for (const [nazwa, blad, komunikat] of [
  ["brak telefonu", "error: no devices/emulators found", /Nie widać telefonu/],
  ["brak zgody", "error: device unauthorized.", /zgody na debugowanie USB/],
  ["inny błąd", "error: device offline", /adb nie działa/],
]) {
  test(`telefon: ${nazwa} – komunikat po polsku i kod 1`, (t) => {
    const { uruchom, wywolania } = projekt(t, { "get-state": { err: blad + "\n", kod: 1 } });
    for (const podkomenda of ["strona", "ekran", "dzwiek"]) {
      const wynik = uruchom(podkomenda);
      assert.equal(wynik.status, 1);
      assert.match(wynik.stderr, komunikat);
      assert.ok(wynik.stderr.includes(blad), wynik.stderr);
    }
    assert.ok(wywolania().every((w) => w[0] === "get-state"));
  });
}

test("telefon: brak programu adb – komunikat i kod 1", (t) => {
  const { uruchom } = projekt(t, {}, { bezAdb: true });
  const wynik = uruchom("dzwiek");
  assert.equal(wynik.status, 1);
  assert.match(wynik.stderr, /Brak programu adb/);
});

test("telefon strona: błąd am start mimo kodu 0 to awaria", (t) => {
  const { uruchom } = projekt(t, {
    "shell am start": { err: "Error: Activity not started, unable to resolve Intent\n" },
  });
  const wynik = uruchom("strona");
  assert.equal(wynik.status, 1);
  assert.match(wynik.stderr, /unable to resolve Intent/);
});

test("telefon ekran: wypisuje teksty ze środkami i zapisuje zrzut w _prototyp/", (t) => {
  const { katalog, uruchom, wywolania } = projekt(t, ZRZUT_UDANY);
  const wynik = uruchom("ekran");
  assert.equal(wynik.status, 0, wynik.stderr);
  assert.match(wynik.stdout, /^300 250 {2}Zacznij gotować$/m);
  assert.match(wynik.stdout, /^950 150 {2}Nie wygaszaj$/m);
  assert.doesNotMatch(wynik.stdout, /^540 1200/m);
  assert.equal(readFileSync(join(katalog, "_prototyp/ekran.xml"), "utf8"), ZRZUT);
  // Zrzut zawiera teksty z ekranu, więc nie zostaje na telefonie.
  assert.deepEqual(wywolania().at(-1), ["shell", "rm", "-f", "/sdcard/przepisy-ekran.xml"]);
});

test("telefon ekran: „could not get idle state” to nie awaria i nie zostawia starego zrzutu", (t) => {
  const { katalog, uruchom, wywolania } = projekt(t, {
    "shell uiautomator dump": { err: "ERROR: could not get idle state.\n" },
  });
  mkdirSync(join(katalog, "_prototyp"));
  writeFileSync(join(katalog, "_prototyp/ekran.xml"), ZRZUT);
  const wynik = uruchom("ekran");
  assert.equal(wynik.status, 0, wynik.stderr);
  assert.match(wynik.stdout, /could not get idle state/);
  assert.match(wynik.stdout, /minutnik/);
  assert.equal(existsSync(join(katalog, "_prototyp/ekran.xml")), false);
  assert.ok(!wywolania().some((w) => w[0] === "exec-out"));
});

test("telefon ekran: inny błąd zrzutu to kod 1", (t) => {
  const { uruchom } = projekt(t, {
    "shell uiautomator dump": { err: "ERROR: null root node returned\n" },
  });
  const wynik = uruchom("ekran");
  assert.equal(wynik.status, 1);
  assert.match(wynik.stderr, /null root node/);
});

// Skrypt działa poza piaskownicą, więc dowiązanie podłożone w projekcie nie może wyprowadzić zapisu.
test("telefon ekran: nie pisze przez dowiązanie w miejscu pliku ani folderu", (t) => {
  const { katalog, uruchom } = projekt(t, ZRZUT_UDANY);
  const obcy = join(katalog, "obcy");
  mkdirSync(obcy);
  writeFileSync(join(obcy, "plik"), "nie ruszać");

  mkdirSync(join(katalog, "_prototyp"));
  symlinkSync(join(obcy, "plik"), join(katalog, "_prototyp/ekran.xml"));
  assert.equal(uruchom("ekran").status, 0);
  assert.equal(readFileSync(join(obcy, "plik"), "utf8"), "nie ruszać");

  rmSync(join(katalog, "_prototyp"), { recursive: true });
  symlinkSync(obcy, join(katalog, "_prototyp"));
  const wynik = uruchom("ekran");
  assert.equal(wynik.status, 1);
  assert.match(wynik.stderr, /_prototyp/);
  assert.deepEqual(readdirSync(obcy), ["plik"]);
});

test("telefon dzwiek: tylko linie o ściszaniu, AudioHardening i muted", (t) => {
  const { uruchom } = projekt(t, {
    "shell dumpsys audio": {
      out: [
        "  source:x -- pack: com.brave.browser -- client: abc -- gain: GAIN_TRANSIENT_MAY_DUCK",
        "  requestAudioFocus() from uid/pid 1/2 req=3 flags=0x0",
        "  AudioHardening background playback would be muted for com.brave.browser",
        "  player piid:7 event:muted updated source:opControlAudio",
        "  - STREAM_MUSIC: Muted: false",
        "  12-29 13:53:35:486 RingerZenMutedStreams 0xa6 from updateStreamMuteFromRingerMode",
        "  Volume Groups:",
      ].join("\n"),
    },
  });
  const wynik = uruchom("dzwiek");
  assert.equal(wynik.status, 0, wynik.stderr);
  assert.equal(wynik.stdout.trim().split("\n").length, 5);
  assert.doesNotMatch(wynik.stdout, /Volume Groups/);
});

test("telefon dzwiek: brak pasujących linii jest nazwany", (t) => {
  const { uruchom } = projekt(t, { "shell dumpsys audio": { out: "Volume Groups:\n" } });
  const wynik = uruchom("dzwiek");
  assert.equal(wynik.status, 0, wynik.stderr);
  assert.match(wynik.stdout, /Brak linii/);
});
