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
| `/spaces/[spaceId]/members` | page | persons + users |
| `/persons` | page | overview of all persons |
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
- add-by-ID input (numeric `user_id`) + add button — owner only
- user cards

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

## Categories

No dedicated screen. Categories are global or, in the transaction form's
category picker (expandable *description & category* section), typing a new
name creates it inline.

---

## Sidebar (all pages)

- **FIN** (+ logo)
- Spaces
- Persons
</content>
