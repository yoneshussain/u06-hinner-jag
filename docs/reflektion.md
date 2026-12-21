# # U06 | Hinner jag?

## Plan
I denna app så ska användaren kunna kolla om man hinner med sin avgång. Det skapar vi genom att kolla realtime data från SLs API. Men först så ska vi modellera och validera datan genom att först ta in datan man söker på genom input fältet och vidare till APIn, sedan validera den datan för att se om den är korrekt samt att alla typer och villkor stämmer. Om allting lyckas så skickas datan vidare för att skapa alla HTML element och visa upp dom i lista, samtidigt så räknas tiden man har på sig och om man kommer att hinna. Om testningen av alla system funkar så publiceras hemsidan.

Vi använder assertNever för att se till att ingen typ som är tillagd blir utesluten från departure status checkarna. Skillnaden mellan void och never är att void i en funktion retunerar inget och funktionen fyller bara en funktion, medan never faktiskt inte retunerar giltig data och endast data som är ogiltig. Vi använder assertNever eftersom den checkar alltid ifall en never retuneras och inte behandlas.

### 