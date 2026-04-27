# Quiet Table iOS

Native SwiftUI prototype for Quiet Table.

## Open

Open this project in Xcode:

```bash
open /Users/carl.liu/Documents/Playground/quiet-table-mvp/ios/QuietTable/QuietTable.xcodeproj
```

Then select the `QuietTable` scheme and run it on an iPhone simulator.

## What is included

- `找人` tab with the same four-question flow: meal, location, group size, and vibe
- Exact match and fallback results
- Request-to-join state
- Host approval and decline controls
- `发起` tab for creating a meal
- `我的` tab for profile defaults, hosted meals, and requested meals
- Local `UserDefaults` persistence for the prototype

## Main files

- [QuietTable/QuietTableApp.swift](/Users/carl.liu/Documents/Playground/quiet-table-mvp/ios/QuietTable/QuietTable/QuietTableApp.swift)
- [QuietTable/ContentView.swift](/Users/carl.liu/Documents/Playground/quiet-table-mvp/ios/QuietTable/QuietTable/ContentView.swift)
- [QuietTable/Models.swift](/Users/carl.liu/Documents/Playground/quiet-table-mvp/ios/QuietTable/QuietTable/Models.swift)
- [QuietTable/MealStore.swift](/Users/carl.liu/Documents/Playground/quiet-table-mvp/ios/QuietTable/QuietTable/MealStore.swift)

## Next steps

- Add Sign in with Apple
- Move local data to Supabase, Firebase, or your own backend
- Add push notifications for join requests
- Add safety/reporting and expired-meal cleanup
