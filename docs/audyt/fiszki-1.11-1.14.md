<!-- Raport agenta z 2026-12-30. Propozycje, nie wszystkie sprawdzone. -->

**Przeczytane w całości:** sport 222, przyroda 300, podroze 237, kultura 280, nieregularne 117. Razem 1156 kart, zgodnie z liczbą w JSON. Niczego nie zmieniałem.

Automatycznie porównałem ze wszystkimi działami dokładne powtórzenia `en` i `pl`. Każdy `gap` istnieje w przykładzie, występuje raz i nie ucina słowa. W pięciu plikach nie ma prawdziwych dubletów: powtórzone `en` (*coach, bat, sink, scenery, box*…) mają inne znaczenia. Treści niestosownych nie ma.

## Błędy
Format: ID | jest | powinno być | dlaczego
- `sport-test-positive` | answers: „be tested positive for something” | usunąć | To typowy błąd. „Test positive” jest nieprzechodnie, a aplikacja uznaje złą formę.
- `sport-wrestling` | „Litery „w” i „t” się nie wymawia.” | „Liter „w” i „t” się nie wymawia.” | Po przeczeniu dopełniacz liczby mnogiej.
- `przyroda-drought` | „There has been no rain for months because of the drought.” | np. „The drought has lasted for months, and the fields are completely dry.” | Odwrócona przyczyna i skutek: susza to brak deszczu, nie jego powód.
- `przyroda-stormy` | pl „burzowy”, przykład „The sea was stormy” | pl „burzowy; wzburzony (o morzu)” albo przykład o pogodzie | Tłumaczenie nie pasuje do przykładu.
- `przyroda-snake` | „that snake is poisonous!” + uwaga „Ściślej: venomous” | „that snake is venomous!” | Przykład uczy formy, którą uwaga sama poprawia.
- `podroze-valid-passport` | „You can’t leave the EU without a valid passport.” | np. „You can’t fly to the USA without a valid passport.” | Nieprawda: np. do Albanii czy Serbii Polak wjedzie na dowód.

## Luka nie do odgadnięcia (błąd)
W trybie luki aplikacja uznaje tylko `gap` i `gapAnswers`. Tu `gap` zawiera słowa, których nie ma ani w polskim tłumaczeniu, ani w reszcie zdania, więc dobra odpowiedź wychodzi jako zła.

| ID | gap | propozycja |
|---|---|---|
| `sport-take-on-a-challenge` | take on a new challenge | take on |
| `sport-set-a-record` | set a world record | set |
| `sport-let-in-a-goal` | let in three goals | let in |
| `sport-burn-calories` | burn more calories | burn |
| `sport-knock-out` | knocked his opponent out | zmienić zdanie, np. „He was knocked out…” |
| `przyroda-fuel` | burn a lot of fuel | burn |
| `przyroda-sort-rubbish` | sort our rubbish | sort |
| `podroze-attract-tourists` | attract more tourists | attract |
| `podroze-stay-at` | stay at the same hotel | stay at |
| `podroze-lose-control` | lost control of his car | lost control of |
| `kultura-post-on-website` | posted the photos on his website | posted |

Ten sam kłopot, słabiej, bo trzeba zgadnąć zaimek:
- `sport-yellow-card` (him), `sport-send-off` (him)
- `podroze-pick-somebody-up` (us), `podroze-drop-off` (you), `podroze-give-a-lift` (me), `podroze-meet-at-airport` (me), `podroze-cancel` (our)
- `kultura-move-to-tears` (me)

Wystarczy dopisać `gapAnswers`. Kod czyta to pole przy każdej karcie, nie tylko przy czasownikach nieregularnych.

**`gap` z „was/were” wbrew regule z FISZKI.md („bez be, jeśli da się”):**
- `podroze-run-over`: run over
- `podroze-knocked-down`: knocked down
- `podroze-involved-in-crash`: involved in the crash
- `przyroda-be-evacuated`: evacuated
- `przyroda-trapped-in-rubble`: trapped in the rubble

## Brakujące odpowiedzi (dopisać do `answers`)
**Najważniejsze, bo to bardzo prawdopodobne odpowiedzi:**
- `kultura-the-news`: news
- `kultura-press`: press
- `kultura-contents`: table of contents
- `podroze-pick-somebody-up`: pick up (pozostałe takie karty je mają)
- `podroze-stay-at`: stay in a hotel (`podroze-hotel` samo używa „stayed in”)
- `podroze-underground`: metro
- `podroze-stuck-in-traffic`: get stuck in traffic, be stuck in traffic
- `sport-swimming-pool`: pool
- `sport-championship`: World Championships
- `przyroda-extinct`: die out
- `przyroda-trapped-in-rubble`: be trapped under the rubble
- `przyroda-alternative-energy`: alternative sources of energy
- `przyroda-uv-radiation`: UV radiation

