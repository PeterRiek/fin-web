# fin — Frontend Guide

This is a reference for building a UI on top of the `fin` API. It explains
what the app actually does, how the data hangs together, and documents every
endpoint with the request/response shapes and permission rules the UI needs
to respect. For setup/run instructions see `README.md`.

## What the app does

`fin` tracks shared and personal expenses for a group of people (think:
roommates, a couple, a trip). Two things it is *not*: it's not a full
double-entry ledger, and it's not multi-currency — amounts are plain floats,
one currency assumed.

The core idea: money moves through **accounts** (one per person, roughly),
and every movement is recorded as a **transaction** made of one or more
**contributions** — one per account touched. Each contribution has two
independent numbers:

- `real_amount` — actual cash that moved on that leg (+ in, − out). Sum per
  account = that account's cash balance.
- `liability_amount` — how much the group owes this account, or this account
  owes the group, shifted by this leg (+/−). Sum per person = their "who
  owes who" balance (like Splitwise's balance).

A **solo** expense/income (paid for yourself, no splitting) has
`liability_amount = 0` — it moves your cash but doesn't change what anyone
owes anyone. A **split** expense has nonzero, offsetting `liability_amount`s
across the contributions on it.

## Data model

```
User            — logs in, owns/joins Spaces
Space           — a group ("Household", "Ski trip"); has member Users and linked Persons
Person          — someone expenses are tracked for; doesn't need a login
Account         — belongs to one Person; holds their Contributions
Transaction     — one event (title, date, description, type: expense|income) in a Space
Contribution    — one Account's leg of a Transaction (real_amount, liability_amount)
Category        — a global tag ("Rent", "Groceries"), linkable to Transactions
```

Relationships:

- `User` ⇄ `Space` — many-to-many via membership (`is_owner` flag per membership).
- `Person` ⇄ `Space` — many-to-many. **A Person can be linked to more than one
  Space**, even ones owned by different households — e.g. a shared kid, or a
  friend who's in both your "Trip" space and someone else's "Household"
  space. This is intentional (see Permissions below), not a bug.
- `Person` → `Account` — one person can have multiple accounts (e.g. "Cash",
  "Joint card").
- `Transaction` belongs to exactly one `Space`.
- `Transaction` ⇄ `Account` via `Contribution` (one row per account touched
  by that transaction).
- `Transaction` ⇄ `Category` — many-to-many.
- A **transfer** (moving money between two accounts) is modeled as *two*
  linked Transactions (an `expense` leg and an `income` leg, each with one
  Contribution), pointing at each other via `linked_transaction_id`.

## Auth

- `POST /auth/register` — JSON body `{username, email, password}` → `201`
  with the created user (no password in the response).
- `POST /auth/login` — **form-encoded**, not JSON (`application/x-www-form-urlencoded`,
  fields `username` + `password` — this is FastAPI's standard OAuth2 password
  flow). Returns `{access_token, token_type: "bearer"}`.
- Every other route requires header `Authorization: Bearer <access_token>`.
- Tokens expire (`ACCESS_TOKEN_EXPIRE_MINUTES`, default 30 min server-side) —
  plan for silent re-login / a 401 → redirect-to-login interceptor.

## Permissions model

| Action | Who can do it |
|---|---|
| View a space, its transactions, persons, users, balances | any member |
| Rename/redescribe a space | any member |
| **Delete a space** | **owner only** |
| **Invite a user to a space** | **owner only**; `400` if they're already a member or already invited |
| **View / revoke a space's pending invites** | **owner only** |
| Accept / decline an invite | the invited user only — scoped to their own invites, no space membership needed yet |
| Remove a user from a space | the user themself (leave), or the owner removing someone else. **The owner can never be removed** via this endpoint (delete the space instead) |
| Link an existing person into a space | any member — by design, persons can be shared across households/spaces |
| Remove a person from a space | any member (this only unlinks; the Person row survives if linked elsewhere) |
| Rename/delete a Person | only if **every** space that person is linked to belongs to you — i.e. you can't touch a person another household also shares. `403` otherwise |
| View a person's transactions/summary | scoped to spaces *you* share with them — you never see their activity in a space you're not in |
| Create/edit/delete a Category | any authenticated user — categories are global, not space-scoped |

A 404 (not a 403) is returned for "space/person/account/transaction exists
but you're not authorized to see it" — this is deliberate, so the UI
shouldn't distinguish "doesn't exist" from "not yours" in most detail views.
Explicit `403`s only show up for the ownership/authorization checks listed
above.

## ⚠️ Frontend gotchas

- **Login is form-encoded**, everything else is JSON.
- A few `POST`/`DELETE` endpoints take an id as a **query parameter**, not a
  JSON body, even though they're not simple path params — don't put these in
  the request body:
  - `POST /split/spaces/{space_id}/persons?person_id=`
  - `POST /split/transactions/{transaction_id}/categories?category_id=`
