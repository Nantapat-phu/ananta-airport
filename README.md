![The home page of Ananta Airport](docs/images/home.png)

# Ananta Airport

A web prototype for running an airport's day: flights, gates, stands, baggage and the staff behind them. It is made for three roles: Manager, Ground Staff and Ramp Staff.

**[Try the prototype](https://ananta-airport.netlify.app/)**

> **Note:** this is a prototype with sample data. There is no server, the login does not check anything, and the flights you add stay in your own browser.

Built by a team of six, from requirements and diagrams to a Figma design and this prototype.

## What works

| Feature | What you can do |
| --- | --- |
| Search flights | By origin, destination and date on Home, or by flight number on Flight details |
| Add a flight | Required fields, flight number format, duplicate numbers and arrival time are checked |
| Edit a flight | Every change needs a reason |

The other pages, such as gates, baggage and reports, show the Figma design with clickable areas, so you can walk through the whole system.

| Flight details | Edit a flight |
| --- | --- |
| ![The flight list and one flight](docs/images/flights.png) | ![The edit form for TG102](docs/images/edit-flight.png) |

| Boarding gates (design) | Baggage tracking (design) |
| --- | --- |
| ![The boarding gates page](docs/images/gates.png) | ![The baggage tracking page](docs/images/baggage.png) |

## How it was planned

![Use cases for the three roles](docs/images/use-cases.png)

- [Requirements](docs/requirements.md): 67 functional and 12 non-functional
- [Test cases](docs/test-cases.md): search, add and update flights

## Run it

It is plain HTML, CSS and JavaScript, with nothing to install. You need Python 3 for the small local server, or any other static server.

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. Add `?reset` to the address to go back to the sample flights.

## Files

| File | What it holds |
| --- | --- |
| `app.js` | The working pages: home, flight details, add and edit |
| `data.js` | Sample flights, saved in the browser |
| `frames.js` | Which design page opens where, and its clickable areas |
| `frames/` | The design pages exported from Figma |
| `assets/` | Icons, logo and pictures |
