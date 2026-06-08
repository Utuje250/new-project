# ERD - SRMS

```mermaid
erDiagram
    USERS {
        int UserID PK
        string UserName
        string Password
    }
    ITEMS {
        int ItemID PK
        string ItemName
        string Specification
        string UnitMeasure
        int Quantity
        decimal UnitPrice
        int TotalQuantity
    }
    SALES {
        int SaleID PK
        datetime SaleDate
        string CustomerName
        decimal TotalPrice
    }
    SALEDETAIL {
        int SaleDetailID PK
        int QuantitySold
        decimal SubTotalPrice
    }

    USERS ||--o{ SALES : records
    SALES ||--o{ SALEDETAIL : has
    ITEMS ||--o{ SALEDETAIL : appears_in
```