- A newly created `Person` (`POST /split/persons`) is **invisible** (won't
  show up in `GET /split/persons`, `GET /split/persons/{id}` returns 404)
  until it's linked to at least one space via
  `POST /split/spaces/{space_id}/persons`. Design the "add a person" flow as
  create-then-link, or hide it as one UI step.
- `GET /split/persons/{id}/accounts` returns **all** of that person's
  accounts regardless of which space you share with them — it is not
  space-scoped like transactions/summary are.
- Balances come in two flavors, don't conflate them:
  - `GET /split/accounts/{id}/balance` — **cash** balance (sum of
    `real_amount`).
  - `GET /split/persons/{id}/summary` / `GET /split/spaces/{id}/balances` —
    **IOU/liability** balance (sum of `liability_amount`), i.e. "who owes
    who".

## Typical flows

**Onboarding:** register → login → `POST /split/spaces` (creates the space
and makes you its owner in one call) → `POST /split/persons` for yourself
and anyone else → `POST /split/spaces/{id}/persons` to link each into the
space → `POST /split/accounts` per person to give them somewhere to hold
money.

**Invite another registered user into a space:** owner calls
`POST /split/spaces/{id}/invites` `{user_id}` → invitee sees it via
`GET /split/invites` → `POST /split/invites/{space_id}/accept` (or
`/decline`). Accepting is what actually creates the `SpaceUser` row —
inviting alone does not grant membership.

**Log a personal expense/income (no splitting):**
`POST /split/accounts/{account_id}/transactions` with
`{space_id, title, date, type, amount, description?, category_id?}` — this
single call creates the transaction, its one contribution, and the category
link.

**Log a split expense (e.g. dinner split three ways):**
1. `POST /split/transactions` — `{space_id, title, date, type: "expense"}`.
2. For each account involved,
   `POST /split/transactions/{id}/contributions` — `{account_id,
   transaction_id, real_amount, liability_amount}`. The account whose card
   was used gets the full negative `real_amount`; everyone's
   `liability_amount`s should offset to zero across the set.

**Move money between two of your own accounts, or settle a debt:**
`POST /split/accounts/{from_account_id}/transfers` — `{space_id,
to_account_id, amount, date, title, affects_balance}`. `affects_balance:
false` for a plain move-my-own-money transfer (no IOU change);
`affects_balance: true` for settling up (shifts liability from the receiver
to the sender).

**Dashboards:** `GET /split/spaces/{id}/overview` (recent activity + counts),
`GET /split/spaces/{id}/balances` (per-person IOU within this space),
`GET /split/persons/{id}/summary` (one person's IOU + accounts + count,
across spaces you share with them).

## Full endpoint reference

### Auth (`/auth`, no token required)

| Method & path | Body | Returns |
|---|---|---|
| `POST /auth/register` | `{username, email, password}` | `201` User |
| `POST /auth/login` | form: `username, password` | `Token` |

### Spaces (`/split/spaces`)

| Method & path | Body / params | Returns | Notes |
|---|---|---|---|
| `GET /spaces` | — | `SpaceSummaryOut[]` | your spaces, with member/transaction counts |
| `POST /spaces` | `{name, description?}` | `201` `SpaceOut` | you become owner |
| `GET /spaces/{id}` | — | `SpaceOut` | member only, else `404` |
| `PUT /spaces/{id}` | `{name, description?}` | `SpaceOut` | any member |
| `DELETE /spaces/{id}` | — | `204` | owner only, else `403` |
| `GET /spaces/{id}/users` | — | `UserOut[]` | members |
| `DELETE /spaces/{id}/users/{user_id}` | — | `204` | self or owner; can't remove the owner |
| `POST /spaces/{id}/invites` | `{user_id}` | `201` `SpaceInviteOut` | owner only; `400` if already a member or already invited |
| `GET /spaces/{id}/invites` | — | `SpaceInviteOut[]` | owner only; this space's pending (outgoing) invites |
| `DELETE /spaces/{id}/invites/{user_id}` | — | `204` | owner only; revokes a not-yet-accepted invite |
| `GET /spaces/{id}/persons` | — | `PersonOut[]` | persons linked here |
| `POST /spaces/{id}/persons` | query `person_id` | `201` `PersonSpaceOut` | any member; links an existing person |
| `DELETE /spaces/{id}/persons/{person_id}` | — | `204` | any member; unlink only |
| `GET /spaces/{id}/transactions` | — | `TransactionDetailOut[]` | with contributions + categories |
| `GET /spaces/{id}/overview` | — | `SpaceOverviewOut` | users, persons, counts, 5 most recent transactions (each a `TransactionDetailOut`, with contributions + categories) |
| `GET /spaces/{id}/balances` | — | `PersonBalanceOut[]` | per-person IOU, this space only |

