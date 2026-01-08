'use client'

import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import { login } from '@/app/auth/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MessagesSquare } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" className="w-full" aria-disabled={pending}>
      {pending ? 'Signing In...' : 'Sign In'}
    </Button>
  )
}

export function LoginForm() {
  const [state, formAction] = useActionState(login, undefined)
  const { toast } = useToast()

  useEffect(() => {
    if (state?.error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: state.error,
      })
    }
  }, [state, toast])

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="m@example.com" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required />
        </div>
        <SubmitButton />
      </form>
      <div className="mt-4 rounded-lg border bg-accent/30 p-4 text-center">
        <h3 className="font-semibold">Don't have an account?</h3>
        <p className="text-sm text-muted-foreground">Subscriptions are handled manually by our admin.</p>
        <Button asChild variant="secondary" className="mt-3 bg-white hover:bg-gray-50">
          <Link href="https://wa.me/6287855310680?text=Halo%20Admin%20Cleanova,%20saya%20ingin%20berlangganan" target="_blank">
            <MessagesSquare className="mr-2 h-4 w-4" />
            Join via WhatsApp
          </Link>
        </Button>
      </div>
    </div>
  )
}
