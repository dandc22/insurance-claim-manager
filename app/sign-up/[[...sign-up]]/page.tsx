import { SignUp } from "@clerk/nextjs"
import { Shield } from "lucide-react"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary">
            <Shield className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">ClaimFlow</h1>
          <p className="mt-2 text-muted-foreground text-balance">
            Create your account
          </p>
        </div>
        <SignUp 
          routing="path" 
          path="/sign-up" 
          signInUrl="/login"
          fallbackRedirectUrl="/dashboard"
        />
      </div>
    </div>
  )
}