**Sport:**
- `sport-athletics`: track and field (jest w uwadze)
- `sport-keep-fit`: stay in shape, keep in shape
- `sport-hurdling`: hurdles
- `sport-relay-race`: relay
- `sport-whitewater-rafting`: rafting, white-water rafting
- `sport-racket`: racquet
- `sport-swimming-trunks`: trunks
- `sport-goalkeeper`: goalie
- `sport-striker`: forward
- `sport-professional`: pro
- `sport-turn-professional`: turn pro, become professional
- `sport-olympic-games`: the Olympics, the Olympic Games
- `sport-paralympics`: Paralympic Games
- `sport-prepare-for`: prepare for the Olympic Games
- `sport-penalty`: penalty kick
- `sport-let-in-a-goal`: concede a goal
- `sport-finishing-line`: make it to the finish line (jest w uwadze), reach the finishing line
- `sport-useless-at`: be hopeless at something

**Przyroda:**
- `przyroda-bad-weather-spell`: spell of bad weather
- `przyroda-landfill`: rubbish dump
- `przyroda-damage-environment`: harm the environment
- `przyroda-energy-saving`: energy-efficient
- `przyroda-water-power`: hydroelectric power

**Podróże:**
- `podroze-double-decker`: double-decker
- `podroze-last-call`: final call
- `podroze-baggage-reclaim`: baggage claim, luggage reclaim
- `podroze-number-plate`: license plate (jest w uwadze)
- `podroze-seat-belts`: fasten your seatbelt
- `podroze-crossroads`: intersection
- `podroze-speed-up`: accelerate
- `podroze-give-a-lift`: give somebody a ride (jest w uwadze)
- `podroze-on-foot`: walk
- `podroze-put-up-a-tent`: pitch a tent
- `podroze-admission`: entrance fee
- `podroze-high-season`: peak season
- `podroze-unspoilt`: unspoiled
- `podroze-travel-sickness`: motion sickness
- `podroze-flat-tyre`: get a flat tyre, get a puncture
- `podroze-lose-control`: lose control of a car
- `podroze-harbour`: harbor (jest w uwadze)

**Kultura:**
- `kultura-theatre`: theater (jest w uwadze)
- `kultura-watercolour`: watercolor (jest w uwadze)
- `kultura-tv-channel`: channel
- `kultura-brush`: paintbrush
- `kultura-draw-in-pencil`: draw with a pencil
- `kultura-cameraman`: camera operator
- `kultura-talk-show-host`: chat show host (to forma brytyjska)
- `kultura-perfect-pitch`: absolute pitch
- Filmy, warianty z „movie”: `kultura-horror-film`, `kultura-adventure-film`, `kultura-science-fiction-film`, `kultura-war-film`, `kultura-spy-film`, `kultura-silent-film`, `kultura-low-budget-film`. `kultura-action-film` ma już ten wariant, a `kultura-disaster-movie` odwrotny.

**Pisownia z łącznikiem, bez lub łącznie.** Aplikacja nie ujednolica łączników, więc poprawny wariant daje „Prawie! Sprawdź pisownię”:
- `sport-ice-skating`: ice skating
- `sport-hang-gliding`: hang gliding
- `sport-thrill-seeker`: thrill-seeker
- `sport-semi-final`: semifinal
- `sport-table-tennis`: ping-pong
- `przyroda-heatwave`: heat wave
- `podroze-en-suite`: en-suite
- `kultura-box-office-hit`: box-office hit
- `kultura-non-fiction`: nonfiction
- `kultura-romantic-comedy`: rom-com

