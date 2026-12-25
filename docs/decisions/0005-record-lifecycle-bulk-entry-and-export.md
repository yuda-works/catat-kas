# 0005 — Record lifecycle, bulk entry and spreadsheet export

## Status

Accepted

## Context

Users need to maintain their profile and financial records as their information changes. Deletions must preserve history, and concurrent changes must keep balances consistent. Users also need to enter multiple items and export a chosen view.

## Decision

Store a display name in the existing Supabase user metadata. Allow editing record metadata at any payment status. Lock the total once a record is fully paid; otherwise require the new total to be at least the sum of active payments. Serialize record edits, payment creation and deletion through the record row so concurrent operations preserve this rule.

Use soft deletion for records and payments. Keep deleted rows and timestamps for traceability. Hide a deleted record and its payments from normal views and totals. A deleted payment no longer contributes to its record balance.

Provide repeatable entry forms for records and payments. Process each entry independently and report its result, retaining unsuccessful entries for correction. Payment creation continues to use the payment RPC.

Offer a spreadsheet export dialog with filters and an explicit preview of the selected scope. Export the matching records and their active payments in separate worksheets with localized headings, dates and human-readable filenames. Use a spreadsheet format that preserves numeric values and Unicode text.

## Consequences

Normal queries must exclude deleted rows consistently. Financial rules must be checked in the database under a row lock. Partial batch success requires per-entry feedback and prevents resubmission of successful entries. Export must use the same filters as the preview and respect the current user's data scope.
