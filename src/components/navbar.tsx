import { Wallet } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import ThemeToggle from './theme-toggle'

export const Navbar = () => {
  return (
    <div className="flex justify-around items-center p-6 sticky top-0 w-full bg-background/50 backdrop-blur-sm border-b border-border shadow-lg shadow-foreground/30">
      <Link href="/">
        <Wallet className='size-8 text-foreground' />
      </Link>
      <ThemeToggle />
    </div>
  )
}
