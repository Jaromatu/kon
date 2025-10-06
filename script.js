const planszaHTML = document.getElementById('szachownica');
const licznikRuchow = document.getElementById('licznik-ruchow');
const resetButton = document.getElementById('reset-button');
let ruchy = 0;
let pozycjaKonia = { wiersz: 0, kolumna: 0 };
let pozycjaSkarbu = { wiersz: 0, kolumna: 0 };
const rozmiarPlanszy = 8;

// --- Funkcje pomocnicze ---

/** Generuje losową pozycję na planszy, różną od innej podanej pozycji */
function losujPozycje(innyWiersz, innaKolumna) {
    let wiersz, kolumna;
    do {
        wiersz = Math.floor(Math.random() * rozmiarPlanszy);
        kolumna = Math.floor(Math.random() * rozmiarPlanszy);
    } while (wiersz === innyWiersz && kolumna === innaKolumna);
    return { wiersz, kolumna };
}

/** Sprawdza, czy ruch z bieżącej pozycji na nową jest ruchem Konika ("L") */
function czyRuchKonia(wierszPoczatkowy, kolumnaPoczatkowa, wierszDocelowy, kolumnaDocelowa) {
    const roznicaWierszy = Math.abs(wierszDocelowy - wierszPoczatkowy);
    const roznicaKolumn = Math.abs(kolumnaDocelowa - kolumnaPoczatkowa);

    // Ruch "L" to: (2 w jednym kierunku i 1 w drugim) LUB (1 w jednym i 2 w drugim)
    return (roznicaWierszy === 2 && roznicaKolumn === 1) || (roznicaWierszy === 1 && roznicaKolumn === 2);
}

// --- Główna logika gry ---

/** Generuje i wyświetla szachownicę */
function inicjalizujPlansze() {
    planszaHTML.innerHTML = ''; // Czyścimy planszę
    ruchy = 0;
    licznikRuchow.textContent = ruchy;

    // Losujemy pozycje (Koń i Skarb muszą być w różnych miejscach)
    pozycjaKonia = losujPozycje(-1, -1);
    pozycjaSkarbu = losujPozycje(pozycjaKonia.wiersz, pozycjaKonia.kolumna);

    for (let w = 0; w < rozmiarPlanszy; w++) {
        for (let k = 0; k < rozmiarPlanszy; k++) {
            const pole = document.createElement('div');
            pole.classList.add('pole');
            // Nadajemy kolor: jasny/ciemny (w + k) % 2
            pole.classList.add((w + k) % 2 === 0 ? 'jasne' : 'ciemne');
            
            // Zapisujemy pozycję jako atrybuty danych
            pole.dataset.wiersz = w;
            pole.dataset.kolumna = k;

            if (w === pozycjaKonia.wiersz && k === pozycjaKonia.kolumna) {
                pole.innerHTML = '♞'; // Koń (czarny symbol dla lepszej widoczności)
                pole.classList.add('kon');
            } else if (w === pozycjaSkarbu.wiersz && k === pozycjaSkarbu.kolumna) {
                pole.innerHTML = '🍎'; // Skarb (jabłko)
                pole.classList.add('skarb');
            }
            
            pole.addEventListener('click', obslugaKlikniecia);
            planszaHTML.appendChild(pole);
        }
    }
    podswietlMozliweRuchy();
}

/** Podświetla wszystkie legalne pola, na które Koń może się ruszyć */
function podswietlMozliweRuchy() {
    // 1. Usuń wszystkie dotychczasowe podświetlenia
    document.querySelectorAll('.podswietlenie').forEach(p => p.classList.remove('podswietlenie'));

    // 2. Znajdź i podświetl legalne ruchy
    for (let w = 0; w < rozmiarPlanszy; w++) {
        for (let k = 0; k < rozmiarPlanszy; k++) {
            if (czyRuchKonia(pozycjaKonia.wiersz, pozycjaKonia.kolumna, w, k)) {
                // Znajdź element pola docelowego
                const poleDocelowe = document.querySelector(`[data-wiersz="${w}"][data-kolumna="${k}"]`);
                if (poleDocelowe) {
                    poleDocelowe.classList.add('podswietlenie');
                }
            }
        }
    }
}

/** Obsługuje kliknięcie na pole szachownicy */
function obslugaKlikniecia(event) {
    const poleDocelowe = event.currentTarget;
    const nowyWiersz = parseInt(poleDocelowe.dataset.wiersz);
    const nowaKolumna = parseInt(poleDocelowe.dataset.kolumna);

    // 1. Sprawdź, czy to legalny ruch
    if (czyRuchKonia(pozycjaKonia.wiersz, pozycjaKonia.kolumna, nowyWiersz, nowaKolumna)) {
        
        // 2. Aktualizuj stan gry
        ruchy++;
        licznikRuchow.textContent = ruchy;

        // Usuń konia z obecnej pozycji
        const starePole = document.querySelector(`[data-wiersz="${pozycjaKonia.wiersz}"][data-kolumna="${pozycjaKonia.kolumna}"]`);
        starePole.innerHTML = '';
        starePole.classList.remove('kon');

        // Przenieś konia na nową pozycję
        pozycjaKonia.wiersz = nowyWiersz;
        pozycjaKonia.kolumna = nowaKolumna;
        poleDocelowe.innerHTML = '♞';
        poleDocelowe.classList.add('kon');
        poleDocelowe.classList.remove('skarb'); // W razie, gdyby to był skarb

        // 3. Sprawdź warunek zwycięstwa
        if (nowyWiersz === pozycjaSkarbu.wiersz && nowaKolumna === pozycjaSkarbu.kolumna) {
            // Zwycięstwo!
            planszaHTML.removeEventListener('click', obslugaKlikniecia); // Zatrzymujemy grę
            alert(`🎉 GRATULACJE! Dotarłeś do skarbu w ${ruchy} ruchach! Spróbuj pobić swój rekord.`);
            // Można tu dodać jakiś efekt wizualny
        }
        
        // 4. Podświetl nowe możliwe ruchy
        podswietlMozliweRuchy();
    } else {
        // Ruch nielegalny
        alert('To nie jest prawidłowy ruch Konika! Pamiętaj o ruchu "L".');
    }
}

// --- Start gry i przycisk resetu ---

resetButton.addEventListener('click', inicjalizujPlansze);

// Uruchom grę po załadowaniu skryptu
inicjalizujPlansze();