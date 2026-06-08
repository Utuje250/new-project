# Level 0 DFD (Context Diagram)

```mermaid
flowchart LR
  User[User]
  System[SRMS System]
  Bank[Payment/Bank]
  Supplier[Supplier]

  User -->|Login / Manage Items / Create Sales / View Reports| System
  System -->|Fetch/Store Items & Sales| Supplier
  System -->|Payment Requests| Bank
  System -->|Print/Export Reports| User
```
