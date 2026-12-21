# # U06 | Hinner jag?

## Om appen
Hinner jag är en app som hjälper användaren att se om den hinner med sina avgångar inom SLs kollektivtrafik. Användaren söker efter en hållplats, sparar den så att den lagras på webbläsarens lagring och anger sin gångtid. Appen hämtar därefter riktiga avgångar från SLs API och räknar ut om användaren hinner med avgången, missar den, eller om hen behöver skynda sig. Appen visar också om avgången är i tid, försenad, eller inställd. Hållplatserna sparas som sagt i localstorage så att dem finns kvar när sidan laddas om eller stängs ner. Den är byggd med TypeScript, HTML, CSS, utan ramverk.  

**Publicerad version:** [Hinner jag?](https://yoneshussain-hinnerjag.netlify.app/)

## Plan
Min första plan var att undersöka SLs API och förstå den och vilken typ av data som kommer tillbaka. Efter det skulle jag skapa appens typer, och sedan validera alla data som kommer in med hjälp av typerna. 

Jag delade upp arbetet i dessa steg:
- Först så skulle jag undersöka API och skapa appens typer
- Sedan hämta och validera appens data från APIn
- Skapa hållplatssökningen, gångtids hanteringen och sparandet i localStorage
- Visa avgångarna för den valda hållplatsen och beräkna om användaren hinner
- Testa applikationen, felsöka och sedan publicera den

Under alla dessa steg så stötte jag på flera problem, och det fick mig att ändra några saker. Jag använde en sparad .json fil med alla hållplatser för att söka igenom hållplatserna och koppla den valda hållplatsen med APIn istället för att söka hållplatser direkt genom SLs API. Jag la även till att man kunde ta bort en sparad hållplats med en knapp, vilket var ej planerat. Mer tid lades ner på felhantering och att se till att alla situationer hanterades korrekt, och det blev mer tid än förväntat. 

## Typerna i min app

### Datans väg
Först när användaren väljer en sparad hållplats hämtas avgångarna från SLs API genom funktionen `fetchDepartures()` inuti `api.ts`. Den funktionen använder `fetchJson()` för att hämta datan ordentligt och kontrollera att det går utan problem, och hämtar den som unknown eftersom att TS inte kan kontrollera datan direkt eller hantera vad APIn skickar tillbaka. Den datan skickas till `parseDepartures()` som ligger i `parse.ts` och där valideras varje avgång, och appen hoppar över ogiltiga avgångar som t.ex har fel ID eller namn. Efter valideringen är klar skickas ett `ParsedResult<Departure>` som har giltiga avgångar innuti och hur många avgångar som blev skippade. Data som kommer in för typerna `scheduledTime` och `expectedTime` kommer in som strängar först och sedan omvandlas till timestamps med `Date.now()` för att räkna tiden enklare. Sen så används `calculateCatchResults()` som ligger i `departures.ts` för att räkna om användaren hinner med varje avgång vilket retunerar en array av typen `DepartureWithCatch` och det resultatet sparas i state och skickas till `renderDepartures()` i `render.ts` för att renderas på sidan. 

### De sju delarna

### 1 - Egna typer
Jag använde egna typer som `Site`, `SavedSite`och `Departure` för att beskriva all information som användes. Det gör att TypeScript kan kontrollera vilka egenskaper som objektet (avgången) ska innehålla. Jag valde `type` för att jag jobbade mycket med union types och intersection types. 

### 2 - Discriminated unions 
Jag använder discriminated unions för att beskriva olika avgångsstatusar genom typen `DepartureStatus` och där har `kind` kontroll över vad för typ av status avgången har. I `parseDepartureStatus()` så översätter jag typerna från SLs API till mina egna och funktionen `getDepartureStatusLabel()` för så att de blir enklare att läsa och hanterar varje status. Jag använder `assertNever()` för att TypeScript ska kunna upptäcka om jag lägger till en ny variant utan att hantera den.

### 3 - Type guards
Jag använder egna type guards för att kontrollera datan som kommer in som `unknown`. Till exempel så har jag `isRecord()` som kontrollerar att ett värde är ett objekt och inte null eller en array. Jag använder också `isValidWalkingMinutes()` för att kontrollera att gångtiden är ett helt nummer mellan 0 och 120 minuter. När en type guard returnerar `true` kan TS begränsa typen, vilket gör det enklare att jobba.

### 4 - Import type
Jag använder `import type` när jag importerar typer från `types.ts` till andra filer. T.ex så importerar jag `SavedSite` och `Site` i `sites.ts` och där används typerna för att beskriva funktionernas parametrar.

### 5 - Intersection types
Jag använder också intersection types för att kombinera flera typer till en ny typ. Till exempel så kombinerar `SavedSite` typen `Site` med `WalkingPreferences` så att en sparad hållplats innehåller hållplatsens information och användarens gångtid. Jag använder också en intersection i `DepartureWithCatch` för att slå ihop en avgång med själva resultatet av beräkningen.

### 6 - Generics
En bra sak är också att hag använder en generisk funktion som heter `parseItems<T>()` för att validera själva listorna  med olika typer av data som kommer. Funktionen tar emot en array med okänd data (raw) och en parser som bestämmer hur varje objekt ska valideras. Samma funktion återanvänds för hållplatser, avgångar och sparade hållplatser.

### 7 - Utility types
Jag använder också utility types som `Pick`, `Readonly` och `Record` i appen. `Pick` används i typen `DepartureTiming` för att bara ta med `expectedTime` och `status` för att det är de egenskaper som behövs för att beräkna om användaren hinner med avgången. `Readonly` förhindrar att  egenskaperna ändras. Jag använder också `Record` för knappens olika statusar, så att TS kontrollerar att varje tillstånd har en  text.

## tsconfig.json

### strict
Strict aktiverar striktare typkontroller i TS. Det hjälper mig bland annat att checka när ett värde kan vara null eller undefined och när jag försöker använda en typ på fel sätt. Utan inställningen skulle vissa fel passera typkontrollen och upptäckas bara när appen körs.

### noUnusedLocals
Denna gör att TS säger fel när jag använder lokala variabler eller importerar värden som inte används. Det hjälper att hålla koden ren och ta bort onödig kod. Utan den skulle oanvända variabler och importer ligga kvar i  utan att TS säger till.

### noEmit
NoEmit gör att TS kontrollerar koden utan att själv skapa Javascript filer. I projektet använde jag Vite för att bygga appen, medan TS ansvarar för typkontrollen. Utan den skulle TS  generera JS filer när jag kör kompilatorn, vilket inte behövs i mitt projekt.

## Reflektion

### En bugg som TS hittade åt mig
När jag skulle skapa funktionen för att visa avgångar från sparade hållplatser skulle jag lägga till en callback i `renderSavedSites()`. TS visade att tidigare anropen till funktionen inte hade rätt antal argument. Jag behövde uppdatera anropen både när sidan laddas och när en hållplats sparas. Då förstog jag hur TS kan upptäcka problem på flera ställen i koden när en funktion ändras.

### En bugg som jag upptäckte med DevTools
När jag skulle skapa borttagningen av en sparad hållplats uppstog ett problem där avgångarna för den borttagna hållplatsen fortfarande kunde visas på sidan. Jag undersökte informationen i state med `console.log()` och kontrollerade vad som visades på sidan och förstog att det inte räckte att ta bort hållplatsen från listan. Jag behövde också nollställa `activeSavedSite` och `departures` om användaren tog bort den aktiva hållplatsen. Efter det kunde state och det som visades på sidan hållas synkroniserade.

### Vad jag skulle göra annorlunda nästa gång
Nästa gång skulle jag planera appens struktur och state mer tydligare innan jag börjar skapa funktionerna. I projektets gång märkte jag att vissa funktioner krävde ändringar på flera ställen i koden. Jag skulle också testa fel data, nätverksfel och olika situationer tidigare under utvecklingen. Det skulle göra arbetet mer effektivt och hjälpa mig att upptäcka problem tidigare.