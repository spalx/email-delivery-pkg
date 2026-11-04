# email-delivery-pkg

## emailDeliveryService

Instance of `EmailDeliveryService` used for sending emails.<br>
Since this service implements the IAppPkg interface, the recommended way of using it is by registering it in your app initialization script like this:

```ts
// appService is an instance of AppService (app-life-cycle-pkg)
appService.use(emailDeliveryService);
```

### emailDeliveryService methods

| Function | Argument Types | Returns | Description |
| - | - | - | - |
| `sendEmail(data)` | `data: SendEmailDTO` | `Promise<void>`  | Sends an email |

---

## DTO Interfaces

### SendEmailDTO interface

| Key | Type | Notes |
| - | - | - |
| from | string | Sender address |
| to | string[] | One or more recipient addresses |
| subject | string | Email subject line |
| body | string | HTML content of the email |
| attachments | Record\<string, EmailFile\>, optional | File name → file, sent as attachments |
| inline | Record\<string, EmailFile\>, optional | File name → file, sent inline (reference it in the body as `cid:<file name>`) |
| cc | string[], optional | CC email addresses |
| bcc | string[], optional | BCC email addresses |
| replyTo | string, optional | Reply-To header address |
| trackClicks | boolean, optional | `false` turns click tracking off for this email, `true` turns it on. Left out, the provider domain's setting applies |
| variables | Record\<string, string\>, optional | Custom variables sent with the email and returned on its delivery events |

### EmailFile interface

| Key | Type | Notes |
| - | - | - |
| content_base64 | string | The file's bytes, base64-encoded (`buffer.toString('base64')`) |
| content_type | string | MIME type, e.g. `application/pdf` |

The files of one email may total at most `MAX_EMAIL_FILES_BYTES` (10 MB) once decoded. A request
with an empty file name, empty or invalid base64, an empty content type, or more than 10 MB of files
is rejected, and the email is not sent.

Each variable name is 1–64 letters, digits, `_` or `-`, and each value is a string. Names and values
together may total at most `MAX_EMAIL_VARIABLES_BYTES` (4 KB, counted as UTF-8). A request that
breaks either rule is rejected, and the email is not sent. The provider may return a value that looks
like JSON as a parsed value on its delivery events (`"2"` as `2`), so read them tolerantly.

---

## Imports

```ts
import {
  emailDeliveryService,
  SendEmailDTO
} from 'email-delivery-pkg';
```
