# Screens

## Route conventions

- **Syntax**: Next.js App Router style — dynamic segments are `[paramName]`.
- **No trailing slashes** on any route.
- **Semantic param names** — never a bare `id`, always `spaceId`, `personId`,
  `transactionId`, `accountId`, `categoryId` — so nested routes stay
  unambiguous (e.g. a transaction route nested under a space has both a
  `spaceId` and a `transactionId`).
- **(modal)** next to a route below means it renders as an overlay on top of
  its parent list route, not a standalone page.

## Route map

| Route | Type | Notes |
|---|---|---|
| `/login` | page | |
| `/register` | page | |
| `/spaces` | page | overview of all spaces |
| `/spaces/new` | modal | create space |
| `/spaces/[spaceId]` | page | space overview; topbar nav below |
| `/spaces/[spaceId]/transactions` | page | |
| `/spaces/[spaceId]/transactions/new` | modal | |
| `/spaces/[spaceId]/transactions/[transactionId]` | modal | detail / edit |
| `/spaces/[spaceId]/balances` | page | |
| `/spaces/[spaceId]/members` | page | persons + users + pending invites (owner) |
| `/persons` | page | overview of all persons |
| `/invites` | page | invites addressed to you, across all spaces |
| `/persons/[personId]` | page | person overview; topbar nav below |
| `/persons/[personId]/transactions` | page | |
| `/persons/[personId]/balances` | page | |
| `/persons/[personId]/accounts` | page | |
| `/persons/[personId]/accounts/new` | modal | create account for this person |

---

## `/login`

## `/register`

## `/spaces`

Overview of all spaces the user is a member of.

Quick action: **New space** → `/spaces/new` (modal).

## `/spaces/new` (modal)

Create-space form: `name`, `description?`. Creator becomes owner.

## `/spaces/[spaceId]`

> All `/spaces/[spaceId]/*` routes share a topbar: space name on top, a
> second-row nav between **Overview / Transactions / Balances / Members**.

Overview of the selected space.

- `(transactions: 12)` `(members: 3)`
- Quick actions: `(add transaction)`
- Persons: `(Alice)` `(Bart)` `(Carl)` ...
- Recent transactions: transaction cards

## `/spaces/[spaceId]/transactions`

Transaction list (transaction cards). Selecting a card opens
`/spaces/[spaceId]/transactions/[transactionId]`.

## `/spaces/[spaceId]/transactions/[transactionId]` (modal)

Detail view of a transaction.

- Top right: exit button, edit button (switches this same modal into edit
  mode).

## `/spaces/[spaceId]/transactions/new` (modal)

Selectbar on top switching between **expense / income / transfer**. Bottom
button: **Add transaction**.

**Expense**
- title
- amount | date
- paid by | account
- expandable — *split with others*: list of persons (select person | account
  | amount), button: add person
- expandable — *description & category*: categories, description

**Income**
- title
- amount | date
- received by | account
- expandable — *description & category*: categories, description

**Transfer**
- title
- amount | date
- From: sender | account
- To: recipient | account
- checkbox — *"Settles a debt"*: counts toward who-owes-whom balances, like a
  repayment. Leave unchecked for a plain transfer or gift that shouldn't
  affect balances.
- expandable — *description & category*: categories, description

> Maps onto `POST /accounts/{from_account_id}/transfers` — "From" is the
> account the request is made against, "To" is `to_account_id`, "Settles a
> debt" is `affects_balance`.

## `/spaces/[spaceId]/balances`

List of persons and their balances (this space only).

## `/spaces/[spaceId]/members`

**Persons**
- search or add a person
- person cards
- "add a person" covers both cases in one step: pick an existing person to
  link, or create a new one and link it in the same action (a bare new
  `Person` is invisible via the API until linked to a space, so the UI never
  exposes an unlinked state)

**Users**
- invite-by-ID input (numeric `user_id`) + invite button — owner only
- user cards
- pending invite rows (dashed border, "Invited user #N — pending" + revoke
  button) — owner only, sent users don't become members until they accept

## `/invites`

List of invites addressed to you (`SpaceInviteDetailOut`: space name, who
invited you, when). Each row: accept / decline. Accepting creates the
membership and the space then appears under `/spaces`; declining just removes
the invite. Sidebar/mobile-nav "Invites" entry carries a badge with the
pending count.

## `/persons`

Overview of all persons.

## `/persons/[personId]`

> Same topbar pattern as spaces, but nav is **Overview / Transactions /
> Balances / Accounts**.

- `(net balance: 100,00€)` `(transactions: 7)`
- Accounts: `(DKB)` `(Comdirect)` ...
- Recent transactions: transaction cards

## `/persons/[personId]/transactions`

