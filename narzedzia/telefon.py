"""Sterowanie telefonem z Androidem przy próbach strony. Działa poza piaskownicą, więc ma tylko
stałe podkomendy i nie przekazuje do adb dowolnych argumentów.

Użycie (sama komenda, bez | ; > &&, zawsze z pełną ścieżką skryptu, bo taki jest wyjątek w ustawieniach):
  python3 -I /home/ps/sandbox/przepisy/narzedzia/telefon.py strona [ścieżka]  otwiera stronę z komputera w Brave
  python3 -I /home/ps/sandbox/przepisy/narzedzia/telefon.py ekran             teksty z ekranu i ich środki (x y)
  python3 -I /home/ps/sandbox/przepisy/narzedzia/telefon.py dzwiek            ściszanie muzyki i wyciszenia
"""

import os
import re
import shlex
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

PROJEKT = Path(__file__).resolve().parent.parent
PORT = "8123"
ZRZUT_NA_TELEFONIE = "/sdcard/przepisy-ekran.xml"
# Litery (także polskie), cyfry i znaki adresu. Bez spacji, cudzysłowów i znaków powłoki poza & i ?,
# które chroni cudzysłów dodany dla powłoki telefonu.
SCIEZKA = re.compile(r"[\w./#?=&%~-]*")
DZWIEK = re.compile(r"client.*gain:|\breq=3\b|AudioHardening|\bmuted\b", re.IGNORECASE)


class Blad(Exception):
    pass


def adb(*argumenty):
    try:
        wynik = subprocess.run(
            ["adb", *argumenty],
            capture_output=True,
            encoding="utf-8",
            errors="replace",
            timeout=60,
        )
    except FileNotFoundError:
        raise Blad("Brak programu adb w systemie.")
    except subprocess.TimeoutExpired:
        raise Blad(f"adb nie odpowiedział w 60 s ({' '.join(argumenty)}).")
    if wynik.returncode != 0:
        oryginal = (wynik.stderr or wynik.stdout).strip()
        if "no devices" in oryginal:
            opis = (
                "Nie widać telefonu. Podłącz go kablem i włącz debugowanie USB. Gdy jest "
                "podłączony, komenda pewnie idzie w piaskownicy: uruchom ją samą (bez | ; > &&) "
                "i sprawdź, czy wyjątek dla telefon.py jest wgrany."
            )
        elif "unauthorized" in oryginal:
            opis = "Telefon nie dał zgody na debugowanie USB. Odblokuj go i zezwól w oknie na ekranie."
        else:
            opis = "adb nie działa."
        raise Blad(f"{opis}\n{oryginal}")
    return wynik.stdout + wynik.stderr


def strona(sciezka):
    adres = f"http://localhost:{PORT}/{sciezka.lstrip('/')}"
    adb("reverse", f"tcp:{PORT}", f"tcp:{PORT}")
    # adb shell skleja argumenty i oddaje je powłoce telefonu, stąd cudzysłów.
    wynik = adb(
        "shell", "am", "start", "-a", "android.intent.action.VIEW",
        "-d", shlex.quote(adres), "-p", "com.brave.browser",
    )
    # am start potrafi zgłosić błąd i zakończyć się kodem 0.
    if "Error" in wynik:
        raise Blad(f"Telefon nie otworzył strony.\n{wynik.strip()}")
    print(f"Otwarte na telefonie: {adres}")


def zapisz_zrzut(tresc):
    """Zapisuje _prototyp/ekran.xml (tresc=None: tylko usuwa stary). Nie idzie za dowiązaniami:
    pliki projektu może podmienić komenda z piaskownicy, a ten skrypt działa poza nią."""
    folder = PROJEKT / "_prototyp"
    try:
        folder.mkdir(exist_ok=True)
        uchwyt = os.open(folder, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    except OSError as blad:
        raise Blad(f"_prototyp/ nie jest zwykłym folderem, nie zapisuję.\n{blad}")
    try:
        try:
            os.unlink("ekran.xml", dir_fd=uchwyt)
        except FileNotFoundError:
            pass
        if tresc is not None:
            flagi = os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW
            plik = os.open("ekran.xml", flagi, 0o600, dir_fd=uchwyt)
            with os.fdopen(plik, "w", encoding="utf-8") as cel:
                cel.write(tresc)
    finally:
        os.close(uchwyt)


def ekran():
    zapisz_zrzut(None)
    wynik = adb("shell", "uiautomator", "dump", ZRZUT_NA_TELEFONIE)
    if "could not get idle state" in wynik:
        print(
            "Nie ma zrzutu: „could not get idle state” – ekran ciągle się zmienia. "
            "Przy liczącym minutniku to normalne, nie awaria."
        )
        return
    if "dumped to" not in wynik:
        raise Blad(f"Nie udało się odczytać ekranu.\n{wynik.strip()}")
    try:
        xml = adb("exec-out", "cat", ZRZUT_NA_TELEFONIE)
    finally:
        adb("shell", "rm", "-f", ZRZUT_NA_TELEFONIE)
    try:
        drzewo = ET.fromstring(xml)
    except ET.ParseError as blad:
        raise Blad(f"Zrzut ekranu z telefonu jest uszkodzony.\n{blad}")
    zapisz_zrzut(xml)
    for element in drzewo.iter("node"):
        teksty = (element.get("text"), element.get("content-desc"))
        napis = " | ".join(" ".join(t.split()) for t in teksty if t and t.strip())
        rogi = re.findall(r"-?\d+", element.get("bounds", ""))
        if napis and len(rogi) == 4:
            x1, y1, x2, y2 = map(int, rogi)
            print(f"{(x1 + x2) // 2} {(y1 + y2) // 2}  {napis}")


def dzwiek():
    linie = [w.strip() for w in adb("shell", "dumpsys", "audio").splitlines() if DZWIEK.search(w)]
    print("\n".join(linie) or "Brak linii o ściszaniu i wyciszeniu w dumpsys audio.")


def main(argumenty):
    match argumenty:
        case ["strona", *reszta] if len(reszta) <= 1:
            sciezka = reszta[0] if reszta else ""
            if not SCIEZKA.fullmatch(sciezka):
                print(
                    "Zła ścieżka: dozwolone są litery, cyfry i znaki . / # ? = & % ~ - _",
                    file=sys.stderr,
                )
                return 2
            polecenie = lambda: strona(sciezka)
        case ["ekran"]:
            polecenie = ekran
        case ["dzwiek"]:
            polecenie = dzwiek
        case _:
            print(__doc__, file=sys.stderr)
            return 2
    try:
        adb("get-state")
        polecenie()
    except Blad as blad:
        print(blad, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
