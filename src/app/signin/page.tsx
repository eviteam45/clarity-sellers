import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center p-8">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Demo: <code>seller@clarity.test</code> / <code>demo1234</code>
      </p>
      <SignInForm />
    </main>
  );
}
