# SkyCast Weather App

A weather app built with React and Vite. Search for a place to see its weather, its local time and its sky, with a 3D Earth, the Sun and the Moon.

## Features

**Weather**
- Current temperature, "feels like" and conditions
- 7-day forecast, cloud cover, humidity, wind and precipitation
- Animated background for clear, cloudy, rain, snow, fog and thunderstorm
- Refreshes every 10 minutes

**Location and search**
- Uses your device location, or Bhubaneswar if location is blocked
- Suggestions after 3 letters, with matching letters in bold
- Arrow keys, Enter and Esc support
- Remembers your last 5 places
- Shows the current time and time zone of the chosen place

**Sun, Moon and Earth**
- Sunrise, sunset, day length, moonrise, moonset and moon phase
- 3D globe with day, night and city lights, turned to your place
- Sun and Moon around the globe (faded when below the horizon)
- **Play 1 day** and **Play 1 month** keep the Sun fixed while the Earth and Moon move

Sizes and distances in the globe scene are not to scale.

**Live sky**
- Sun and Moon appear only when above the horizon
- Shows the place's clouds, rain, snow or fog
- Aurora when the NOAA forecast gives at least a 10% chance nearby and the sky is dark
- **Preview aurora** button to see the effect (not live data)

**Rashifal and calendar**
- Daily horoscope for the 12 Rashis
- Monthly calendar and upcoming public holidays by country

## Getting started

You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the address shown in the terminal (usually http://localhost:5173). No API keys are needed.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Check the code with ESLint |

## Project structure

```
public/                 Images and Earth textures
src/
  App.jsx               Selected place and weather loading
  SunTimes.jsx          Sun and Moon details, globe and sky view
  Components/
    MyNavbar.jsx        Top bar
    SearchBox.jsx       Search with suggestions
    MainCard.jsx        Page layout and weather cards
    LocalClock.jsx      Time at the chosen place
    Globe.jsx           3D Earth (WebGL)
    SkyView.jsx         Live sky and aurora
    MoonDisc.jsx        Moon phase drawing
    WeatherEffects.jsx  Animated background
    Particles.jsx       Rain, snow and stars
    Horoscope.jsx       Daily Rashifal
    HolidayCalendar.jsx Calendar and holidays
  utils/                API calls and calculations
```

## Data sources and credits

| Used for | Source |
|---|---|
| Weather and city search | [Open-Meteo](https://open-meteo.com/) (free for non-commercial use) |
| Aurora forecast | [NOAA Space Weather Prediction Center](https://www.swpc.noaa.gov/) |
| Sun and Moon calculations | [SunCalc](https://github.com/mourner/suncalc) 2.x |
| Horoscope text | [FreeHoroscopeAPI](https://freehoroscopeapi.com/) |
| Holidays | [date-holidays](https://github.com/commenthol/date-holidays) (data: CC BY-SA 3.0) |
| Indian holidays for 2027 | [HR Tailor list](https://hrtailor.com/holiday-list-2027-private-companies-india/), plus Ganesh Chaturthi |
| Earth textures | NASA-based images from [three-globe](https://github.com/vasturiano/three-globe) |

## Limitations

- The horoscope is matched by sign name (for example, Mesha = Aries). It is not a Vedic Moon-sign reading, and it is for fun only.
- The extra Indian festivals are listed for 2027 only. Some dates can change with the sighting of the Moon, and state holidays may differ.
- An aurora forecast does not guarantee that you will see one.
- The globe needs a browser with WebGL.