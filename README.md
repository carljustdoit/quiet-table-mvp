# Quiet Table Seattle MVP

Quiet Table is a lightweight frontend prototype for a Seattle-first app that helps people find a low-pressure meal companion on short notice.

## Product idea

This concept is intentionally not a dating app and not a networking app.

The core use case is:
- It is late in the day.
- You do not want to eat alone.
- You also do not want a socially demanding hangout.
- You want to find someone nearby who is open to a calm meal with clear boundaries.

## What this prototype includes

- Seattle-specific sample meal plans
- Personal preference form for energy, conversation level, interests, and off-limit topics
- Match scoring based on vibe alignment
- Filters for timing, quiet plans, undecided venue, and neighborhood zones
- Create-plan flow for posting a new same-day meal invitation
- Local storage persistence so created plans and profile preferences remain in the browser

## Open locally

You can open the prototype directly:

1. Open [index.html](/Users/carl.liu/Documents/Playground/quiet-table-mvp/index.html)

Or serve it locally:

```bash
cd /Users/carl.liu/Documents/Playground/quiet-table-mvp
python3 -m http.server 4173
```

Then visit `http://127.0.0.1:4173`.

## Suggested next product steps

- Add authentication and lightweight trust signals
- Add real-time posting and joining with Supabase or Firebase
- Add safety controls, reporting, and public-place guidance
- Add map and transit-aware neighborhood selection
- Add invite expiry so stale same-day plans disappear automatically

## WeChat Mini Program Prototype

A Mini Program scaffold now lives in:

- [wechat-miniprogram/app.json](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/app.json)

Main files:

- [wechat-miniprogram/pages/index/index.wxml](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/pages/index/index.wxml)
- [wechat-miniprogram/pages/index/index.js](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/pages/index/index.js)
- [wechat-miniprogram/pages/create/create.wxml](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/pages/create/create.wxml)
- [wechat-miniprogram/pages/mine/mine.wxml](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/pages/mine/mine.wxml)
- [wechat-miniprogram/utils/auth.js](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/utils/auth.js)
- [wechat-miniprogram/utils/plans.js](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/utils/plans.js)
- [wechat-miniprogram/utils/profile.js](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/utils/profile.js)
- [wechat-miniprogram/utils/runtime.js](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/utils/runtime.js)

To open it in WeChat DevTools:

1. Open WeChat DevTools.
2. Import `/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram`.
3. Use the test `appid` for local preview first, then replace `touristappid` in `project.config.json` with your real Mini Program `appid`.

What this Mini Program prototype includes:

- TabBar navigation for `找人 / 发起 / 我的`
- Home screen for quickly finding a meal companion
- Four-step lightweight matching flow
- Match and fallback result states
- Request-to-join and host approval demo logic
- Separate create-plan page
- Local profile page for nickname, avatar, and default preferences
- `wx.login` scaffolding with local auth state storage
- Runtime config for toggling cloud development and env ID
- Local storage persistence inside the Mini Program runtime

To wire it to a real Mini Program backend next:

1. Replace `touristappid` in [wechat-miniprogram/project.config.json](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/project.config.json).
2. Set your cloud env in [wechat-miniprogram/utils/runtime.js](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/utils/runtime.js).
3. Exchange the `wx.login` code from [wechat-miniprogram/utils/auth.js](/Users/carl.liu/Documents/Playground/quiet-table-mvp/wechat-miniprogram/utils/auth.js) in your backend or cloud function.
4. Move plans, requests, and profile data from local storage to cloud database collections.

## iOS Prototype

A native SwiftUI prototype now lives in:

- [ios/QuietTable/QuietTable.xcodeproj](/Users/carl.liu/Documents/Playground/quiet-table-mvp/ios/QuietTable/QuietTable.xcodeproj)

Open it with Xcode:

```bash
open /Users/carl.liu/Documents/Playground/quiet-table-mvp/ios/QuietTable/QuietTable.xcodeproj
```

What this iOS prototype includes:

- `找人 / 发起 / 我的` tab structure
- First screen focused on finding someone to eat with
- Four-question matching flow for meal, location, group size, and vibe
- Exact matches and fallback meals outside the filter
- Request-to-join state
- Host approval and decline controls
- Create-meal flow
- Local profile defaults
- Local `UserDefaults` persistence
