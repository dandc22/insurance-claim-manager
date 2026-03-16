import { SignIn } from "@clerk/nextjs"
import { Shield } from "lucide-react"

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary">
            <Shield className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">ClaimFlow</h1>
          <p className="mt-2 text-muted-foreground text-balance">
            Insurance Claims Management Portal
          </p>
        </div>
        <SignIn 
          routing="path" 
          path="/login" 
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/dashboard"
        />
      </div>
    </div>
  )
}
