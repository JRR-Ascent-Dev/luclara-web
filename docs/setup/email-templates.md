# Supabase Email Templates

Supabase Dashboard → **Authentication → Emails** (Templates).
Replace the subject and body of these two templates. Leave the others alone.

These links go to `/auth/confirm`, which works in **any** browser or device. The template variables in double curly braces (`{{ .SiteURL }}`, `{{ .TokenHash }}`) must be kept exactly as written.

---

## 1. Confirm signup

**Subject:**

```
Confirm your email, and pull up a chair
```

**Body (paste into the message body / HTML box):**

```html
<p>Well, hello.</p>
<p>Thanks for stopping by my kitchen table. Click below to confirm this is your email, and I'll have a chair waiting.</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/table">Confirm my email</a></p>
<p>If you didn't sign up for LuClara, you can ignore this note.</p>
<p>LuClara</p>
```

---

## 2. Reset password

**Subject:**

```
Your LuClara password reset
```

**Body:**

```html
<p>Happens to the best of us.</p>
<p>Click below to choose a new password for LuClara.</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password">Choose a new password</a></p>
<p>If you didn't ask for this, ignore this note. Your password hasn't changed.</p>
<p>LuClara</p>
```

---

## Requirements

- **Authentication → URL Configuration → Site URL** must be the live site address (e.g. `https://luclara-web.vercel.app`), with **no** trailing slash.
- Until custom SMTP is set up (pre-launch, ADR-0004), these emails only reach the project's team members.
