# Office Manager

Willkommen zu der Office Manager App!

- Backend: Kotlin mit Spring Boot
- Frontend: React/Vite 

## Projektstruktur

- `backend/`: Kotlin/Spring Boot Backend
- `frontend/`: React/Vite Frontend
- `compose.yaml`: Docker-Setup für Backend, Frontend und Datenbank
- `env.example`: Beispielwerte für die benötigten Umgebungsvariablen
- `LICENSE`: GPLv3-Lizenz
- `README.md`: Projektbeschreibung und Nutzungsinformationen
- `deployment/`: Deployment-Skripte und Betriebsdokumentation
- `docs/`: Architektur-, Design- und Dokumentationsmaterial
- `internal/`: Interne Projektunterlagen und Notizen

## Wichtige Features

- **Raumverwaltung**: Meetingräume und Arbeitsplätze können zentral verwaltet und gebucht werden.
- **Mittagessen**: Nutzer können für Restaurants abstimmen und Bestellungen für das Mittagessen ermitteln.
- **Parkplatzverwaltung**: Parkplatzbuchungen und -übersichten werden übersichtlich verwaltet.
- **Pflanzenpflege**: Pflanzenpflege und Verantwortlichkeiten werden dokumentiert und nachverfolgt.
- **Benutzerprofile & Rollen**: Authentifizierung, Profilverwaltung und rollenbasierte Zugriffssteuerung sind integriert.
- **Konfiguration & Einstellungen**: Admins können zentrale Systemeinstellungen und Benachrichtigungen anpassen.
- **Meldungen & Benachrichtigungen**: Systemmeldungen können angelegt und angezeigt werden und können von Verantwortlichen oder Mitarbeiter übernommen und abgeschlossen werden.
- **Mattermost Nachrichten**: Wenn aktiviert werden für wichtige Ereignisse Mattermost direkt und Kanal Benachrichtigungen verschickt.

## Voraussetzungen

Ein lokales Setup setzt folgende Tools voraus:

- Docker & Docker Compose
- Node.js (für die manuelle Frontend-Entwicklung)
- npm
- Java 21 (für das Backend, falls nicht über Docker gestartet)
- Git

## Installation & Ausführung

### 0. Anlegen von .env 

Im Topverzeichnis und im ./frontend müssen jeweils die .envs nach den Vorlagen (.env.example) erstellt werden.

### 1. Mit Docker starten

Das einfachste Setup startet die gesamte Anwendung mit Docker Compose:

```bash
docker compose -f compose.yaml up --build
```

Das startet:

- `office_manager_backend` auf Port `8080`
- `office_manager_frontend` auf Port `3000`
- PostgreSQL-Datenbank auf Port `5432`

Wenn alles läuft, ist das Frontend unter `http://localhost:3000` erreichbar.

### 2. Backend separat starten

Im `backend/`-Verzeichnis befindet sich ein Gradle-basiertes Spring Boot Projekt.

```bash
cd backend
./gradlew.bat bootRun
```

Alternativ bauen und starten:

```bash
cd backend
./gradlew.bat build
java -jar build/libs/office_manager-0.0.1.jar
```

### 3. Frontend separat starten

Im `frontend/`-Ordner:

```bash
cd frontend
npm install
npm run dev
```

Dann ist das Frontend meist unter `http://localhost:5173` erreichbar.

## Backend

Der Backend-Ordner enthält ein Spring Boot Projekt mit folgenden Eigenschaften:

- Kotlin 1.9
- Spring Boot 3.5
- Spring Data JPA
- Spring Security / OAuth2 Client
- PostgreSQL als Datenbank
- OpenAPI/Swagger über `springdoc-openapi`

## Frontend

Das Frontend basiert auf:

- React 19
- Vite
- TypeScript
- Ant Design
- i18next für Mehrsprachigkeit
- React Router

Wichtige Skripte im `frontend`:

- `npm run dev` – Entwicklungsmodus
- `npm run build` – Produktion bauen
- `npm run lint` – ESLint prüfen
- `npm run preview` – gebaute Produktion lokal anzeigen

## Docker

Docker Compose startet drei Services:

- `backend_om` – Backend-Service
- `frontend_om` – Frontend-Service
- `db` – PostgreSQL-Datenbank

Ports:

- Backend: `8080`
- Frontend: `3000`
- Datenbank: `5432`

Das Projekt kann mit einem Nginx-Proxy betrieben werden, der sichere HTTPS-Verbindungen bereitstellt und das Frontend/Backend als Reverse Proxy absichert.

## Weiterführende Dokumentation

Im Projekt gibt es zusätzliche Dokumentation unter:

- `docs/`
- `internal/`
- `deployment/`

Weitere Entwickler-Dokumentation unter [hier](https://gitlab.com/kard3n/officemanager/-/blob/main/docs/how-to/Development-Guidelines.md?ref_type=heads).

## Lizenz

Dieses Projekt steht unter der **GNU General Public License Version 3 (GPLv3)**.
Das bedeutet, dass der Quellcode frei verwendet, verändert und weiterverbreitet werden darf, sofern die Bedingungen der GPLv3 eingehalten werden.
