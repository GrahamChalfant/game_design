# Game Design

Games that run in the browser. Each game lives in its own folder with everything it needs,
including its own README explaining how to run and change it.

| Folder | Game |
| --- | --- |
| [`survival/`](survival/) | **Northern Survival**: a top-down 3D survival game (Three.js). Chop wood, build fires, trap and cook food, and see how long you can last through the days and nights. |
| [`sql-daily/`](sql-daily/) | **SQL: The Sequel**: a daily SQL puzzle game. Three timed, movie-themed SQL questions a day. |
| [`daily-sql-challenge/`](daily-sql-challenge/) | **SQL: The Sequel (Daily SQL Challenge)**: a daily SQL game in a pixel movie theater. One film a day, three timed questions, and faster answers earn more box office. |

## Other projects

| Folder | Project |
| --- | --- |
| [`habit-tracker/`](habit-tracker/) | **Habits**: an iPhone/Android habit tracker (Expo / React Native). Pick days and a time for each habit, get a reminder, check it off. See its [README](habit-tracker/README.md) to run it on your phone. |
| [`blake-booking/`](blake-booking/) | **Blake Chalfant booking page**: a "Book a Session" page for blakechalfant.com (Squarespace) plus a setup guide for Cal.com scheduling with approval, recurring sessions and set hours. |

## Playing a game

Each game runs from its own folder with a small local web server. For example:

```bash
cd survival
python3 -m http.server 8000
```

Then open http://localhost:8000. Press **Ctrl+C** in the terminal to stop the server.
The README in each folder has the details: [survival](survival/README.md), [sql-daily](sql-daily/README.md).

## Adding a new game

Create a new folder at the top level of the repo, give it its own `index.html` and `README.md`,
and add a row to the table above.
