/** A person has to help: not every server can send email. */
export function ForgotPassword() {
  return (
    <details className="text-sm text-muted-foreground">
      <summary className="w-fit cursor-pointer hover:text-foreground">Forgot your password?</summary>
      <p className="pt-2">Ask the person who runs this server to send you a reset link.</p>
    </details>
  )
}
