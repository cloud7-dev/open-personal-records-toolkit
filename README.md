# Open Personal Records Toolkit

Open Personal Records Toolkit is a local-first, privacy-first collection of
browser tools for records that should remain under the user's control.

The toolkit combines four maintained applications and preserves two historical
experiments:

| Application | Purpose |
| --- | --- |
| `apps/guardian` | Receipts, returns, warranties, service history, and claim evidence |
| `apps/readybinder` | Encrypted family emergency records and recovery hints |
| `apps/veripacket` | Verifiable screenshot evidence packets, redaction, and SHA-256 manifests |
| `apps/screenshot-to-spreadsheet` | Local OCR and reviewed CSV/XLSX extraction |
| `legacy/return-guardian` | Historical Guardian MVP |
| `legacy/home-memory-ledger` | Historical home-history experiment absorbed into Guardian |

## Shared product principles

- Local-first and offline-capable by default
- No required account or server upload path
- Exportable user-owned data
- Explicit privacy and security boundaries
- Reusable OCR, evidence, backup, encryption, and accessibility foundations

## Run and verify

Each application remains independently runnable while shared packages are
extracted incrementally.

```bash
npm run test
npm run build
```

See each application's README for its browser entry point and detailed security
model.

## Repository history

The source histories of the six original repositories were imported into this
monorepo. Their original GitHub repositories are retained as archived
read-only redirects to this canonical repository.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security-sensitive reports should follow
[SECURITY.md](SECURITY.md).

## License

Maintained applications are Apache-2.0 unless an application directory states
otherwise. Historical MIT-licensed applications retain their original license
files and notices.
