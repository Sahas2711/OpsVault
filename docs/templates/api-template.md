# API Endpoint Template

> Copy this template for each endpoint or endpoint group. Replace all
> placeholder text.

## <METHOD> /api/<resource>

- **Module:** <auth | incidents | services | runbooks | analytics>
- **Summary:** <one sentence>
- **Status:** Draft | Approved | Implemented
- **Authentication:** Required | Public
- **Roles allowed:** <admin | responder | viewer | any>

### Path parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| id | ObjectId | Yes | <description> |

### Query parameters

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| page | integer | 1 | Page number, 1-based |
| limit | integer | 20 | Items per page, max 100 |

### Request body

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| <field> | string | Yes | <validation rules> |

Example request:

```json
{
  "<field>": "<value>"
}
```

### Success response

Status: `200 OK` (or `201 Created`)

```json
{
  "data": {
    "<field>": "<value>"
  }
}
```

### Error responses

| Status | Code | When |
| --- | --- | --- |
| 400 | VALIDATION_ERROR | Input is missing or invalid |
| 401 | UNAUTHENTICATED | Token is missing or invalid |
| 403 | FORBIDDEN | Role is not allowed |
| 404 | NOT_FOUND | Resource does not exist |
| 409 | CONFLICT | State or uniqueness conflict |
| 500 | INTERNAL_ERROR | Unexpected server error |

Example error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [
      { "field": "title", "message": "Title is required." }
    ]
  }
}
```

### Business rules

- <rule enforced by the service layer>

### Notes

- <rate limits, side effects, events, or related endpoints>