### Invites (`/split/invites`) — the invited user's own view

| Method & path | Body / params | Returns | Notes |
|---|---|---|---|
| `GET /invites` | — | `SpaceInviteDetailOut[]` | your own pending invites (`space_id`, `space_name`, `invited_by_user_id`, `created_at`) |
| `POST /invites/{space_id}/accept` | — | `SpaceUserOut` | deletes the invite, creates the membership (`is_owner: false`); `404` if no such invite |
| `POST /invites/{space_id}/decline` | — | `204` | deletes the invite without joining; `404` if no such invite |

### Persons (`/split/persons`)

| Method & path | Body | Returns | Notes |
|---|---|---|---|
| `GET /persons` | — | `PersonOut[]` | only persons linked to a space you're in |
| `POST /persons` | `{name}` | `201` `PersonOut` | invisible until linked to a space |
| `GET /persons/{id}` | — | `PersonOut` | must share a space with them |
| `PUT /persons/{id}` | `{name}` | `PersonOut` | `403` if shared with another space you're not in |
| `DELETE /persons/{id}` | — | `204` | same restriction; cascades to their accounts |
| `GET /persons/{id}/transactions` | — | `TransactionOut[]` | scoped to spaces you share with them |
| `GET /persons/{id}/accounts` | — | `AccountOut[]` | **not** space-scoped |
| `GET /persons/{id}/summary` | — | `PersonSummaryOut` | IOU balance + accounts + count, scoped to shared spaces |

### Accounts (`/split/accounts`)

| Method & path | Body | Returns | Notes |
|---|---|---|---|
| `GET /accounts` | — | `AccountOut[]` | accounts of persons in your spaces |
| `POST /accounts` | `{name, person_id}` | `201` `AccountOut` | `person_id` must be one of your persons |
| `GET /accounts/{id}` | — | `AccountOut` | |
| `PUT /accounts/{id}` | `{name, person_id}` | `AccountOut` | |
| `DELETE /accounts/{id}` | — | `204` | cascades to its contributions |
| `GET /accounts/{id}/transactions` | — | `TransactionOut[]` | |
| `GET /accounts/{id}/balance` | — | `AccountBalanceOut` | **cash** balance |
| `POST /accounts/{id}/transactions` | `{space_id, title, date, type, amount, description?, category_id?}` | `201` `TransactionDetailOut` | one-call solo income/expense |
| `POST /accounts/{id}/transfers` | `{space_id, to_account_id, amount, date, title, description?, affects_balance}` | `201` `TransferOut` | two linked transactions |

### Transactions (`/split/transactions`)

| Method & path | Body / params | Returns | Notes |
|---|---|---|---|
| `GET /transactions/{id}` | — | `TransactionDetailOut` | with contributions + categories |
| `POST /transactions` | `{space_id, title, date, type, description?}` | `201` `TransactionOut` | bare transaction, add contributions separately |
| `PUT /transactions/{id}` | same as POST | `TransactionOut` | |
| `DELETE /transactions/{id}` | — | `204` | also deletes the linked transfer leg, if any |
| `GET /transactions/{id}/contributions` | — | `ContributionOut[]` | |
| `GET /transactions/{id}/contributions/{account_id}` | — | `ContributionOut` | |
| `POST /transactions/{id}/contributions` | `{account_id, transaction_id, real_amount, liability_amount}` | `201` `ContributionOut` | account must be yours |
| `PUT /transactions/{id}/contributions/{account_id}` | same shape | `ContributionOut` | |
| `DELETE /transactions/{id}/contributions/{account_id}` | — | `204` | |
| `GET /transactions/{id}/categories` | — | `CategoryOut[]` | |
| `POST /transactions/{id}/categories` | query `category_id` | `201` `TransactionCategoryOut` | |
| `DELETE /transactions/{id}/categories/{category_id}` | — | `204` | |

### Categories (`/split/categories`) — global, shared by all users

| Method & path | Body | Returns |
|---|---|---|
| `GET /categories` | — | `CategoryOut[]` |
| `POST /categories` | `{name}` | `201` `CategoryOut` |
| `GET /categories/{id}` | — | `CategoryOut` |
| `PUT /categories/{id}` | `{name}` | `CategoryOut` |
| `DELETE /categories/{id}` | — | `204` |

## Error responses

Standard FastAPI shape: `{"detail": "..."}`.

- `400` — bad request (e.g. duplicate space membership, destination account
  same as source on a transfer).
- `401` — missing/invalid/expired token.
- `403` — authenticated, but not allowed to do this specific thing (owner-only
  actions, cross-household person edits, using an account that isn't yours).
- `404` — not found, *or* found but not visible to you (see Permissions
  model above).
- `422` — request body failed validation (standard FastAPI/pydantic shape,
  `{"detail": [{"loc": [...], "msg": "...", "type": "..."}]}`).
