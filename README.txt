REMANENT GŁOSOWY — PWA

Co robi:
- dyktowanie po polsku (Web Speech API w obsługiwanej przeglądarce, najlepiej Chrome na Androidzie),
- rozpoznawanie nazwy produktu, ceny netto i ilości,
- możliwość sprawdzenia i poprawienia pól przed zapisem,
- automatyczna suma netto,
- lokalne przechowywanie danych w przeglądarce,
- eksport CSV z separatorem średnikowym i polskim formatem liczb — plik otwiera się w Excelu,
- podstawowe działanie offline po pierwszym uruchomieniu (rozpoznawanie mowy może wymagać internetu).

INSTALACJA:
1. Wgraj CAŁĄ zawartość tego folderu na hosting obsługujący HTTPS (np. GitHub Pages).
2. Otwórz adres strony w Chrome na Androidzie.
3. Zezwól stronie na używanie mikrofonu.
4. W menu Chrome wybierz „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”.
5. Uruchom ikonę Remanent.

WAŻNE:
- PWA wymaga bezpiecznego adresu HTTPS (lub localhost do testów). Samo otwarcie index.html z pliku nie instaluje PWA.
- Rozpoznawanie mowy korzysta z funkcji przeglądarki/systemu. Na części urządzeń może wymagać internetu i zgody na mikrofon.
- Po rozpoznaniu tekstu zawsze sprawdź nazwę, cenę i ilość przed dodaniem.
- Dane są zapisane lokalnie na tym urządzeniu i w tej przeglądarce. Nie czyść danych przeglądarki przed eksportem.
- Eksport jest w formacie CSV zgodnym z Excelem, nie natywnym XLSX.
