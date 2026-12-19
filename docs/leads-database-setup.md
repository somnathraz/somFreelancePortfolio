# Leads database setup

Never paste the connection string or the page password into a chat, a commit or a public page.

## 1. Create the free database
1. Sign up at https://www.mongodb.com/atlas and create a cluster on the **Free** plan. Mumbai is a good region if offered.
2. Under **Database Access**, add a user with a generated password and the **Read and write** role. Save the password.
3. Under **Network Access**, allow `0.0.0.0/0`. Vercel has no fixed IP address on normal plans, so the database user's password is what protects the data. Make it long and random.
4. Choose **Connect**, then **Drivers**, and copy the string starting `mongodb+srv://`. Replace the password placeholder with the user's password.

Button names in Atlas may differ slightly.

## 2. Choose the page password
At least 16 characters. To generate one:

    openssl rand -base64 24

## 3. Add both to Vercel
Project > Settings > Environment Variables, for **Production**:

| Name | Value |
|---|---|
| `MONGODB_URI` | the connection string |
| `LEADS_PASSWORD` | the page password |

Redeploy after adding them. The database `somsite` and its `leads` collection are created with the first lead.
To use a different database name, set `MONGODB_DB`.

## 4. Check it
Send a test enquiry from the live contact form, then open https://somanathkhadanga.com/leads.

## Good to know
- If the database is missing or down, forms and bookings still work, but that lead is only in email or the calendar.
- Changing `LEADS_PASSWORD` and redeploying signs out every device.
- The free plan has no automatic backups, and Atlas can pause a free cluster after a long time without use.