List of transactions. Clicking a card navigates to that transaction's detail
view in its space (`/spaces/[spaceId]/transactions/[transactionId]`).

## `/persons/[personId]/balances`

Net balance, and a list of who this person is owed by / owes.

## `/persons/[personId]/accounts`

List of the person's accounts (bank account, cash, etc.). Quick action: **add
account** → `/persons/[personId]/accounts/new` (modal).

## `/persons/[personId]/accounts/new` (modal)

Create-account form: `name`. Linked to this person.

---

# Components

## Transaction card

Used in: space overview (recent), `/spaces/[spaceId]/transactions`, person
overview (recent), `/persons/[personId]/transactions`. Backed by
`TransactionDetailOut` everywhere now (contributions + categories included on
every list endpoint), so the card is identical regardless of which screen
renders it.

```
[avatars]  Title                              -12,50 €
           [Category pill]  ·  24 Jul          ⇄ split (+2)
```

- **Amount**: `abs(sum(contributions[].real_amount))`. Not a raw field —
  derived, since a split expense has one payer leg and N zero/offsetting
  legs.
- **Sign / color**: negative sum → red, "−" prefix (expense); positive sum →
  green, "+" prefix (income).
- **Transfer override**: if `linked_transaction_id` is set, this leg is one
  side of a transfer — render it neutral (no red/green, a `⇄` icon instead of
  the amount sign) rather than as an expense/income, even though its
  underlying `type` is technically one of the two.
- **Payer/receiver avatar**: the contribution(s) with nonzero `real_amount` —
  usually one. Shown as the primary (leftmost, largest) avatar.
- **Split indicator**: shown only when `contributions.length > 1`. Small
  stack of overlapping initials-avatars, one per `contribution.person_name`,
  max 3 visible + `+N` overflow.
- **Category pill**: first entry in `categories[]`, name as a small colored
  tag; `+N` appended if more than one category is linked.
- **Date**: `date`, not `created_at`.
- Tapping the card opens `/spaces/[spaceId]/transactions/[transactionId]`
  (from a person's list, this still navigates into the transaction's space,
  per the person-transactions screen note above).

## Person / user avatar

Shared primitive used everywhere a person or user appears (cards, chips,
balances): a circle with initials (first letters of first two words of the
name), background color deterministically hashed from the name/id so the
same person always gets the same color without needing a stored avatar
field.

## Person chip (compact)

Used in: space overview "Persons" row (`(Alice) (Bart) (Carl)`). Avatar +
name only, pill-shaped, tap navigates to `/persons/[personId]`.

## Person card (full)

