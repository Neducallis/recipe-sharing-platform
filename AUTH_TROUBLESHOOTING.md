# Authentication Troubleshooting

## Issue: Can't sign in after creating account

If you created an account but can't sign in, it's likely because **email confirmation is enabled** in Supabase.

### Solution: Disable Email Confirmation (for development)

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Providers** → **Email**
3. Scroll down to **Email Auth** settings
4. **Disable** "Confirm email" toggle
5. Save the changes

### After disabling email confirmation:

- New users can sign in immediately after signup
- No email confirmation required
- Perfect for development/testing

### For Production:

You'll want to enable email confirmation in production for security. But for now, disable it to test the authentication flow.

---

## Other Common Issues:

### Session not persisting

If you sign in but the header doesn't update:
- Make sure cookies are enabled in your browser
- Check that your `.env.local` file has correct Supabase credentials
- Verify the Supabase client is using the correct URL and keys

### Error messages not showing

If you see errors but they don't display:
- Check the browser console for errors
- Verify the error query parameter is being passed correctly in the URL