## Nienaturalne
- `sport-kayaking` | „a paddle with two ends” | „a paddle with a blade at each end” | Każde wiosło ma dwa końce.
- `sport-caving` | „dark, small places” | „small, dark places” | Kolejność przymiotników.
- `przyroda-storm` | „the wind broke two trees” | „the wind blew down two trees” | Kalka z polskiego.
- `podroze-double-decker` | „we sat at the top of a red double-decker bus” | „we sat on the top deck of a red double-decker bus”
- `podroze-speed-up` | „when the light is yellow” | „when the lights turn amber” | Po brytyjsku światło jest „amber”.
- `podroze-caravan` | „We pulled our caravan behind the car.” | „We towed our caravan behind the car.”
- `podroze-narrow-escape` | „the tree fell just behind our car” | „a tree fell…” | Drzewo pojawia się pierwszy raz.
- `kultura-award` | „She won an award for the best actress.” | „She won the award for best actress.”
- `kultura-canvas` | „an empty canvas” | „a blank canvas” | Stała kolokacja.

## Czasowniki nieregularne
Wszystkie 117 zestawów form jest poprawnych. Warianty -t/-ed oraz proved, lighted i forecasted są opisane dobrze. Do rozważenia:
- `nieregularne-speed`: „speeded” używa się głównie w „speed up” i o przekraczaniu prędkości. W luce „The car ___ past us” poprawne jest „sped”, więc usunąć `gapAnswers` i doprecyzować uwagę.
- `nieregularne-get`: dodać uwagę, że amerykańska III forma to „gotten”, i dopisać „get, got, gotten” do `answers`.
- `nieregularne-hang`: brak uwagi, że „wieszać kogoś” (egzekucja) to hang, hanged, hanged.
- `nieregularne-stink`: II forma bywa też „stunk”. `nieregularne-show`: III forma rzadko „showed”.
- `nieregularne-go` („They ___ home by taxi”) i `nieregularne-seek` („They ___ help from a lawyer”): bez określenia czasu pasuje też forma podstawowa. Dodać np. „last night”.

## Do rozważenia
- `sport-coach`: przy pl „trener” wiele osób wpisze „trainer”. Dodać uwagę o różnicy (trainer: trener osobisty, w boksie) albo odpowiedź.
- `sport-save`: answers „save a goal” jest wątpliwe. Broni się „a shot” albo „a penalty”.
- `sport-championship`: naturalniej „at the World Athletics Championships”.
- `przyroda-minimise-impact`: pl „zmniejszyć” odpowiada „reduce”. Lepiej „zminimalizować” albo dopisać „reduce your impact on something”.
- `podroze-connecting-flight`: „lot z przesiadką” to cała podróż. W przykładzie chodzi o „lot łączony, następny lot po przesiadce”.
- `podroze-duty-free`: o sklepie na lotnisku naturalniej „duty-free shop”. „Duty-free zone” to raczej strefa wolnego handlu.
- `podroze-underground`: londyńskie metro zwykle wielką literą, „the Underground”.
- `podroze-on-foot`: „The museum is near” → „is nearby”.
- `podroze-rescuer`: pl „np. w górach”, a przykład jest o wodzie.
- `kultura-rise-to-your-feet`: przy pl „wstać (z miejsca)” naturalna odpowiedź to „stand up”. Doprecyzować pl albo dopisać.
- `kultura-comedy`: „is so funny that I cried” → „was so funny that I cried”.
- `kultura-breaking-news`: „They stopped the film” → „They interrupted the film”.

## Powtarzające się wzorce
1. **`gap` szerszy niż hasło** (dodatkowe słowa, zaimki, was/were). To najpoważniejsze, bo dobra odpowiedź jest oceniana jako zła.
2. **Forma podana w uwadze, a nieuznawana.** Wariant amerykański raz jest w `answers` (tyre, bonnet, pavement), raz nie (theatre, harbour, watercolour, number plate, athletics).
3. **Przedimki.** „Win the match” przy „win a match”, „break the record” przy „break a record”, „the World Cup” przy „World Cup” są odrzucane, a „news” przy „the news” też. Najprościej, żeby `cardAnswers` pomijało a/an/the na początku i traktowało a/the zamiennie w środku.
4. **Łączniki.** Jedna zmiana w `norm` (łącznik = spacja) załatwi większość wariantów; pisownię łączną (semifinal, nonfiction) trzeba dopisać.
5. **Sztuczne „going to”**, żeby dostać formę podstawową: `podroze-excursion` i `podroze-cruise` („going to go on”), `kultura-come-out`, `kultura-provoke`. Poprawne, ale ciężkie.
6. **Przecinek między dwoma zdaniami** (comma splice): `sport-dive`, `przyroda-rain`, `przyroda-icy`, `przyroda-drizzle`, `podroze-pavement`. W mowie potocznej uchodzi, ale w wypracowaniu to błąd interpunkcyjny. Lepiej kropka, średnik albo „because”.