Used in: `/spaces/[spaceId]/members` (Persons section). Avatar, name, and an
unlink action (removes this person from the space only — `Person` row itself
survives, per the API's unlink-not-delete semantics).

## User card

Used in: `/spaces/[spaceId]/members` (Users section). Avatar, `username`,
`email`, and a remove action — hidden/disabled for the space owner's own
card, since the owner can't be removed via that endpoint.

## Account chip

Used in: person overview ("Accounts: (DKB) (Comdirect)") and
`/persons/[personId]/accounts`. Name + cash balance (`GET
/accounts/{id}/balance`, fetched per account — a person has few accounts, so
this is cheap unlike the transaction-list case). Balance colored red/green by
sign.

## Space card

Used in: `/spaces` overview list. From `SpaceSummaryOut`: name, description,
`member_count`, `transaction_count`. Tap navigates to `/spaces/[spaceId]`.

## Balance row

Used in: `/spaces/[spaceId]/balances`, `/persons/[personId]/balances`. From
`PersonBalanceOut` (space) or the person's own IOU list: avatar, name,
`net_balance` — green "is owed €X" if positive, red "owes €X" if negative.

---

# Modals & forms

## Modal shell

Applies to every `(modal)` route in the route map (`/spaces/new`,
`/spaces/[spaceId]/transactions/new`,
`/spaces/[spaceId]/transactions/[transactionId]`,
`/persons/[personId]/accounts/new`, add-person/add-user flows).

- **< 640px (mobile)**: full-screen sheet, slides up from the bottom, covers
  the viewport. Top-right exit button (X). Dimmed backdrop behind it, same as
  desktop — tapping it closes the modal.
- **≥ 640px (desktop)**: centered dialog, max-width ~480–560px, dimmed
  backdrop. Same exit button position (top-right) so the control doesn't move
  between breakpoints.
- **Closing with unsaved changes**: confirm-discard prompt if any field was
  touched; closing an untouched (pristine) form closes immediately.
- **Submit button**: disabled until the form is valid; shows a loading state
  during the request; on a `4xx` error, surface `detail` inline above the
  submit button (or per-field for `422`'s `loc`-addressed errors) rather than
  a generic toast, since the API's error shapes are field-addressable.

## New transaction — `/spaces/[spaceId]/transactions/new`

Tab switcher on top: **Expense / Income / Transfer**. One shared modal, tab
swaps the field set below. Bottom-anchored **Add transaction** submit button.

### Split editor (Expense → "split with others")

The core splitter UX. Each row: **person | account | share amount**.

- **Payer auto-included**: choosing "paid by: Alice" auto-adds Alice as the
  first split row. She can be removed from the split (e.g. she paid for
  others only, doesn't own a share) without changing the "paid by" field
  itself.
- **Add person** button appends a new row (share defaults to `0`).
- **Split equally** button (re-)fills every current row's share with
  `total ÷ row count`. This is a one-time manual action, not automatic — it
  does not re-fire when a row is later added/removed or edited; rows can also
  be typed into directly at any time (custom amounts), so equal and custom
  are really the same editor, just with a shortcut button.
- **No auto-rebalancing**: adding/removing a row never recalculates other
  rows. A running summary line shows `Remaining: €X.XX` (or `Over by €X.XX`
  in red) = total − sum(shares). Submit is disabled while this is nonzero.
- **Contribution math on submit** (per the API's `real_amount`/
  `liability_amount` split, see Frontend Guide): for the *paid-by* account,
  `real_amount = -total`; every other participant account's `real_amount =
  0`. For every row in the split list (payer included, if still present),
  `liability_amount = paid_i - share_i`, where `paid_i` is `total` for the
  payer's account and `0` for everyone else, and `share_i` is that row's
  entered amount (`0` if a person isn't in the split list — e.g. a payer
  removed from their own split). This is what makes the payer's liability
  come out as "what they fronted minus their own share" and everyone else's
  as "minus their share," summing to zero.
- Flow on submit: `POST /transactions` (bare) → one `POST
  /transactions/{id}/contributions` per row.

### Income

No split editor (matches the existing sketch — income isn't split in v1):
title, amount | date, received by | account, expandable description &
category. Single call: `POST /accounts/{account_id}/transactions`.

### Transfer

title, amount | date, **From: sender | account**, **To: recipient |
account**, checkbox *"Settles a debt"*, expandable description & category.
Maps directly onto `POST /accounts/{from_account_id}/transfers` (`From` is
the account the request is made against, `To` is `to_account_id`, the
checkbox is `affects_balance`).

## Transaction detail / edit — `/spaces/[spaceId]/transactions/[transactionId]`

**View mode**: read-only rendering of the same fields as the matching
new-transaction tab (detected via `type` + whether `linked_transaction_id` is
set), plus the full contributions list if split (person, share, who paid).
Top-right: exit (X) and edit (pencil) buttons.

**Edit mode**: same field layout/validation as "new," pre-filled. Saving a
split diffs the participant list against the existing contributions (`PUT`
changed rows, `POST` added rows, `DELETE` removed rows) rather than
recreating the transaction.

- **Transfers are not fully re-editable**: because a transfer is two
  separately-stored linked transactions, changing its amount or accounts here
  would desync the two legs. Edit mode for a transfer leg only allows
  `title`/`description`/`category` changes; changing amount, From, or To
  requires deleting and recreating the transfer.

## New space — `/spaces/new`

`name` (required), `description` (optional). Submit → `POST /spaces`,
navigate to the new `/spaces/[spaceId]`.

## New account — `/persons/[personId]/accounts/new`

`name` (required, e.g. "Cash", "Joint card"). Submit → `POST /accounts` with
this `person_id`.

## Add person — `/spaces/[spaceId]/members`

Single search field: type a name → matches against existing linked-elsewhere
persons (autocomplete) or offers "Create '<typed name>'" if no match.
Selecting an existing person calls `POST /spaces/{id}/persons?person_id=`;
creating one chains `POST /persons` → `POST /spaces/{id}/persons?person_id=`
so the UI never shows an unlinked (invisible) Person state.

## Invite user — `/spaces/[spaceId]/members`

Numeric `user_id` input + invite button (owner only) → `POST
/spaces/{id}/invites` `{user_id}`. Literal invite-by-ID, per the API's
current lack of a username/email lookup endpoint. Inviting doesn't add them
immediately — they show up as a pending invite row (owner view) until they
accept via `/invites`.

## Category quick-add

Inline in the "description & category" expandable of the transaction form: a
tag-style multi-select that also accepts free text — typing a name with no
match shows "Create '<typed name>'", which calls `POST /categories` then
selects it, all without leaving the transaction form.

---

# Visual style

## Theme

Both light and dark, following `prefers-color-scheme` by default with an
in-app toggle to override (stamps `data-theme` on the root element).

## Color tokens

Base palette (given):

| Token | Light | Dark |
|---|---|---|
| `--text` | `#1a1914` | `#ebeae5` |
| `--background` | `#eeede7` | `#181711` |
| `--primary` | `#4d4733` | `#ccc6b3` |
| `--secondary` | `#bcb494` | `#6b6343` |
| `--accent` | `#887d4e` | `#b1a677` |

Usage guidance: `--text`, `--primary`, and `--accent` all have enough
contrast against `--background` to use as text/icon color. `--secondary` does
not (it's close in lightness to `--background` in light mode, and to
`--text` in dark mode) — reserve it for fills, borders, and muted/disabled
states, not standalone foreground text.

- `--primary` — headings, primary buttons, active nav state.
- `--accent` — links, secondary buttons, focus rings, selected states.
- `--secondary` — card borders, dividers, input backgrounds, disabled
  controls, chip/pill backgrounds.
- `--background` / `--text` — page background and default foreground.

Added semantic pair, for amounts and balances only (not used anywhere else
in the UI, so the neutral palette stays dominant):

| Token | Light | Dark |
|---|---|---|
| `--positive` (income / "is owed") | `#3f7d4a` | `#7cbf87` |
| `--negative` (expense / "owes") | `#a83e3e` | `#d98080` |

## Avatar palette

Person/user initials-circles need more distinct hues than the 5 base tokens
provide, so avatars draw from a small extended set in the same muted/earthy
family (deterministically hashed from name/id → always the same color for
the same person):

| Name | Light | Dark |
|---|---|---|
| Olive (= `--accent`) | `#887d4e` | `#b1a677` |
| Terracotta | `#a8623f` | `#cf9575` |
| Sage | `#6f8060` | `#9fb38c` |
| Slate | `#5b6b73` | `#93a3ab` |
| Ochre | `#a9832f` | `#d1b164` |
| Plum | `#8a5a6b` | `#bb8fa0` |

Initials text: white on light-theme swatches, `--background` (dark) on
dark-theme swatches — both sets are mid-toned enough that a single fixed
text color per theme stays readable across all six.

Category pills intentionally do **not** use this hashed-color system (would
compete visually with avatars) — they're neutral: `--secondary` background,
`--primary` text, same in both themes.

## Typography

System font stack (native feel, zero load cost):
`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`.

Amounts use `font-variant-numeric: tabular-nums` everywhere (card rows,
balances) so figures align in a column instead of jittering with
proportional digit widths.

| Role | Size / line-height | Weight |
|---|---|---|
| Page title | 28px / 1.2 | 600 |
| Section header | 20px / 1.3 | 600 |
| Card title | 16px / 1.4 | 500 |
| Body | 15px / 1.5 | 400 |
| Meta (date, caption) | 13px / 1.4 | 400, `--secondary`-on-fill or muted `--text` |
| Amount, card row | 16px / 1.2 | 600, tabular-nums |
| Amount, balance summary | 30px / 1.2 | 600, tabular-nums |

## Spacing & density

Comfortable density, 4px base unit: `4 · 8 · 12 · 16 · 24 · 32 · 48`.

- Card padding: 16px (mobile) / 20px (desktop).
- Gap between list rows: 12px.
- Gap between page sections: 24–32px.
- Minimum tap target: 44×44px on all interactive elements (buttons, chips,
  card rows) — comfortable density is partly *for* mobile touch accuracy.

## Shape

Soft rounded, per the card/chip vocabulary already used throughout:

- Buttons, inputs: 8px radius.
- Cards, modals (desktop dialog): 12px radius.
- Chips, pills, tags, avatars: fully rounded (`9999px`).

## Elevation

Flat by default (the palette is matte/earthy, not glossy) — shadows appear
only where something floats above content:

- Modal/dialog (desktop): `0 8px 30px rgba(0,0,0,.12)` light /
  `rgba(0,0,0,.45)` dark.
- Dropdown/popover: `0 2px 8px rgba(0,0,0,.08)` light / `rgba(0,0,0,.3)`
  dark.
- Cards: no shadow, a 1px `--secondary` border instead — keeps lists calm at
  comfortable density.

## Iconography

Line icons, ~1.5–2px stroke, no fill — matches the soft-rounded, muted
aesthetic better than filled/glyph icons. (Lucide is a good default source:
open-source, consistent stroke weight, broad coverage of what this app needs
— arrows for transfer, tag for category, users for split, etc.)

---

## Categories

No dedicated screen. Categories are global or, in the transaction form's
category picker (expandable *description & category* section), typing a new
name creates it inline.

---

## Sidebar (all pages)

- **FIN** (+ logo)
- Spaces
- Persons
- Invites (badge with pending count, hidden when zero)
</content>
