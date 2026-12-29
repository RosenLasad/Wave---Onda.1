Wave v2.1.0
WAVE v2.1.0 - FAMIGLIE -> SCENE -> CONTROLLI -> MUSICA

AVVIO OFFLINE CONSIGLIATO (WINDOWS)
1. Estrai l'intera cartella Wave-v2.1.0.
2. Copia i tuoi file .mid o .midi nella cartella "midi".
3. Fai doppio clic su "APRI WAVE.bat".

APRI WAVE.bat ricrea automaticamente midi/library.js e midi/library.json leggendo tutti i MIDI presenti, quindi apre index.html.

MIXER
Seleziona un parametro per lato. I due fader conservano i valori.
I tasti sommano punti percentuali, semitoni o livelli. RST ripristina il valore iniziale.
Il Bender applica temporaneamente fino a +/-50 punti, 12 semitoni o 5 livelli.
Al rilascio o alla perdita del focus recupera i valori precedenti.

AUDIO v1.9.1
Volume 80% equivale al livello precedente. A zero silenzia anche le code degli effetti.
Bassi e Alti: da -100 a +100% (±12 dB). Zero lascia il timbro invariato.
Riverbero stereo ed Eco (320 ms) partono da zero. Gli effetti sono disponibili anche offline.

GENERATORE v1.9.1
Apri Generatore e premi Accendi per suonare senza MIDI. Play aggiunge il MIDI.
Pausa sospende il MIDI. Spegni ferma solo il generatore. Stop ferma entrambi.
Chiudere il pannello lascia il suono attivo, passare a un'altra scheda lo spegne.
Avvio: La4 (440 Hz), volume 15%, pulsazione continua. Le quattro onde hanno
frequenza regolabile da 20 a 20000 Hz. I due rumori non hanno una nota fissa.
Ottave 0–10 con note limitate alla gamma disponibile.
Pulsazione da 0 a 8 Hz, oppure un ciclo per battito con Sincronizza ai BPM.
Frequenza compare nel mixer a pannello aperto o con generatore tonale acceso.
Il fader è logaritmico. Scatti ±1, 5, 12 semitoni. Bender ±1 ottava. RST = La4.
Volume del generatore e volume generale sono separati. EQ, eco e riverbero comuni.

WAVE 1.9.1 • AUDIO / FX
I due pulsanti sopra la cloche sinistra cambiano gruppo e conservano i valori.
Gli effetti restano attivi anche tornando ad Audio. RST ripristina il parametro scelto.
Distorsione: saturazione progressiva. Vibrato: 5,5 Hz fino a un semitono.
Tremolo: pulsazione del volume a 4,5 Hz. Panorama: sinistra (-) / destra (+).
Filtro passa-basso: da 60 Hz a completamente aperto (100%, bypass).
Chorus e Flanger: quantità del segnale ritardato e modulato.
Attacco e Rilascio: fino a 1,5 s e 3 s aggiuntivi, con regolazione progressiva.
Attacco agisce sulle nuove note e all'accensione del generatore.
Rilascio agisce a fine nota e con Spegni. Stop interrompe le note anche in rilascio.
Il vibrato si applica ai suoni intonati. Tutti gli effetti partono neutri.

WAVE 1.9.1 • GENERATORI A E B
Apri Generatori e accendi A e B separatamente. Entrambi partono spenti,
sinusoidali, con volume 15% e panorama centrale. A = 440 Hz, B = 442 Hz.
Digita gli Hz e premi Invio o esci dal campo. Δ indica la differenza assoluta
tra le frequenze impostate. Non appare per il rumore bianco o rosa.
Ogni colonna gestisce anche forma d'onda, nota, ottava, volume, panorama,
pulsazione e sincronizzazione. Gli FX e il volume generale sono comuni.
Play aggiunge il MIDI. Pausa sospende il MIDI. Stop ferma tutte le sorgenti.
Il fader Audio controlla Freq. A. Per B usa il pannello Generatori.

WAVE 1.9.1 • GEN
Seleziona GEN nel mixer. A sinistra trovi A, a destra B. I due pulsanti ON/OFF
indicano lo stato delle sorgenti. Per scegliere la forma d'onda apri Generatori.
Frequenza: pista logaritmica e passi di 1, 5, 10 Hz. Tonalità: stessa frequenza,
pista a semitoni e passi di 1, 5, 12 semitoni. RST riporta A a 440 e B a 442 Hz.
Pulsazione è bloccata quando Sync BPM è attivo. I rumori non hanno intonazione.

LINK resta attivo anche cambiando scheda (GEN · L). Per sbloccare B scegli Libera.
Unisono: B=A. Intervallo: distanza in semitoni. Battimento: B=A + differenza
in Hz anche negativa. Rapporto: B=A × fattore. Conferma il numero con Invio.
B resta fra 20 e 20000 Hz. Con rumore il collegamento è sospeso.
Bender parallelo: stesso verso, rispettando LINK. Opposto: verso inverso su B.
Quando entrambi regolano l'intonazione, Opposto sospende LINK durante il gesto.
Al rilascio si ripristinano valori e collegamento. Fuori da GEN il Bender
continua ad agire come prima sui parametri audio e visivi.

WAVE 2.0.0 • INTERFERENZE (≋)
Accendi A e B per confrontare i due segnali prima di panorama ed effetti.
Oscilloscopio: A in alto, semisomma al centro, B in basso.
Lissajous: A sull'asse X, B su Y. Prova GEN > LINK > Rapporto 1,5.
Battimenti: la corona segue il livello efficace della somma. Prova 440 e 442 Hz.
Interferenza: simulazione visiva con ritardi radiali applicati ai campioni.
Spettro: FFT a 8192 punti sull'uscita stereo dopo gli effetti. L'asse è in Hz,
logaritmico. Frequenze molto vicine possono confluire nella stessa barra.
Con un generatore spento il MIDI può occupare il suo posto nelle prime quattro
scene. Con il solo MIDI si confrontano il segnale e una copia ritardata di 37
campioni. Con entrambe le sorgenti attive il MIDI resta nel mix e nello spettro.

WAVE 2.1.0 • FAMIGLIE
Numeri della galleria 2.0.0, nell'ordine del nuovo menu e della sequenza AUTO.
Geometria   17 19 20
Waves       05 06 07 14 15 24
Pulse       01 02 03 29 30 31
View        08 09 10 11 13 16 21 22 23 32
Tunnel      04 12 27 28
Orbit       18 25 26
Interferenze 33 34 35 36 37
La scena iniziale rimane Pulse (01).
