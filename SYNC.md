# Sync, backup and what they cannot do

Written for whoever changes `js/store.js` or `js/web.js`. Checks: `node tools/check-sync.js`.

## Where things are kept

| Place | What |
| --- | --- |
| `localStorage` `ortho-anatomy-v1` | All records, one JSON object: `{"note-femur":{"kind":"note","text":"…","at":1767000000000}, …}`. `at` is the time of the last change. A deleted record stays as `{"gone":true,"at":…}`. Kinds: `srs`, `entry`, `note`, `chk`, `set`, `plate`, `quiz` |
| `localStorage` `ortho-anatomy-cloud` | Repository, **token**, time of the last sync, `up` (pictures known to be on GitHub), `del` (pictures still to be deleted there) |
| `localStorage` `ortho-anatomy-seen` | `at`: which version of each record this device last had in common with GitHub. `sent`: versions in a save that has not been answered |
| `localStorage` `ortho-anatomy-conflicts` | GitHub's version of every record that waits for a choice |
| `localStorage` `ortho-anatomy-v1-damaged` | Saved data that could not be read, set aside until a copy is restored |
| Cache `orthoanatomy-plates` | Plate pictures |
| Cache `osteon-copies` | The last 10 copies of all records, without pictures |
| IndexedDB `ortho-books` | PDF books. They never leave the device |

In the private repository: `ortho-anatomy-sync.json` (the same JSON object as `ortho-anatomy-v1`) and `ortho-anatomy-img/<id>.jpg`. The format did not change in 9.0.

## Connecting

The owner types a repository and a fine-grained token. The app checks that the repository can be read and is private, makes a copy of what is on the device, then syncs. Tokens of the old type (`ghp_`) are refused for new connections and give a warning on existing ones. The token goes only to `api.github.com`, in the `Authorization` header.

## One sync

1. Ask GitHub if the repository is still private. If not, stop.
2. Read the file's version number (sha), then exactly that version.
3. Compare each record here, on GitHub, and as last seen in common.
4. Take in what changed there. Send what changed here, together with every record this version of the app does not know.
5. The save names the sha from step 2. If another device saved meanwhile, GitHub refuses it (409) and the app starts again at step 1.
6. Send new plate pictures, fetch missing ones, delete those of deleted plates.

It runs when the app opens or comes back to the front, 15 seconds after a change, when it goes to the background, when the connection returns, and on "Sync now".

## When both sides changed

| Record | What happens |
| --- | --- |
| Notes | Joined if one text contains the other. Otherwise you choose: this one, the other one, or both |
| MRI notes | Ticks and notes of different steps are joined. The same step written differently: you choose |
| Entries, plates | You choose |
| Deleted here, changed there (for the kinds above) | You choose |
| Card progress, settings, checkmarks, quizzes | The newest wins. Answers per day are counted per device, so they never collide |

Until you choose, this device keeps its version and GitHub keeps the other. Nothing is sent for that record. "Newest" uses the clocks of the devices, so a wrong clock can decide wrongly for the last row.

## When it fails

Everything is saved on the device first, so a failed sync loses nothing.

| Cause | What happens |
| --- | --- |
| No connection, GitHub down, too many requests | Tried again after 1, 2, 4 … up to 15 minutes, and when the connection returns |
| Wrong or expired token, no access, repository public | Stops until you press "Sync now" or put in a new token |
| The answer to a save is lost | The next sync recognises its own save |
| The file on GitHub is damaged | Nothing is changed on either side. On GitHub, open the file's history and put back an earlier version, or delete the file: the next sync writes a new one |
| The data on the device is damaged | It is set aside, a message appears, and a copy or the next sync brings it back |

Each sync is a commit, so GitHub keeps every earlier version. One saved as a file can be restored under Settings, Backup.

## Backup

"Save backup file" writes `{app, format, made, sum, records, pictures}`. `sum` is a SHA-256 of records and pictures. A restore first reads the file, refuses it if it is cut off, edited or from a newer format, leaves out records it cannot read, and shows the counts. Then you choose:

- **Add what is missing or newer** never replaces something newer.
- **Go back to this backup** returns every item in it to that version, also deleted ones, and keeps items made since.

A copy is made before either, and once a day. Going back to a copy is exact: it also removes what was added since. The checksum finds damage. It does not prove who made the file.

## The token is not safe in the browser

Browser storage is not encrypted, and no web app without its own server can change that. A password on the token or an encryption key kept by the browser would not help against code running in the app, which could use the key as well.

Who could read it:

- anyone who can use the unlocked device or its browser profile
- any other page on `paul-muaddib-atreides1811.github.io`. All apps there share one storage, so **OrthoLens and Osteon can read each other's tokens**
- code smuggled into the app

What is done about it:

- **Least privilege.** One private repository only for Osteon, one token for that repository only, Contents: Read and write, with an end date. A stolen token then opens these notes and nothing else
- **A content policy**, sent by `sw.js`: only the app's own files run, and it can connect only to itself and `api.github.com`. It is not active on the very first visit, or after a reload that skips the service worker. Code that did run could still send data to GitHub itself
- Error messages are written by the app. Text from GitHub or the browser is never shown, and nothing is logged
- "Stop syncing here" erases the token from the device. It stays valid until it is deleted on GitHub, under Settings, Developer settings

A separate web address for each app would keep them apart. That needs a second GitHub account or organisation, or an own domain.

## Known limits

- A device still on 8.1 or older replaces older changes without asking, until it updates.
- Copies on the device are gone when the browser's data is erased. Only a backup file or GitHub survives that.
- Browser storage holds about 5 MB of records. If it is full, a message appears on every screen.
