import { useAuth0 } from '@auth0/auth0-react'

export default function SignUpForm() {
  const { loginWithRedirect, isLoading } = useAuth0()

  async function handleSignUp() {
    await loginWithRedirect({
      authorizationParams: {
        screen_hint: 'signup',
      },
    })
  }

  return (
    <section className="mx-auto mt-16 max-w-5xl px-6">
      <h1 className="mb-6 font-serif text-4xl">Start your shelf</h1>

      <p className="mb-6 text-gray-600">
        Create your Booki account to start your personal bookshelf.
      </p>

      <button
        type="button"
        onClick={handleSignUp}
        disabled={isLoading}
        className="rounded-full bg-violet-700 px-6 py-3 text-white hover:bg-violet-800 disabled:opacity-50"
      >
        Sign up
      </button>
    </section>
  )
}
