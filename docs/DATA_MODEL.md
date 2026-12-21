# Local data version 2

MandarinTW.profile key 1 contains settings, favorites, personal entries and notes. MandarinTW.history uses incrementing keys with day and kind indexes. V1 migration moves embedded events into history. Each event has a local calendar day, millisecond timestamp, kind, subject ID and numeric value. Built-in word IDs use w- plus the headword. Personal entries use u- plus a UUID. Lesson IDs are zero-based positions. Keep lesson order stable.

A review event stores Again 0, Hard 1, Good 2 or Easy 3. Starting from zero days, Again schedules ten minutes, Hard max(1, 1.25 × previous days), Good max(2, 2 × previous), Easy max(4, 3 × previous). Replay derives last, due, repetitions, incorrect count and difficulty starting at five, adjusted by +2, +1, −1 or −2 and clamped to 1–10. Difficulty is descriptive. A lapse enters relearn, intervals of at least 14 days are long, others learning. This heuristic is deterministic and has no calibrated retention estimate.

Recall counts Hard or higher, listening and grammar count correct submissions. Reading counts advancing past the initial dialogue. Engineering counts technical lesson completion events. Speaking counts saved recording attempts. Time counts five-second visible study ticks while recently active. Streak can end yesterday if today has not started. Activity does not measure fluency.

Backup envelope is {version:2,data:{settings,events,mine,notes,fav}}. Use the app to restore a trusted export. A future sync adapter should add global event UUIDs, profile revisions, deletion markers and conflict handling before merging device streams.

